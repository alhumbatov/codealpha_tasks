// routes/orders.js
const express = require("express");
const db = require("../db/database");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

// POST /api/orders/checkout
// { shippingName, shippingAddress, shippingCity, shippingPostal }
router.post("/checkout", (req, res) => {
  const cart = req.session.cart || {};
  const ids = Object.keys(cart).map(Number);

  if (ids.length === 0) {
    return res.status(400).json({ error: "Your cart is empty." });
  }

  const { shippingName, shippingAddress, shippingCity, shippingPostal } = req.body;
  if (!shippingName || !shippingAddress || !shippingCity || !shippingPostal) {
    return res.status(400).json({ error: "Full shipping details are required." });
  }

  const placeOrder = db.transaction(() => {
    const placeholders = ids.map(() => "?").join(",");
    const products = db
      .prepare(`SELECT * FROM products WHERE id IN (${placeholders})`)
      .all(...ids);
    const byId = Object.fromEntries(products.map((p) => [p.id, p]));

    const lineItems = [];
    let subtotal_cents = 0;

    for (const idStr of Object.keys(cart)) {
      const id = Number(idStr);
      const product = byId[id];
      const quantity = cart[idStr];
      if (!product) {
        throw new Error(`One of the items in your cart is no longer available.`);
      }
      if (quantity > product.stock) {
        throw new Error(`Only ${product.stock} left of "${product.name}" - update your cart.`);
      }
      lineItems.push({ product, quantity });
      subtotal_cents += product.price_cents * quantity;
    }

    const orderInfo = db
      .prepare(`
        INSERT INTO orders (user_id, subtotal_cents, shipping_name, shipping_address, shipping_city, shipping_postal)
        VALUES (?, ?, ?, ?, ?, ?)
      `)
      .run(req.session.userId, subtotal_cents, shippingName, shippingAddress, shippingCity, shippingPostal);

    const orderId = orderInfo.lastInsertRowid;

    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, name, price_cents, quantity)
      VALUES (?, ?, ?, ?, ?)
    `);
    const decrementStock = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?");

    for (const { product, quantity } of lineItems) {
      insertItem.run(orderId, product.id, product.name, product.price_cents, quantity);
      decrementStock.run(quantity, product.id);
    }

    return orderId;
  });

  let orderId;
  try {
    orderId = placeOrder();
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }

  req.session.cart = {};

  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId);

  res.status(201).json({ order: { ...order, items } });
});

// GET /api/orders - current user's order history, most recent first
router.get("/", (req, res) => {
  const orders = db
    .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC")
    .all(req.session.userId);
  res.json({ orders });
});

// GET /api/orders/:id - a single order, with line items, if it belongs to the user
router.get("/:id", (req, res) => {
  const order = db
    .prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?")
    .get(req.params.id, req.session.userId);
  if (!order) {
    return res.status(404).json({ error: "Order not found." });
  }
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
  res.json({ order: { ...order, items } });
});

module.exports = router;
