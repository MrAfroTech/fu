# clothing-brand

Static site + one Vercel serverless function for Stripe Checkout.

## Deploy (Vercel)
- Project root: `clothing-brand/`
- Env var: `STRIPE_SECRET_KEY` (use the `sk_test_...` key first, then the live key)
- Product names/prices live in `assets/catalog.js` (the checkout function reads prices from there, never from the browser).
