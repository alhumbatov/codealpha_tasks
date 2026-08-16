# Kessel Coffee Co.

A small e-commerce storefront for pour-over coffee gear — built as a
reference implementation with a plain HTML/CSS/JS frontend and an
Express.js + SQLite backend.

## Features

- **Product listings** — catalog grid with category filters and search
- **Product detail page** — quantity picker, stock status
- **Shopping cart** — session-based, works for guests, persists across pages
- **User registration/login** — bcrypt-hashed passwords, cookie sessions
- **Order processing** — checkout with shipping form, stock is validated and
  decremented atomically, order history and receipts per user
- **Database** — SQLite (via `better-sqlite3`), one file, no server to install

## Getting started

You'll need [Node.js](https://nodejs.org) 18 or later.

```bash
cd kessel-coffee-co
npm install
npm start
```

Then open **http://localhost:3000**.

The SQLite database is created automatically at `db/store.db` on first run,
and the catalog is seeded with 9 starter products. Delete `db/store.db` at
any time to reset everything (products, users, and orders).

Optional environment variables:

| Variable         | Default                    | Purpose                          |
|------------------|-----------------------------|-----------------------------------|
| `PORT`           | `3000`                      | Port the server listens on        |
| `SESSION_SECRET` | a dev default (change this) | Signs the session cookie          |

## Project structure

```
kessel-coffee-co/
├── server.js              # App entry point, middleware, route mounting
├── db/
│   ├── database.js        # SQLite connection + schema
│   ├── seed.js             # Starter catalog data
│   └── store.db            # Created on first run (gitignore this)
├── middleware/
│   └── auth.js              # requireAuth guard for protected routes
├── routes/
│   ├── auth.js               # /api/auth/*   register, login, logout, me
│   ├── products.js            # /api/products/*  catalog + detail
│   ├── cart.js                 # /api/cart/*   session-backed cart
│   └── orders.js                # /api/orders/*  checkout + history (auth required)
└── public/                       # Static frontend (vanilla HTML/CSS/JS)
    ├── index.html, product.html, cart.html, checkout.html,
    │   login.html, register.html, orders.html
    ├── css/style.css
    ├── js/*.js                    # one file per page, plus shared api.js
    └── img/*.svg                   # product illustrations
```

## How the pieces fit together

- **Cart** lives in the server-side session (`req.session.cart`), keyed by
  product ID → quantity. This means it works before you've signed in, and
  every read re-joins against the `products` table, so price and stock
  shown are always current.
- **Checkout** requires a signed-in user. It re-validates stock inside a
  single database transaction, inserts the order and its line items, and
  decrements stock — so two people can't oversell the last unit of
  something between page load and checkout.
- **Auth** uses `bcryptjs` for password hashing and `express-session` with
  an HTTP-only cookie. There's no token to manage on the frontend — the
  browser just sends the session cookie automatically.
- **Money** is stored and passed around as integer cents (`price_cents`)
  to avoid floating-point rounding issues, and formatted to `$X.XX` only
  in the UI layer.

## Notes on taking this further

This is a learning/demo-scale project, not a production checklist. Before
shipping something like this for real, you'd want to look at:

- Swapping the default in-memory session store for something like
  `connect-sqlite3` or Redis, so sessions survive a server restart
- Real payment processing (Stripe, etc.) — there's no payment step here
- CSRF protection on the state-changing endpoints
- Rate limiting on `/api/auth/login` and `/api/auth/register`
- Input validation with a schema library instead of hand-rolled checks
- HTTPS and a non-default `SESSION_SECRET` in any deployed environment
