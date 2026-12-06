// Vercel serverless function: creates a Stripe Checkout Session.
// Requires env var STRIPE_SECRET_KEY (set in Vercel project settings, never in code).
const Stripe = require('stripe');
const PRODUCTS = require('../assets/catalog.js');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!process.env.STRIPE_SECRET_KEY) return res.status(500).json({ error: 'Stripe is not configured' });

  const items = (req.body && req.body.items) || {};
  const line_items = Object.entries(items)
    .map(([id, qty]) => {
      const p = PRODUCTS.find((x) => x.id === id);
      const quantity = Math.floor(Number(qty));
      if (!p || !(quantity > 0) || quantity > 99) return null;
      return {
        quantity,
        price_data: {
          currency: 'usd',
          unit_amount: Math.round(p.price * 100), // price from server catalog only
          product_data: { name: p.name },
        },
      };
    })
    .filter(Boolean);

  if (!line_items.length) return res.status(400).json({ error: 'Cart is empty' });

  const origin = `https://${req.headers.host}`;
  try {
    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items,
      shipping_address_collection: { allowed_countries: ['US'] },
      success_url: `${origin}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart.html`,
    });
    res.status(200).json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not start checkout' });
  }
};
