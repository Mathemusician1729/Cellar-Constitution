-- =================== view logs =================
-- references used: https://dev.mysql.com/doc/refman/9.7/en/comparison-operators.html#function_coalesce
--                  https://dev.mysql.com/doc/refman/9.7/en/select.html

-- view item donation
CREATE VIEW donation_log AS 
SELECT item_donated.date_donated,
        COALESCE(external_org.org_name, external_contact.name) AS donor,
        stored_item.batch_id, stored_item.item_type_name, stored_item.quantity + 
        COALESCE((SELECT SUM(inventory_deduction.quantity) FROM inventory_deduction
                    WHERE inventory_deduction.batch_id = stored_item.batch_id), 0) AS quantity
FROM item_donated
JOIN stored_item ON stored_item.batch_id = item_donated.batch_id
JOIN external_contact ON external_contact.external_id = item_donated.donor_id
LEFT JOIN external_org ON external_org.org_id = item_donated.donor_id;

-- view monetary donation
CREATE VIEW monetary_donation_log AS
SELECT monetary_donation.timestamp, monetary_donation.amount, 
        COALESCE(external_org.org_name, external_contact.name) AS donor
FROM monetary_donation
JOIN external_contact ON external_contact.external_id = monetary_donation.donor_id
LEFT JOIN external_org ON external_org.org_id = monetary_donation.donor_id;

-- view purchases
CREATE VIEW purchase_log AS
SELECT item_purchased.date_purchased, item_purchased.price, 
        COALESCE(external_org.org_name, external_contact.name) AS seller,
        stored_item.batch_id, stored_item.item_type_name, stored_item.quantity + 
        COALESCE((SELECT SUM(inventory_deduction.quantity) FROM inventory_deduction
                    WHERE inventory_deduction.batch_id = stored_item.batch_id), 0) AS quantity
FROM item_purchased
JOIN stored_item ON stored_item.batch_id = item_purchased.batch_id
JOIN external_contact ON external_contact.external_id = item_purchased.seller_id
LEFT JOIN external_org ON external_org.org_id = item_purchased.seller_id;

-- view deductions
CREATE VIEW deduction_log AS
SELECT inventory_deduction.timestamp, inventory_deduction.batch_id, 
        inventory_deduction.quantity, stored_item.item_type_name, 
        'Discarded' AS type, discarded_item.reason AS detail
FROM inventory_deduction
JOIN stored_item ON stored_item.batch_id = inventory_deduction.batch_id
JOIN discarded_item ON discarded_item.batch_id = inventory_deduction.batch_id
        AND discarded_item.quantity = inventory_deduction.quantity
UNION
SELECT inventory_deduction.timestamp, inventory_deduction.batch_id,
        inventory_deduction.quantity, stored_item.item_type_name,
        'Distributed' AS type, external_org.org_name AS detail
FROM inventory_deduction 
JOIN stored_item ON stored_item.batch_id = inventory_deduction.batch_id
JOIN distributed_item ON distributed_item.batch_id = inventory_deduction.batch_id
        AND distributed_item.quantity = inventory_deduction.quantity
JOIN external_org ON external_org.org_id = distributed_item.external_id
UNION
SELECT inventory_deduction.timestamp, inventory_deduction.batch_id,
        inventory_deduction.quantity, stored_item.item_type_name,
        'Used in recipe' AS type, used_in.recipe_name AS detail
FROM inventory_deduction
JOIN stored_item ON stored_item.batch_id = inventory_deduction.batch_id
JOIN used_in ON used_in.batch_id = inventory_deduction.batch_id
        AND used_in.quantity = inventory_deduction.quantity;

-- =================== log procedures =================
-- references used: https://mariadb.com/docs/server/server-usage/stored-routines/stored-procedures
--                  https://www.geeksforgeeks.org/mariadb/mariadb-procedure/
--                  https://mariadb.com/docs/server/reference/sql-statements/programmatic-compound-statements
--                  https://mariadb.com/docs/server/reference/sql-statements/transactions
--                  https://mariadb.com/docs/server/reference/data-types/numeric-data-types/decimal
--                  https://mariadb.com/docs/server/reference/sql-functions/secondary-functions/information-functions

DELIMITER //

-- log an item donation
CREATE PROCEDURE log_item_donation(
    IN p_donor_id INT,
    IN p_item_type_name VARCHAR(30),
    IN p_quantity INT,
    IN p_storage_name VARCHAR(30),
    IN p_date_donated DATE,
    IN p_expiration_date DATE
)
BEGIN 
    DECLARE v_batch_id INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    -- register the contact as an item donor
    INSERT IGNORE INTO ext_id_surrogate_key(external_id) VALUES (p_donor_id);
    IF NOT EXISTS (SELECT * FROM item_donor WHERE donor_id = p_donor_id) THEN
                    INSERT INTO item_donor(donor_id) VALUES (p_donor_id);
    END IF;

    -- creates a batch and saves its id; insert in storage
    INSERT INTO stored_item(item_type_name, quantity, date_received, storage_name, expiration_date)
                    VALUES (p_item_type_name, p_quantity, p_date_donated, p_storage_name, p_expiration_date);
    SET v_batch_id = LAST_INSERT_ID();
    INSERT INTO item_donated(donor_id, batch_id, date_donated)
                    VALUES (p_donor_id, v_batch_id, p_date_donated);
    INSERT INTO stores (storage_name, batch_id, quantity)
                    VALUES (p_storage_name, v_batch_id, p_quantity);

    -- handle expiration dates on perishable items only
    IF p_expiration_date IS NOT NULL THEN
        INSERT INTO stored_food_item (batch_id, item_type_name, expiration_date)
            VALUES (v_batch_id, p_item_type_name, p_expiration_date);
    END IF;
    COMMIT;
END; //

-- log a monetary donation
CREATE PROCEDURE log_monetary_donation(IN p_donor_id INT, IN p_amount DECIMAL(10,2))
BEGIN 
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    INSERT IGNORE INTO donor(donor_id) VALUES (p_donor_id);
    INSERT INTO monetary_donation(timestamp, amount, donor_id)
                    VALUES (NOW(), p_amount, p_donor_id);
    COMMIT;
END; //

-- log a purchase
CREATE PROCEDURE log_purchase(
    IN p_seller_id INT,
    IN p_item_type_name VARCHAR(30),
    IN p_quantity INT,
    IN p_storage_name VARCHAR(30),
    IN p_price DECIMAL(10,2),
    IN p_date_purchased DATE,
    IN p_expiration_date DATE
)
BEGIN
    DECLARE v_batch_id INT;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;
    -- register the contact as a seller
    INSERT IGNORE INTO ext_id_surrogate_key(external_id) VALUES (p_seller_id);
    INSERT IGNORE INTO seller(seller_id) VALUES (p_seller_id);

    -- creates a batch and saves its id; insert in storage
    INSERT INTO stored_item(item_type_name, quantity, date_received, storage_name, expiration_date)
                    VALUES (p_item_type_name, p_quantity, p_date_purchased, p_storage_name, p_expiration_date);
    SET v_batch_id = LAST_INSERT_ID();
    INSERT INTO item_purchased(seller_id, batch_id, price, date_purchased)
                    VALUES (p_seller_id, v_batch_id, p_price, p_date_purchased);
    INSERT INTO stores(storage_name, batch_id, quantity)
                    VALUES (p_storage_name, v_batch_id, p_quantity);

    -- handle expiration dates on perishable items only
    IF p_expiration_date IS NOT NULL THEN
        INSERT INTO stored_food_item(batch_id, item_type_name, expiration_date)
                    VALUES (v_batch_id, p_item_type_name, p_expiration_date);
    END IF;
    COMMIT;
END; //

-- log a deduction
CREATE PROCEDURE log_deduction(
    IN p_batch_id INT,
    IN p_quantity INT,
    IN p_type VARCHAR(30),
    IN p_reason VARCHAR(100),
    IN p_external_id INT,
    IN p_recipe_name VARCHAR(30)
)
BEGIN
DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    START TRANSACTION;

    -- send error message if type input is not discarded, distributed, or used_in
    IF p_type NOT IN('Discarded', 'Distributed', 'Used_in') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = "Type must be discarded, distributed, or used_in.";
    END IF;
    
    -- change the quantity amount if there is enough stock for the deduction
    UPDATE stored_item SET QUANTITY = quantity - p_quantity
                    WHERE batch_id = p_batch_id AND quantity >= p_quantity;
    IF ROW_COUNT() = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = "Not enough in stock.";
    END IF;
    UPDATE stores SET quantity = GREATEST(quantity - p_quantity, 0) 
                    WHERE batch_id = p_batch_id;

    -- record the deduction based on type 
    INSERT INTO inventory_deduction(batch_id, timestamp, quantity) 
                    VALUES (p_batch_id, NOW(), p_quantity);
    IF p_type = 'Discarded' THEN 
        INSERT INTO discarded_item(batch_id, quantity, reason) 
                    VALUES (p_batch_id, p_quantity, p_reason);
    ELSEIF p_type = 'Distributed' THEN
        INSERT INTO distributed_item(batch_id, quantity, external_id)
                    VALUES (p_batch_id, p_quantity, p_external_id);
    ELSE 
        INSERT INTO used_in(batch_id, quantity, recipe_name)
                    VALUES (p_batch_id, p_quantity, p_recipe_name);
    END IF;
    COMMIT;
END; //

-- =================== my account =================
CREATE PROCEDURE update_account(
    IN p_old_email VARCHAR(50),
    IN p_new_email VARCHAR(50),
    IN p_name VARCHAR(50),
    IN p_phone_number VARCHAR(20),
    IN p_address VARCHAR(50)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;   
    START TRANSACTION;

    -- check if account exists
    IF NOT EXISTS (SELECT * FROM internal_contact WHERE email = p_old_email) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = "Account not found.";
    END IF;

    -- only update details 
    IF p_old_email = p_new_email THEN
        UPDATE contact SET name = p_name, phone_number = p_phone_number, address = p_address 
            WHERE email = p_old_email;
    ELSE
        IF EXISTS (SELECT * FROM contact WHERE email = p_new_email) THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = "Email is already in use.";
        END IF;
    
        INSERT INTO contact(email, phone_number, name, address, email_opt_out)
        SELECT p_new_email, p_phone_number, p_name, p_address, email_opt_out FROM contact 
        WHERE email = p_old_email;

        UPDATE internal_contact SET email = p_new_email 
        WHERE email = p_old_email;
        DELETE FROM contact WHERE email = p_old_email AND NOT EXISTS 
            (SELECT * FROM external_contact WHERE email = p_old_email);
    END IF;
    COMMIT;
END; //

DELIMITER ;
