import { addToCart, getCartCount } from './cart.js';

const grid = document.getElementById('product-grid');
const filterSelect = document.getElementById('category-filter');
const cartCountEl = document.getElementById('cart-count');

let allProducts = [];

function updateCartBadge() {
  cartCountEl.textContent = String(getCartCount());
}

function renderProducts(products) {
  grid.innerHTML = products
    .map(
      (p) => `
      <div class="product-card-wrap">
        <article class="product-card">
          <h3>${p.title}</h3>
          <p>$${p.price.toFixed(2)}</p>
          <button type="button" data-add-id="${p.id}">Add to Bag</button>
        </article>
      </div>
    `
    )
    .join('');
}

async function init() {
  updateCartBadge();
  try {
    const res = await fetch('./data/products.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    allProducts = await res.json();
    renderProducts(allProducts);
  } catch (err) {
    grid.innerHTML = `<p>Could not load products: ${err.message}</p>`;
  }
}

filterSelect.addEventListener('change', (e) => {
  const val = e.target.value;
  const filtered = val === 'all' ? allProducts : allProducts.filter((p) => p.category === val);
  renderProducts(filtered);
});

grid.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-add-id]');
  if (!btn) return;
  const product = allProducts.find((p) => p.id === btn.dataset.addId);
  if (product) {
    addToCart(product);
    updateCartBadge();
  }
});

init();
