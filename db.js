const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'store.db'));
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    total INTEGER NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL,
    price INTEGER NOT NULL
  );
`);

// Add sample products only when the table is empty
const { count } = db.prepare('SELECT COUNT(*) AS count FROM products').get();

if (count === 0) {
  const insert = db.prepare(
    'INSERT INTO products (name, description, price) VALUES (?, ?, ?)'
  );
  [
    ['Wireless Earbuds', 'Bluetooth earbuds with a charging case.', 18500],
    ['Power Bank 20000mAh', 'Charges a phone several times over.', 22000],
    ['Smart Watch', 'Tracks steps, heart rate and notifications.', 35000],
    ['Bluetooth Speaker', 'Portable speaker with deep bass.', 27500],
    ['USB-C Fast Charger', 'Fast wall charger for phones and tablets.', 9500],
    ['Wireless Mouse', 'Quiet, lightweight mouse for laptops.', 7500],
  ].forEach((product) => insert.run(...product));
}

module.exports = db;
