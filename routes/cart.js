// routes/cart.js
// The cart lives in the session as { [productId]: quantity }, so guests can
// add to cart before creating an account. Every read re-joins against the
// products table so price and stock are always current, never stale.

const express = require("express");
const db = require("../db/database");

const router = express.Router();

function getCartView(session) {
  const cart = session.cart || {};
  const ids = Object.keys(cart).map(Number);

  if (ids.length === 0) {
    return { items: [], subtotal_cents: 0, item_count: 0 };
  }

  const placeholders = ids.map(() => "?").join(",");
  const products = db
    .prepare(`SELECT * FROM products WHERE id IN (${placeholders})`)
    .all(...ids);
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));

  const items = [];
  let subtotal_cents = 0;
  let item_count = 0;

  for (const idStr of Object.keys(cart)) {
    const id = Number(idStr);
    const product = byId[id];
    if (!product) continue; // product was removed from the catalog
    const quantity = Math.min(cart[idStr], product.stock);
    if (quantity <= 0) continue;
    const line_total_cents = quantity * product.price_cents;
    subtotal_cents += line_total_cents;
    item_count += quantity;
    items.push({
      product_id: product.id,
      name: product.name,
      sku: product.sku,
      image: product.image,
      price_cents: product.price_cents,
      stock: product.stock,
      quantity,
      line_total_cents,
    });
  }

  return { items, subtotal_cents, item_count };
}

// GET /api/cart
router.get("/", (req, res) => {
  res.json(getCartView(req.session));
});

// POST /api/cart/add  { productId, quantity }
router.post("/add", (req, res) => {
  const productId = Number(req.body.productId);
  const quantity = Math.max(1, Number(req.body.quantity) || 1);

  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(productId);
  if (!product) {
    return res.status(404).json({ error: "That product doesn't exist." });
  }

  if (!req.session.cart) req.session.cart = {};
  const current = req.session.cart[productId] || 0;
  req.session.cart[productId] = Math.min(current + quantity, product.stock);

  res.json(getCartView(req.session));
});

// PUT /api/cart/update  { productId, quantity }
router.put("/update", (req, res) => {
  const productId = Number(req.body.productId);
  const quantity = Number(req.body.quantity);

  if (!req.session.cart) req.session.cart = {};

  if (!quantity || quantity <= 0) {
    delete req.session.cart[productId];
  } else {
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(productId);
    if (!product) {
      return res.status(404).json({ error: "That product doesn't exist." });
    }
    req.session.cart[productId] = Math.min(quantity, product.stock);
  }

  res.json(getCartView(req.session));
});

// DELETE /api/cart/remove/:productId
router.delete("/remove/:productId", (req, res) => {
  if (req.session.cart) delete req.session.cart[req.params.productId];
  res.json(getCartView(req.session));
});

// DELETE /api/cart/clear
router.delete("/clear", (req, res) => {
  req.session.cart = {};
  res.json(getCartView(req.session));
});

module.exports = router;
