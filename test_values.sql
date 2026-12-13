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
VALUES ('apple', null, null, true, null),
('banana', null, null, true, null),
('bread', null, 'loaf', true, 'pantry'),
('cherries', 1, 'kg', true, 'refrigerator'),
('frozen strawberries', 1, 'kg', true, 'freezer'),
('crackers', 1, 'package', false, 'pantry'),
('peanuts', 1, 'kg', true, null),
('ice cream', null, null, true, 'freezer');

INSERT INTO dietary_flags(`item_type_name`, `dietary_flag`)
VALUES ('peanuts', 'nuts'),
('peanuts', 'peanuts'),
('cherries', 'gluten-free'),
('cherries', 'vegetarian'),
('apple', 'GF'),
('apple', 'V');

INSERT INTO stored_item (item_type_name, quantity, date_received, expiration_date)
VALUES('apple', 3, "2012-12-12", "2038-01-20"),
('bread', 2, null, null),
('ice cream', 4, null, null),
('bread', 5, null, "2026-12-12"),
('peanuts', 4, null, null),
('frozen strawberries', 3, "2026-12-15", null),
('cherries', 1.4, null, null);

INSERT INTO nutrition_fact (`item_type_name`, `nutrient_type`, `quantity`, `measurement_unit`)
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

INSERT INTO stores (batch_id, storage_name, quantity)
VALUES (1, 'cellar1', null),
(6, 'freezer1', null),
(4, 'cellar1', 3),
(4, 'cellar2', 2);
