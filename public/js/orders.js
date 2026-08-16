// public/js/orders.js — order history list, or a single order's receipt

const root = document.getElementById("orders-root");
const params = new URLSearchParams(window.location.search);
const orderId = params.get("id");
const justPlaced = params.get("placed") === "1";

function formatDate(isoLike) {
  // SQLite datetime('now') returns "YYYY-MM-DD HH:MM:SS" (UTC, no offset)
  const d = new Date(isoLike.replace(" ", "T") + "Z");
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function orderReceiptHtml(order, { justPlaced }) {
  return `
    <div class="section-head">
      <div>
        <span class="eyebrow">${justPlaced ? "Order confirmed" : "Order detail"}</span>
        <h2>${justPlaced ? "Thanks — it's on the way" : `Order #${order.id}`}</h2>
      </div>
      <a href="/orders.html" class="btn btn-outline" style="border-color:var(--line); color:var(--ink);">All orders</a>
    </div>

    <div class="receipt">
      <div class="receipt-inner">
        <div class="receipt-head">
          <div class="brand-mark">Kessel Coffee Co.</div>
          <div class="sub">${formatDate(order.created_at)} · ${escapeHtml(order.status)}</div>
        </div>

        ${order.items
          .map(
            (i) => `
          <div class="receipt-line">
            <span class="name">${escapeHtml(i.name)}<br/><span class="qty">${i.quantity} × ${formatMoney(i.price_cents)}</span></span>
            <span>${formatMoney(i.price_cents * i.quantity)}</span>
          </div>`
          )
          .join("")}

        <div class="receipt-line total">
          <span>Total</span>
          <span>${formatMoney(order.subtotal_cents)}</span>
        </div>

        <div style="margin-top:18px; font-size:0.8rem; color:var(--ink-soft); line-height:1.6;">
          Ships to:<br/>
          ${escapeHtml(order.shipping_name)}<br/>
          ${escapeHtml(order.shipping_address)}<br/>
          ${escapeHtml(order.shipping_city)}, ${escapeHtml(order.shipping_postal)}
        </div>

        ${justPlaced ? `<div class="receipt-actions"><a href="/index.html" class="btn btn-dark btn-block">Back to the catalog</a></div>` : ""}
      </div>
    </div>
  `;
}

function orderListHtml(orders) {
  if (orders.length === 0) {
    return `
      <div class="section-head">
        <div><span class="eyebrow">Your history</span><h2>Orders</h2></div>
      </div>
      <div class="empty-state">
        <h3>No orders yet</h3>
        <p>Once you check out, your orders will show up here.</p>
        <a href="/index.html" class="btn btn-primary" style="margin-top:14px;">Browse the catalog</a>
      </div>`;
  }

  return `
    <div class="section-head">
      <div><span class="eyebrow">Your history</span><h2>Orders</h2></div>
    </div>
    ${orders
      .map(
        (o) => `
      <a class="order-row" href="/orders.html?id=${o.id}">
        <span class="oid">Order #${o.id}</span>
        <span class="odate">${formatDate(o.created_at)}</span>
        <span class="status-tag">${escapeHtml(o.status)}</span>
        <span class="price">${formatMoney(o.subtotal_cents)}</span>
      </a>`
      )
      .join("")}
  `;
}

async function load() {
  try {
    await api("/api/auth/me");
  } catch (e) {
    root.innerHTML = `
      <div class="empty-state">
        <h3>Sign in to see your orders</h3>
        <a href="/login.html?next=/orders.html" class="btn btn-primary" style="margin-top:14px;">Sign in</a>
      </div>`;
    return;
  }

  try {
    if (orderId) {
      const { order } = await api(`/api/orders/${orderId}`);
      root.innerHTML = orderReceiptHtml(order, { justPlaced });
    } else {
      const { orders } = await api("/api/orders");
      root.innerHTML = orderListHtml(orders);
    }
  } catch (e) {
    root.innerHTML = `<div class="empty-state"><h3>Couldn't load that</h3><p>${escapeHtml(e.message)}</p></div>`;
  }
}

load();
