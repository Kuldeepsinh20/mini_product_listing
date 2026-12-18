CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

INSERT INTO products (name, category, price) VALUES
  ('Wireless Mouse', 'Accessories', 799.00),
  ('Mechanical Keyboard', 'Accessories', 3499.00),
  ('27 inch Monitor', 'Displays', 15999.00),
  ('Wireless Headphones', 'Audio', 2499.00),
  ('Bluetooth Speaker', 'Audio', 1899.00),
  ('1TB External SSD', 'Storage', 6499.00),
  ('USB-C Hub 7-in-1', 'Accessories', 1499.00),
  ('24 inch IPS Monitor', 'Displays', 11499.00),
  ('Wi-Fi 6 Router', 'Networking', 4299.00),
  ('1080p HD Webcam', 'Peripherals', 2199.00);
