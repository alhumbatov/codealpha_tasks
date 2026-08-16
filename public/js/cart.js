// public/js/cart.js — cart page, rendered as a receipt

const root = document.getElementById("cart-root");

function lineHtml(item) {
  return `
    <div class="receipt-line" data-product-id="${item.product_id}">
      <span class="name">
        ${escapeHtml(item.name)}<br/>
        <span class="qty">
          <button type="button" class="qty-dec" aria-label="Decrease quantity">−</button>
          ${item.quantity} × ${formatMoney(item.price_cents)}
          <button type="button" class="qty-inc" aria-label="Increase quantity">+</button>
          · <button type="button" class="receipt-remove">remove</button>
        </span>
      </span>
      <span>${formatMoney(item.line_total_cents)}</span>
    </div>
  `;
}

function render(cart) {
  if (cart.items.length === 0) {
    root.innerHTML = `
      <div class="receipt">
        <div class="receipt-inner">
          <div class="receipt-head">
            <div class="brand-mark">Kessel Coffee Co.</div>
            <div class="sub">Order slip</div>
          </div>
          <div class="receipt-empty">
            Your cart's empty.<br/>Add something to brew.
          </div>
          <div class="receipt-actions">
            <a href="/index.html" class="btn btn-dark btn-block">Browse the catalog</a>
          </div>
        </div>
      </div>
    `;
    return;
  }

  root.innerHTML = `
    <div class="receipt">
      <div class="receipt-inner">
        <div class="receipt-head">
          <div class="brand-mark">Kessel Coffee Co.</div>
          <div class="sub">Order slip — ${cart.item_count} item${cart.item_count === 1 ? "" : "s"}</div>
        </div>

        <div id="receipt-lines">
          ${cart.items.map(lineHtml).join("")}
        </div>

        <div class="receipt-line total">
          <span>Subtotal</span>
          <span>${formatMoney(cart.subtotal_cents)}</span>
        </div>

        <div class="receipt-actions">
          <a href="/checkout.html" class="btn btn-primary btn-block">Checkout</a>
          <button type="button" class="btn btn-outline btn-block" id="clear-btn" style="border-color:var(--line); color:var(--ink);">Empty cart</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById("receipt-lines").addEventListener("click", async (e) => {
    const lineEl = e.target.closest(".receipt-line");
    if (!lineEl) return;
    const productId = Number(lineEl.dataset.productId);

    if (e.target.classList.contains("receipt-remove")) {
      const updated = await api(`/api/cart/remove/${productId}`, { method: "DELETE" });
      render(updated);
      initNav();
    } else if (e.target.classList.contains("qty-inc") || e.target.classList.contains("qty-dec")) {
      const item = cart.items.find((i) => i.product_id === productId);
      const delta = e.target.classList.contains("qty-inc") ? 1 : -1;
      const updated = await api("/api/cart/update", {
        method: "PUT",
        body: { productId, quantity: item.quantity + delta },
      });
      render(updated);
      initNav();
    }
  });

  document.getElementById("clear-btn").addEventListener("click", async () => {
    const updated = await api("/api/cart/clear", { method: "DELETE" });
    render(updated);
    initNav();
  });
}

async function load() {
  try {
    const cart = await api("/api/cart");
    render(cart);
  } catch (e) {
    root.innerHTML = `<div class="empty-state"><h3>Couldn't load your cart</h3><p>${escapeHtml(e.message)}</p></div>`;
  }
}

load();
