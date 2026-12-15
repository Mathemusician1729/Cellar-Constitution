INSERT INTO storage_type (`type_name`, `temperature`)
VALUES ('cellar', 15),
('freezer', 10),
('pantry', 20),
('refrigerator', 4);

INSERT INTO storage (`storage_name`, `type_name`, `capacity`, `location`)
VALUES ('cellar1', 'cellar', 1000, 'your mom'),
('cellar2', 'cellar', null, 'main HQ'),
('freezer1', 'freezer', 500, 'building1'),
('fridge1', 'refrigerator', 100, 'building1'),
('pantry1', 'pantry', null, 'building1');

INSERT INTO item_type (`type_name`, `unit_quantity`, `measurement_unit`, perishable, storage_type_name)
VALUES ('apple', 1, null, true, null),
('banana', 1, null, true, null),
('bread', 1, 'loaf', true, 'pantry'),
('cherries', 1, 'kg', true, 'refrigerator'),
('frozen strawberries', 1, 'kg', true, 'freezer'),
('crackers', 1, 'package', false, 'pantry'),
('peanuts', 1, 'kg', true, null),
('ice cream', 1, null, true, 'freezer');

INSERT INTO dietary_flags(`item_type_name`, `dietary_flag`)
VALUES ('peanuts', 'nuts'),
('peanuts', 'peanuts'),
('cherries', 'gluten-free'),
('cherries', 'vegetarian'),
('apple', 'GF'),
('apple', 'V');

INSERT INTO stored_item (item_type_name, quantity, date_received, expiration_date, storage_name)
VALUES('apple', 3, "2012-12-12", "2038-01-20", 'cellar1'),
('bread', 2, null, null , null),
('ice cream', 4, null, null, null),
('bread', 5, null, "2026-12-12", 'pantry1'),
('peanuts', 4, null, null, null),
('frozen strawberries', 3, "2026-12-15", null, 'freezer1'),
('cherries', 1.4, null, null, 'fridge1');

INSERT INTO nutrition_facts (`item_type_name`, `nutrient_type`, `quantity`, `measurement_unit`)
VALUES ('apple', 'calories', 100, null),
('apple', 'fat', 0.3, 'g'),
('apple', 'protein', 0.473, 'g'),
('apple', 'carbohydrates', 25.1, 'g'),
('apple', 'sugar', 18.9, 'g'),
('apple', 'fibre', 4.37, 'g'),
('peanuts', 'calories', 5670, null),
('peanuts', 'protein', 258, 'g'),
('peanuts', 'carbohydrates', 161, 'g'),
('peanuts', 'fibre', 85, 'g'),
('peanuts', 'fat', 492, 'g');

SET NAMES utf8mb4; -- recognizes characters with accents as a single char

INSERT INTO contact (email, phone_number, `name`, address, email_opt_out)
VALUES ('orders@rivergrocers.ca', '403-555-0101', 'Riverside Grocers', '12 River Rd', 0),
('nguyen.family@gmail.com', '587-555-0150', 'Nguyen family', '88 Elm St', 0),
('maria.lopez@gmail.com', '403-555-0177', 'Maria Lopez', '31 Birch Cres', 1),
('intake@calgaryshelters.org', '403-555-0190', 'Calgary Shelter Network', '400 Centre St', 0),
('sales@bowvalleyfarms.ca', '403-555-0123', 'Bow Valley Farms', 'RR 2, Cochrane', 0);

INSERT INTO external_contact (email, phone_number, `name`, address)
VALUES ('orders@rivergrocers.ca', '403-555-0101', 'River Grocers', '12 River Rd'),
('nguyen.family@gmail.com', '587-555-0150', 'Nguyen family', '88 Elm St'),
('maria.lopez@gmail.com', '403-555-0177', 'Maria Lopez', '31 Birch Cres'),
('intake@calgaryshelters.org', '403-555-0190', 'Calgary Shelter Network', '400 Centre St'),
('sales@bowvalleyfarms.ca', '403-555-0123', 'Bow Valley Farms', 'RR 2, Cochrane');

INSERT INTO external_org (org_id, org_name)
VALUES (1, 'Riverside Grocers'),
(2, 'Nguyen household'),
(4, 'Calgary Shelter Network'),
(5, 'Bow Valley Farms');

INSERT INTO household (household_id, household_size)
VALUES (2, 4);

INSERT INTO supplier (supplier_id)
VALUES (1), (5);

INSERT INTO donor (donor_id)
VALUES (1), (3);

INSERT INTO ext_id_surrogate_key (external_id)
VALUES (1), (3), (5);

INSERT INTO item_donor (donor_id)
VALUES (1), (3);

INSERT INTO seller (seller_id)
VALUES (1), (5);

INSERT INTO contact (email, phone_number, `name`, address, email_opt_out)
VALUES ('sam@cellar.org', '403-555-0100', 'Sam Staff', '1 Main St', 0),
('ada@cellar.org', NULL, 'Ada Admin', NULL, 0),
('val@cellar.org', '403-555-0111', 'Val Volunteer', '9 Oak Ave', 1),
('bob@cellar.org', NULL, 'Nia bob', NULL, 0),
('zoe.ipsum@cellar.org', '+1 (403) 555-0199 x9', 'Zoë O''Brien-Featherstonehaugh de la Montagne-Raeyn', '12000 Saddlebrook Point NE, Unit 4410, Calgary, AB', 0);

INSERT INTO internal_contact (email, sha256sum, salt)
VALUES ('sam@cellar.org', '0bed674119119de1def69c547747157bef21d83789eb38d44bff8c48e3a3b703', 'a1b2c3d4e5f60718293a4b5c6d7e8f90'),
('ada@cellar.org', '3d8912b0af4160841f5919dec7b4bf3f99c6270b45eae520e00fda7fa53a824a', '0f9e8d7c6b5a49382716051f2e3d4c5b'),
('val@cellar.org', '182fa0aaddfe9a6b20e94cabec69d21e7410effca571600f0626765ff933f51f', '5c3e9a1b7d2f40618a9b0c1d2e3f4a5b'),
('bob@cellar.org', '8fce199ec0a6af47093f2b319d8624979b71c94c892b2c723c3f4b6f2cb0b0c6', '7a8b9c0d1e2f30415263748596a7b8c9'),
('maria.lopez@gmail.com', '254b1bca6820375baadebc7d4286bc288f43ffedea962888f41d37947d142ad8', '1f2e3d4c5b6a79808f9eadbccbdaeaf0'),
('zoe.ipsum@cellar.org', '89d418977d3b7020afab27468333f6bbfe0aa7ecd1baa9d176180a6b1bfaf21f', '9e8d7c6b5a4f30211203f4e5d6c7b8a9');

INSERT INTO staff (internal_id, salary)
VALUES (1, 50000), (2, 62000), (6, 48000);

INSERT INTO admin (internal_id)
VALUES (2);

INSERT INTO volunteer (internal_id, hours_worked, supervisor_id)
VALUES (3, 12, 1),
(4, 0, 1),
(5, 3, 6);

INSERT INTO volunteer_task (task_name)
VALUES ('Sorting donations'), ('Hamper packing');

INSERT INTO volunteer_shift (task_name, manager_id, `date`, start_timestamp, end_timestamp, location)
VALUES ('Sorting donations', 1, '2026-11-28', '09:00', '12:00', 'Warehouse'),
('Sorting donations', 1, '2027-01-09', '09:00', '12:00', 'Warehouse'),
('Hamper packing', 1, '2027-01-16', '13:00', '16:00', 'Main hall');

INSERT INTO scheduled_for (v_id, task_name, `date`, start_timestamp, end_timestamp, location)
VALUES (3, 'Sorting donations', '2026-11-28', '09:00', '12:00', 'Warehouse'),
(3, 'Sorting donations', '2027-01-09', '09:00', '12:00', 'Warehouse'),
(3, 'Hamper packing', '2027-01-16', '13:00', '16:00', 'Main hall'),
(5, 'Hamper packing', '2027-01-16', '13:00', '16:00', 'Main hall');

INSERT INTO item_type (`type_name`, `unit_quantity`, `measurement_unit`, perishable, storage_type_name)
VALUES ('fruit salad', 1, 'bowl', true, 'refrigerator'),
('peanut butter toast', 1, 'slice', true, 'pantry'),
('banana bread', 1, 'loaf', true, 'pantry');

INSERT INTO recipe (item_type_name)
VALUES ('fruit salad'), ('peanut butter toast'), ('banana bread');

INSERT INTO ingredient_for (ingredient_name, recipe_name, quantity)
VALUES ('apple', 'fruit salad', 2),
('banana', 'fruit salad', 2),
('cherries', 'fruit salad', 1),
('bread', 'peanut butter toast', 1),
('peanuts', 'peanut butter toast', 1),
('banana', 'banana bread', 3);

INSERT INTO dietary_flags (item_type_name, dietary_flag)
VALUES ('fruit salad', 'Vegan'),
('fruit salad', 'Gluten-free'),
('peanut butter toast', 'Vegetarian'),
('peanut butter toast', 'Contains nuts');

CALL log_item_donation(1, 'apple', 40, 'fridge1', '2026-12-01', '2026-12-28');
CALL log_item_donation(3, 'crackers', 12, 'pantry1', '2026-12-04', NULL);
CALL log_item_donation(1, 'bread', 10, 'pantry1', '2026-12-08', '2026-12-16');

CALL log_monetary_donation(3, 150.00);
CALL log_monetary_donation(1, 500.00);

CALL log_purchase(5, 'banana', 30, 'cellar1', 18.75, '2026-12-03', '2026-12-14');
CALL log_purchase(1, 'peanuts', 5, 'pantry1', 42.50, '2026-12-09', '2027-06-01');

CALL log_deduction(4, 2, 'Distributed', NULL, 2, NULL);
CALL log_deduction(3, 1, 'Discarded', 'Expired', NULL, NULL);
CALL log_deduction(1, 2, 'Used_in', NULL, NULL, 'fruit salad');