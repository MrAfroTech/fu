// Shared header/footer + cart (localStorage). Checkout posts to /api/checkout (Stripe).
const BRAND = 'BRAND'; // placeholder until JP confirms the name

const NAV = [
  ['index.html', 'Home'],
  ['products.html', 'Products'],
  ['collabs.html', 'Collabs'],
  ['contact.html', 'Contact'],
  ['cart.html', 'Cart'],
];

const money = (n) => '$' + n.toFixed(2);
const CART_KEY = 'brand-cart';
const getCart = () => JSON.parse(localStorage.getItem(CART_KEY) || '{}');
const setCart = (c) => { localStorage.setItem(CART_KEY, JSON.stringify(c)); updateCount(); };
const cartQty = () => Object.values(getCart()).reduce((a, b) => a + b, 0);

function addToCart(id) {
  const c = getCart();
  c[id] = (c[id] || 0) + 1;
  setCart(c);
}

function updateCount() {
  const el = document.querySelector('.cart-count');
  if (el) el.textContent = cartQty();
}

function renderChrome() {
  const here = location.pathname.split('/').pop() || 'index.html';
  const logo = `<a class="logo" href="index.html"><span class="logo-slot">LOGO</span>${BRAND}</a>`;
  const links = NAV.map(([href, label]) =>
    `<a href="${href}" class="${href === here ? 'active' : ''}">${label}${href === 'cart.html' ? '<span class="cart-count">0</span>' : ''}</a>`
  ).join('');
  document.querySelector('[data-header]').outerHTML =
    `<header class="site-header"><div class="wrap">${logo}<nav class="nav">${links}</nav></div></header>`;
  document.querySelector('[data-footer]').outerHTML =
    `<footer class="site-footer"><div class="wrap"><span class="logo">${BRAND}</span>` +
    `<span>&copy; ${new Date().getFullYear()} ${BRAND}</span></div></footer>`;
  updateCount();
}

function productTile(p) {
  return `<div class="card product">
    <div class="thumb">Photo</div>
    <h3>${p.name}</h3>
    <div class="price">${money(p.price)}</div>
    <button class="btn" data-add="${p.id}">Add to cart</button>
  </div>`;
}

function renderProducts(el, limit) {
  el.innerHTML = PRODUCTS.slice(0, limit || PRODUCTS.length).map(productTile).join('');
  el.addEventListener('click', (e) => {
    const id = e.target.dataset.add;
    if (!id) return;
    addToCart(id);
    e.target.textContent = 'Added ✓';
    setTimeout(() => (e.target.textContent = 'Add to cart'), 1200);
  });
}

function renderCart() {
  const list = document.getElementById('cart-items');
  const c = getCart();
  const ids = Object.keys(c).filter((id) => c[id] > 0);
  let subtotal = 0;
  if (!ids.length) {
    list.innerHTML = '<p class="empty">Your cart is empty. <a href="products.html"><u>Shop products</u></a></p>';
  } else {
    list.innerHTML = ids.map((id) => {
      const p = PRODUCTS.find((x) => x.id === id);
      if (!p) return '';
      subtotal += p.price * c[id];
      return `<div class="cart-row">
        <div class="mini"></div>
        <div><strong>${p.name}</strong><br><button class="remove" data-remove="${id}">Remove</button></div>
        <div class="qty"><button data-dec="${id}" aria-label="Decrease">−</button><span>${c[id]}</span><button data-inc="${id}" aria-label="Increase">+</button></div>
        <div><strong>${money(p.price * c[id])}</strong></div>
      </div>`;
    }).join('');
  }
  document.getElementById('subtotal').textContent = money(subtotal);
  document.getElementById('total').textContent = money(subtotal);
  document.getElementById('checkout').disabled = !ids.length;
}

async function checkout(btn) {
  const note = document.getElementById('checkout-note');
  btn.disabled = true; note.textContent = 'Redirecting to secure checkout…';
  try {
    const res = await fetch('/api/checkout', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: getCart() }),
    });
    const data = await res.json();
    if (!res.ok || !data.url) throw new Error(data.error || 'Checkout unavailable');
    location.href = data.url;
  } catch (err) {
    note.textContent = 'Checkout is unavailable right now. Please try again later.';
    btn.disabled = false;
  }
}

function wireCart() {
  document.getElementById('cart-items').addEventListener('click', (e) => {
    const c = getCart();
    const { inc, dec, remove } = e.target.dataset;
    if (inc) c[inc]++;
    if (dec) c[dec] = Math.max(0, c[dec] - 1);
    if (remove) delete c[remove];
    setCart(c);
    renderCart();
  });
  document.getElementById('checkout').addEventListener('click', (e) => checkout(e.target));
  renderCart();
}

document.addEventListener('DOMContentLoaded', () => {
  renderChrome();
  const featured = document.getElementById('featured');
  if (featured) renderProducts(featured, 4);
  const all = document.getElementById('all-products');
  if (all) renderProducts(all);
  if (document.getElementById('cart-items')) wireCart();
  if (document.body.dataset.page === 'success') setCart({});
  document.querySelectorAll('form[data-demo]').forEach((f) =>
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      f.querySelector('.form-note').textContent = 'Form not connected yet — submissions are not sent anywhere.';
    })
  );
});
