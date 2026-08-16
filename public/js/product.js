// public/js/product.js — product detail page

const params = new URLSearchParams(window.location.search);
const productId = params.get("id");
const root = document.getElementById("product-root");

function render(product) {
  document.title = `${product.name} — Kessel Coffee Co.`;
  const out = product.stock === 0;

  root.innerHTML = `
    <div class="pd-layout">
      <div class="pd-media">
        <img src="/img/${product.image}" alt="${escapeHtml(product.name)}" style="width:70%;" />
      </div>
      <div>
        <p class="pd-eyebrow">${escapeHtml(product.sku)} — ${escapeHtml(product.category)}</p>
        <h1 class="pd-title">${escapeHtml(product.name)}</h1>
        <p class="pd-price">${formatMoney(product.price_cents)}</p>
        <p class="pd-desc">${escapeHtml(product.description)}</p>

        <div class="qty-row">
          <div class="qty-stepper">
            <button type="button" id="qty-minus" aria-label="Decrease quantity">−</button>
            <input type="text" id="qty-input" value="1" inputmode="numeric" aria-label="Quantity" />
            <button type="button" id="qty-plus" aria-label="Increase quantity">+</button>
          </div>
          <button class="btn btn-primary" id="add-btn" ${out ? "disabled" : ""}>
            ${out ? "Sold out" : "Add to cart"}
          </button>
        </div>

        <p class="pd-note" id="pd-note">
          ${out ? "Check back soon — this one's out of stock." : `${product.stock} in stock, ships in 2-3 days.`}
        </p>
      </div>
    </div>
  `;

  const qtyInput = document.getElementById("qty-input");
  const clamp = (n) => Math.max(1, Math.min(n, product.stock || 1));

  document.getElementById("qty-minus").addEventListener("click", () => {
    qtyInput.value = clamp((parseInt(qtyInput.value, 10) || 1) - 1);
  });
  document.getElementById("qty-plus").addEventListener("click", () => {
    qtyInput.value = clamp((parseInt(qtyInput.value, 10) || 1) + 1);
  });
  qtyInput.addEventListener("change", () => {
    qtyInput.value = clamp(parseInt(qtyInput.value, 10) || 1);
  });

  const addBtn = document.getElementById("add-btn");
  if (!out) {
    addBtn.addEventListener("click", async () => {
      addBtn.disabled = true;
      addBtn.textContent = "Adding…";
      try {
        await api("/api/cart/add", {
          method: "POST",
          body: { productId: product.id, quantity: parseInt(qtyInput.value, 10) || 1 },
        });
        addBtn.textContent = "Added ✓";
        initNav();
        setTimeout(() => {
          addBtn.textContent = "Add to cart";
          addBtn.disabled = false;
        }, 1200);
      } catch (e) {
        document.getElementById("pd-note").textContent = e.message;
        addBtn.textContent = "Add to cart";
        addBtn.disabled = false;
      }
    });
  }
}

async function load() {
  if (!productId) {
    root.innerHTML = `<div class="empty-state"><h3>No product selected</h3><p>Head back to the <a href="/index.html">catalog</a>.</p></div>`;
    return;
  }
  try {
    const { product } = await api(`/api/products/${productId}`);
    render(product);
  } catch (e) {
    root.innerHTML = `<div class="empty-state"><h3>Couldn't find that product</h3><p>${escapeHtml(e.message)} — back to the <a href="/index.html">catalog</a>.</p></div>`;
  }
}

load();
