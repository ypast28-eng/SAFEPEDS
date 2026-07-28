# Stripe setup — SafePeds Premium

SafePeds Premium is **A$7.99 AUD per week**, billed as a recurring Stripe subscription.
The app reads the price and billing interval from your Stripe **Price ID** — do not hardcode amounts in code.

## 1. Stripe Dashboard (Test mode)

1. Open [Stripe Dashboard](https://dashboard.stripe.com).
2. Enable **Test mode** (toggle in the top bar).

## 2. Create the product

1. Go to **Product catalog → Add product**.
2. **Name:** `SafePeds Premium`
3. **Pricing model:** Standard pricing
4. **Price:** `7.99` **AUD**
5. **Billing period:** **Weekly**
6. Save and copy the **Price ID** (starts with `price_`).

Set in your environment:

```bash
STRIPE_PREMIUM_PRICE_ID=price_xxxxxxxxxxxxxxxx
```

> Changing a price that is already in use usually requires creating a **new** Price in Stripe rather than editing the existing one.

## 3. API keys

1. **Developers → API keys**
2. Copy the **Secret key** (`sk_test_...` in test mode):

```bash
STRIPE_SECRET_KEY=sk_test_...
```

Never commit secret keys or expose them in browser code.

## 4. Customer Portal

1. **Settings → Billing → Customer portal**
2. Enable:
   - Subscription cancellation
   - Payment method updates
   - Invoice history
3. Save configuration.

Users open the portal from **Settings → Manage Billing** (`POST /api/stripe/create-portal-session`).

## 5. Webhook endpoint

### Production / Preview (Vercel)

1. **Developers → Webhooks → Add endpoint**
2. **URL:** `https://YOUR_DOMAIN/api/stripe/webhook`
3. Subscribe to events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
4. Copy the **Signing secret** (`whsec_...`):

```bash
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Local development (Stripe CLI)

```bash
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

The CLI prints a webhook signing secret — use it as `STRIPE_WEBHOOK_SECRET` in `.env.local`.

## 6. Supabase

1. Run the migration `supabase/migrations/20250715000000_stripe_subscriptions.sql` in the SQL Editor (or via CLI).
2. Copy **Project Settings → API → service_role** key:

```bash
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

This key is **server-only** (webhooks and subscription sync). Never expose it to the browser.

## 7. Supabase Auth redirect URLs

Ensure these remain configured (unchanged by Stripe):

- Site URL: your app origin (e.g. `https://safepeds.vercel.app`)
- `/auth/callback` for email verification

## 8. Test checklist

| Scenario | Expected |
|----------|----------|
| Successful subscription | Webhook sets `status=active`, Premium unlocks |
| Failed payment | `invoice.payment_failed` syncs status; no Premium if not active/trialing |
| Cancellation scheduled | `cancel_at_period_end=true`; Premium until period end |
| Period ends / canceled | `status=canceled`; Premium locks |
| Duplicate webhook | Second delivery ignored (idempotency table) |
| Invalid webhook signature | HTTP 400 |
| Duplicate checkout | HTTP 409 `ALREADY_SUBSCRIBED` |

Use Stripe test card `4242 4242 4242 4242` with any future expiry and CVC.

## 9. Test vs Live

| | Test | Live |
|---|------|------|
| Secret key | `sk_test_...` | `sk_live_...` |
| Webhook secret | Test endpoint / CLI | Live endpoint |
| Price ID | Test mode price | **Separate** live price |

Live mode requires a **new** live product and Price ID. Update Vercel production env vars and redeploy.

Checkout redirects:

- Success → `/dashboard?success=true`
- Cancel → `/pricing?canceled=true`

## 10. Vercel environment variables

Add to **Development**, **Preview**, and **Production** as appropriate:

```bash
NEXT_PUBLIC_APP_URL=https://YOUR_DOMAIN
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_or_live_...
STRIPE_SECRET_KEY=sk_test_or_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PREMIUM_PRICE_ID=price_1TyIMz01cDeMol2Tru6JKZTZ
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

**Redeploy** after changing environment variables.

> Never commit secret keys. The Price ID above is the SafePeds Premium **test** price — create a separate live Price for production.

## Premium access rules

Premium is granted only when subscription `status` is:

- `active`
- `trialing`

All other statuses (`incomplete`, `incomplete_expired`, `past_due`, `unpaid`, `paused`, `canceled`) do **not** grant Premium access.

The **success page does not grant access** — the Stripe webhook is the source of truth.
