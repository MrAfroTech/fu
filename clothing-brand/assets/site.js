// Shared header/footer + cart (localStorage). Checkout posts to /api/checkout (Stripe).
const BRAND = 'Faith Unlocked';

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
    `<span>F U to the doubters.</span>` +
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
  document.querySelectorAll('form[data-form]').forEach(wireForm);
});

// ── Forms → Supabase (salesMastery project, cb_* tables). Insert-only via RLS. ──
const SB_URL = 'https://smqwemfobrqxnpcooigd.supabase.co';
const SB_KEY = 'sb_publishable_Bpra65MPbY8NlpuBMKi8xg_yKla-qyw'; // publishable (public) key
const SB_HEADERS = { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' };

async function sbInsert(table, row) {
  const res = await fetch(`${SB_URL}/rest/v1/${table}`, { method: 'POST', headers: SB_HEADERS, body: JSON.stringify(row) });
  if (!res.ok) throw new Error(await res.text());
}

async function sbUpload(file) {
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}.${ext}`;
  const res = await fetch(`${SB_URL}/storage/v1/object/cb-contest-photos/${path}`, {
    method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': file.type || 'application/octet-stream' }, body: file,
  });
  if (!res.ok) throw new Error(await res.text());
  return path;
}

const FORM_HANDLERS = {
  affiliate: (f) => sbInsert('cb_affiliate_applications', {
    name: f.elements.name.value.trim(), email: f.elements.email.value.trim(),
    social_handle: f.elements.social_handle.value.trim() || null, agreed_to_terms: f.elements.agreed.checked,
  }),
  contest: async (f) => {
    const file = f.elements.photo.files[0];
    if (file.size > 10 * 1024 * 1024) throw new Error('too-large');
    const photo_path = await sbUpload(file);
    await sbInsert('cb_contest_entries', {
      name: f.elements.name.value.trim(), email: f.elements.email.value.trim(), photo_path, agreed_to_rules: f.elements.agreed.checked,
    });
  },
  contact: (f) => sbInsert('cb_contact_messages', {
    name: f.elements.name.value.trim(), email: f.elements.email.value.trim(), message: f.elements.message.value.trim(),
  }),
};

const FORM_THANKS = {
  affiliate: 'Thanks! Your application was received. We\'ll be in touch by email.',
  contest: 'Thanks! Your photo was submitted for this month\'s contest.',
  contact: 'Thanks! Your message was sent.',
};

function wireForm(f) {
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const note = f.querySelector('.form-note');
    const btn = f.querySelector('button[type=submit]');
    btn.disabled = true; note.textContent = 'Sending…';
    try {
      await FORM_HANDLERS[f.dataset.form](f);
      f.reset();
      note.textContent = FORM_THANKS[f.dataset.form];
    } catch (err) {
      note.textContent = err.message === 'too-large'
        ? 'That photo is over 10 MB. Please choose a smaller one.'
        : 'Something went wrong. Please try again.';
    } finally {
      btn.disabled = false;
    }
  });
}
