<p align="center"><img src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1400&auto=format&fit=crop" width="100%" alt="launchdesk hero" /></p>

<p align="center"><a href="https://launchdesk-azure.vercel.app"><img src="https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel" alt="Live demo" /></a> <img src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs" alt="Next.js" /> <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></p>

# LaunchDesk — Subscription SaaS for digital product sellers

**Live demo:** https://launchdesk-azure.vercel.app  
**Demo login:** `demo@launchdesk.app` / `demo1234` (prefilled on the login page; demo data only)

Sell templates, courses, icon packs and small software on subscription.
Products and pricing plans, subscribers and renewals, team roles, revenue
analytics and billing — printed monthly from one small desk in Porto.

**Design:** risograph print-shop zine — fluorescent pink paper, federal-blue
ink, riso pink/green spot inks overprinting with multiply, halftone dots,
poster type (Dela Gothic One) with misregistration ghosts, typewriter labels
(Courier Prime), hard offset shadows, ticket-stub pricing, receipt-tape
order feed. Landing, login and the app share the one print identity.

**Stack:** Next.js 15 (App Router) · TypeScript · React 19 · Node.js API
routes · PostgreSQL-ready schema · hand-written CSS design system (no UI kit,
no chart library — the revenue chart is inline SVG).

## Run it locally (free, no keys)

```bash
npm install
npm run dev
# open http://localhost:3000
```

Demo sign-in (also shown on the login page):

- Email: `demo@launchdesk.app`
- Password: `demo1234`

Production build check:

```bash
npm run build
npm run start
```

## What's inside

| Route | What it does |
|---|---|
| `/` | Landing — live order feed, product shelf, a month in the life, pricing comparison, FAQ |
| `/login` | Demo sign-in (seeded account) |
| `/app` | Dashboard — MRR $341.92, interactive chart (hover + 3/6/12M), failed-payment retry with progress, cohort retention, CSV exports, ⌘K search, notifications |
| `/app/products` | Shelf + storefront preview (edits reflect live), plan CRUD, validated demo checkout (card/expiry/discount/tax), discount-code manager |
| `/app/subscribers` | Search/filter/sort, detail drawer with payment timeline, refund/pause/email, retry progress, undo toasts, filtered CSV export |
| `/app/team` | Team search/sort, Owner / Admin / Member roles; invite, change role, remove (with undo) |
| `/app/settings` | Store name/tagline/currency/tax (persist + reflect everywhere, receipt preview), email toggles, plan tiers + validated demo checkout |
| `/api/health` | Liveness + data mode |
| `/api/metrics` | MRR / ARR / churn aggregates + revenue series |
| `/api/products` | GET products with plans; POST validates a new plan |
| `/api/subscribers` | GET with `?status=` and `?q=` filters |

## Demo mode vs production mode — read this

**Demo mode (default, what you get with zero setup):**
seeded store data ("Duarte Presets & co." — Inês Duarte selling Lightroom
presets, a Notion template and lo-fi loops from Porto; 25 subscribers,
$341.92 MRR, December 2026) lives in the browser.
Every change — checkouts, refunds, discount codes, settings, team invites —
is saved to `localStorage` and survives reloads. "Reset demo data" restores
the seed. The API routes compute from the same seeded dataset. No account,
card, API key or database is needed, which is what makes the free live demo
work anywhere.

**Production mode (when you connect a real database):**
create a free PostgreSQL database (below), run `db/schema.sql` then
`db/seed.sql`, and set `DATABASE_URL`. The schema covers workspaces, users,
team members with roles (one Owner per workspace enforced), sessions,
products, plans, subscribers and an activity log, with `stripe_price_id` /
`stripe_customer_id` / `stripe_subscription_id` columns ready for payments.
Auth is structured for email + password with JWT cookies, and checkout for a
Stripe Checkout session created from a Node API route + webhook confirmation.
Those two integrations are intentionally **not** wired with live keys in this
demo build — the UI simulates both flows locally so nothing paid is required
to evaluate the product.

## Deploy free

### Option A — Vercel (recommended)

1. Push this folder to a GitHub repository.
2. Go to vercel.com → **Add New → Project** → import the repository.
3. Framework preset: **Next.js** (auto-detected). Root directory: this folder
   if it is inside a larger repo.
4. No environment variables are needed for the demo. Click **Deploy**.
5. Optional production database: create a free Postgres at
   [neon.tech](https://neon.tech) or [supabase.com](https://supabase.com),
   run `db/schema.sql` + `db/seed.sql` in their SQL editor, then add
   `DATABASE_URL` in Vercel → Project → Settings → Environment Variables and
   redeploy.

### Option B — Netlify

1. Push this folder to GitHub.
2. Go to app.netlify.com → **Add new site → Import an existing project**.
3. Build command: `npm run build` · Publish directory: `.next`
   (Netlify's Next.js runtime handles the rest automatically).
4. No environment variables needed for the demo. Deploy.
5. Optional: add `DATABASE_URL` (Neon/Supabase free tier) under
   Site settings → Environment variables, same as above.

Both hosts' free tiers are enough for this app; the demo has no paid
dependencies at all.

## Design notes

Risograph print-shop zine: fluorescent pink paper, federal-blue ink, riso
pink/green spot inks overprinting with multiply, halftone dots, Dela Gothic
One poster type with misregistration ghosts, Courier Prime typewriter labels
and hard offset shadows — one print identity across landing, login and app.
Mobile-first: the sidebar becomes a top bar with a scrollable nav, stat cards
go two-up, and every list row stacks instead of hiding columns. No gradients,
no glassmorphism, no stock dashboard template.

## Attribution

LaunchDesk is an original build by Muhammad Ammar Amjad, created as a
portfolio project. Its product shape (landing → pricing → auth → team
dashboard with roles → subscription billing) was inspired by studying
**[nextjs/saas-starter](https://github.com/nextjs/saas-starter)** — the
official Next.js team's MIT-licensed SaaS starter (Next.js, Postgres, Drizzle,
Stripe, shadcn/ui). No code was copied from that repository; patterns were
re-implemented from scratch, the UI was redesigned, and product modules
(products/plans, subscribers, churn analytics, dunning states) were added.
Thanks to the Next.js team for the reference. Other projects reviewed during
research are listed in `../SHORTLIST.md`.

## License

Portfolio/demo code. The seeded names, emails (`*.example`) and figures are
fictional.

## Architecture

- Next.js 15 (App Router) + TypeScript + React 19, hand-written CSS design system (no UI kit).
- Seeded demo state in the browser (`localStorage`) so the live demo runs with zero keys and zero cost; numbers on screen are computed from that data.
- Node.js API routes under the app's `api/` folder mirror the domain for health/stats/data checks.
- `db/schema.sql` (+ seed where present) is the PostgreSQL schema for a production deployment on a free tier such as Neon or Supabase.
