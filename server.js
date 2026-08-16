// server.js
const path = require("path");
const express = require("express");
const session = require("express-session");

require("./db/seed"); // seeds the catalog on first run; no-op after that

const productsRouter = require("./routes/products");
const cartRouter = require("./routes/cart");
const authRouter = require("./routes/auth");
const ordersRouter = require("./routes/orders");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    name: "connect.sid",
    secret: process.env.SESSION_SECRET || "kessel-coffee-dev-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
    },
  })
);

app.use("/api/products", productsRouter);
app.use("/api/cart", cartRouter);
app.use("/api/auth", authRouter);
app.use("/api/orders", ordersRouter);

app.use(express.static(path.join(__dirname, "public")));

// Fall back to index.html for the root; other unknown paths get a 404 JSON
// for API calls or the static 404 handling built into express.static above.
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found." });
});

app.listen(PORT, () => {
  console.log(`Kessel Coffee Co. running at http://localhost:${PORT}`);
});
