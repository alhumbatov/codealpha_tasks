// public/js/api.js
// Small shared helpers used by every page: a fetch wrapper that talks JSON,
// a money formatter, and the nav bar's auth/cart state.

async function api(path, options = {}) {
  const res = await fetch(path, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Something went wrong. Try again.");
  }
  return data;
}

function formatMoney(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

// Fills in the cart count badge and the account/login link in the header.
// Every page includes an element with id="cart-count" and id="account-slot".
async function initNav() {
  const cartBadge = document.getElementById("cart-count");
  const accountSlot = document.getElementById("account-slot");

  try {
    const cart = await api("/api/cart");
    if (cartBadge) cartBadge.textContent = cart.item_count;
  } catch (e) {
    // cart endpoint should never fail; ignore quietly
  }

  if (!accountSlot) return;

  try {
    const { user } = await api("/api/auth/me");
    accountSlot.innerHTML = `
      <a href="/orders.html">Orders</a>
      <span style="opacity:.6">${escapeHtml(user.name.split(" ")[0])}</span>
      <button type="button" class="link-btn" id="logout-btn">Sign out</button>
    `;
    document.getElementById("logout-btn").addEventListener("click", async () => {
      await api("/api/auth/logout", { method: "POST" });
      window.location.href = "/index.html";
    });
  } catch (e) {
    accountSlot.innerHTML = `<a href="/login.html">Sign in</a>`;
  }
}

document.addEventListener("DOMContentLoaded", initNav);
