# clothing-brand

Static site + one Vercel serverless function for Stripe Checkout.

## Deploy (Vercel)
- Project root: `clothing-brand/`
- Env var: `STRIPE_SECRET_KEY` (use the `sk_test_...` key first, then the live key)
- Product names/prices live in `assets/catalog.js` (the checkout function reads prices from there, never from the browser).
- Vercel project: `clothing-brand` (team "Maurice Sanders' projects")

## Forms → Supabase
Supabase project `salesMastery`; tables `cb_affiliate_applications`, `cb_contest_entries`,
`cb_contact_messages`; private bucket `cb-contest-photos`. The site uses the publishable key and
RLS allows insert only (no public reads). View submissions in the Supabase dashboard.
