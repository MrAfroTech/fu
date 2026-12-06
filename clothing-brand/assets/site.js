// Shared header/footer + cart (localStorage). No backend yet.
const BRAND = 'BRAND'; // placeholder until JP confirms the name

// PLACEHOLDER catalog: names, prices and photos to be supplied by JP.
const PRODUCTS = [
  { id: 'p1', name: 'Product 1', price: 40 },
  { id: 'p2', name: 'Product 2', price: 40 },
  { id: 'p3', name: 'Product 3', price: 40 },
  { id: 'p4', name: 'Product 4', price: 40 },
  { id: 'p5', name: 'Product 5', price: 40 },
  { id: 'p6', name: 'Product 6', price: 40 },
  { id: 'p7', name: 'Product 7', price: 40 },
  { id: 'p8', name: 'Product 8', price: 40 },
];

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
  document.getElementById('checkout').disabled = true; // payment not connected yet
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
  renderCart();
}

document.addEventListener('DOMContentLoaded', () => {
  renderChrome();
  const featured = document.getElementById('featured');
  if (featured) renderProducts(featured, 4);
  const all = document.getElementById('all-products');
  if (all) renderProducts(all);
  if (document.getElementById('cart-items')) wireCart();
  document.querySelectorAll('form[data-demo]').forEach((f) =>
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      f.querySelector('.form-note').textContent = 'Form not connected yet — submissions are not sent anywhere.';
    })
  );
});
