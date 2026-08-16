// public/js/main.js — home page: filters, search, product grid

let currentCategory = "All";
let currentSearch = "";
let searchDebounce = null;

function productCardHtml(product, index) {
  const low = product.stock > 0 && product.stock <= 5;
  const out = product.stock === 0;
  return `
    <a class="card" href="/product.html?id=${product.id}">
      <div class="card-media">
        <img src="/img/${product.image}" alt="${escapeHtml(product.name)}" loading="lazy" />
      </div>
      <div class="card-body">
        <span class="card-no">No. ${String(index + 1).padStart(3, "0")} — ${escapeHtml(product.sku)}</span>
        <h3 class="card-title">${escapeHtml(product.name)}</h3>
        <span class="card-cat">${escapeHtml(product.category)}</span>
        <div class="card-foot">
          <span class="price">${formatMoney(product.price_cents)}</span>
          <span class="stock-flag ${low ? "low" : ""}">
            ${out ? "Sold out" : low ? `Only ${product.stock} left` : "In stock"}
          </span>
        </div>
      </div>
    </a>
  `;
}

async function loadCategories() {
  const filtersEl = document.getElementById("filters");
  try {
    const { categories } = await api("/api/products/categories");
    for (const cat of categories) {
      const btn = document.createElement("button");
      btn.className = "pill";
      btn.type = "button";
      btn.dataset.category = cat;
      btn.textContent = cat;
      filtersEl.appendChild(btn);
    }
    filtersEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill");
      if (!btn) return;
      filtersEl.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = btn.dataset.category;
      loadProducts();
    });
  } catch (e) {
    // filters are optional; catalog still works without them
  }
}

async function loadProducts() {
  const grid = document.getElementById("product-grid");
  grid.innerHTML = `<p class="loading-state">Loading the shelf…</p>`;

  const params = new URLSearchParams();
  if (currentCategory && currentCategory !== "All") params.set("category", currentCategory);
  if (currentSearch) params.set("search", currentSearch);

  try {
    const { products } = await api(`/api/products?${params.toString()}`);
    if (products.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>Nothing on this shelf</h3>
          <p>Try a different category or search term.</p>
        </div>`;
      return;
    }
    grid.innerHTML = `<div class="grid">${products.map(productCardHtml).join("")}</div>`;
  } catch (e) {
    grid.innerHTML = `<div class="empty-state"><h3>Couldn't load the catalog</h3><p>${escapeHtml(e.message)}</p></div>`;
  }
}

document.getElementById("search-input").addEventListener("input", (e) => {
  clearTimeout(searchDebounce);
  const value = e.target.value.trim();
  searchDebounce = setTimeout(() => {
    currentSearch = value;
    loadProducts();
  }, 250);
});

loadCategories();
loadProducts();
