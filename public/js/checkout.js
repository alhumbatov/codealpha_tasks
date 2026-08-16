// public/js/checkout.js

const root = document.getElementById("checkout-root");

function summaryHtml(cart) {
  return `
    <div class="receipt">
      <div class="receipt-inner">
        <div class="receipt-head">
          <div class="brand-mark">Kessel Coffee Co.</div>
          <div class="sub">Order summary</div>
        </div>
        ${cart.items
          .map(
            (i) => `
          <div class="receipt-line">
            <span class="name">${escapeHtml(i.name)}<br/><span class="qty">${i.quantity} × ${formatMoney(i.price_cents)}</span></span>
            <span>${formatMoney(i.line_total_cents)}</span>
          </div>`
          )
          .join("")}
        <div class="receipt-line total">
          <span>Subtotal</span>
          <span>${formatMoney(cart.subtotal_cents)}</span>
        </div>
      </div>
    </div>
  `;
}

function formHtml() {
  return `
    <div class="form-card" style="padding:32px 30px;">
      <h1 style="font-size:1.3rem;">Shipping details</h1>
      <p class="sub">Nothing actually ships — this is a demo store.</p>
      <div class="form-error" id="checkout-error"></div>
      <form id="checkout-form">
        <div class="field">
          <label for="shippingName">Full name</label>
          <input id="shippingName" name="shippingName" type="text" required />
        </div>
        <div class="field">
          <label for="shippingAddress">Street address</label>
          <input id="shippingAddress" name="shippingAddress" type="text" required />
        </div>
        <div class="field field-row">
          <div>
            <label for="shippingCity">City</label>
            <input id="shippingCity" name="shippingCity" type="text" required />
          </div>
          <div>
            <label for="shippingPostal">Postal code</label>
            <input id="shippingPostal" name="shippingPostal" type="text" required />
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-block" id="place-order-btn">Place order</button>
      </form>
    </div>
  `;
}

async function load() {
  let me;
  try {
    me = await api("/api/auth/me");
  } catch (e) {
    root.innerHTML = `
      <div class="empty-state">
        <h3>Sign in to check out</h3>
        <p>Your cart is saved — sign in or create an account to finish the order.</p>
        <a href="/login.html?next=/checkout.html" class="btn btn-primary" style="margin-top:14px;">Sign in</a>
      </div>`;
    return;
  }

  let cart;
  try {
    cart = await api("/api/cart");
  } catch (e) {
    root.innerHTML = `<div class="empty-state"><h3>Couldn't load your cart</h3></div>`;
    return;
  }

  if (cart.items.length === 0) {
    root.innerHTML = `
      <div class="empty-state">
        <h3>Your cart is empty</h3>
        <p>Add something from the catalog before checking out.</p>
        <a href="/index.html" class="btn btn-primary" style="margin-top:14px;">Browse the catalog</a>
      </div>`;
    return;
  }

  root.innerHTML = `
    <div class="checkout-layout">
      ${formHtml()}
      ${summaryHtml(cart)}
    </div>
  `;

  document.getElementById("checkout-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("checkout-error");
    const btn = document.getElementById("place-order-btn");
    errorEl.classList.remove("show");
    btn.disabled = true;
    btn.textContent = "Placing order…";

    const form = e.target;
    const body = {
      shippingName: form.shippingName.value.trim(),
      shippingAddress: form.shippingAddress.value.trim(),
      shippingCity: form.shippingCity.value.trim(),
      shippingPostal: form.shippingPostal.value.trim(),
    };

    try {
      const { order } = await api("/api/orders/checkout", { method: "POST", body });
      window.location.href = `/orders.html?id=${order.id}&placed=1`;
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.classList.add("show");
      btn.disabled = false;
      btn.textContent = "Place order";
    }
  });
}

load();
