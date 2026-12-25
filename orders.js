const express = require('express');
const db = require('./db');

const router = express.Router();

router.post('/api/orders', (req, res) => {
  const userId = req.session.userId;
  if (!userId) return res.status(401).json({ error: 'Log in to place your order' });

  // Prices come from the database, never from the browser
  const findProduct = db.prepare('SELECT * FROM products WHERE id = ?');
  const items = Object.entries(req.body.cart || {}).map(([id, quantity]) => ({
    product: findProduct.get(id),
    quantity,
  }));

  const valid = items.length > 0 && items.every(
    (i) => i.product && Number.isInteger(i.quantity) && i.quantity > 0
  );
  if (!valid) return res.status(400).json({ error: 'Your cart is empty or invalid' });

  const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  // Save the order and its items together, or not at all
  const saveOrder = db.transaction(() => {
    const orderId = db.prepare('INSERT INTO orders (user_id, total) VALUES (?, ?)')
      .run(userId, total).lastInsertRowid;
    const addItem = db.prepare(
      'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)'
    );
    for (const i of items) addItem.run(orderId, i.product.id, i.quantity, i.product.price);
    return orderId;
  });

  res.status(201).json({ orderId: saveOrder(), total });
});

module.exports = router;
