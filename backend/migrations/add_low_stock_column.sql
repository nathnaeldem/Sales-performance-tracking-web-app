-- Add low_stock column to products table
ALTER TABLE `products` 
ADD COLUMN `low_stock` INT DEFAULT 0 COMMENT 'Threshold for low stock alert' AFTER `selling_price`;
