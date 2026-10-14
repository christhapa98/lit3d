# Lit3D

A single-vendor, made-to-order 3D printing storefront built with Next.js 16, React 19, Tailwind v4, next-intl, Clerk, and Supabase.

## Data ownership

- MakerWorld is the live product source: homepage listings, search results, model details, images, creator attribution, licenses, and print profiles.
- There is **no product catalog table, seeded catalog, or offline model fixture in the storefront**.
- Supabase stores business settings and orders. An order contains an immutable snapshot of its purchased model, print profile, pricing, customer details, and business information.
- The cart is persisted in browser local storage, with SKU/color configurations kept distinct. Source calls use Axios through the shared API client, with HTTP/2, cancellation and bounded responses. Calls are deduplicated and discovery/image previews use bounded in-memory caches; Axios does not use Next.js fetch caching. No source catalog is stored in the database.

## Local setup

```sh
npm install
cp .env.example .env.local
npm run dev
```

Fill in `.env.local` locally; never commit secrets:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`: your Clerk application.
- `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SECRET_KEY`: your Supabase project URL and server-only secret/service-role key. The secret key is never passed to browser code.
- `CLERK_ADMIN_USER_IDS`: comma-separated Clerk user IDs allowed to manage `/en/dashboard`.
- `NEXT_PUBLIC_APP_URL`: your deployment origin.
- Leave `NEXT_PUBLIC_API_URL` empty for same-origin application APIs.

Run `src/core/commerce/migrations/001-orders.sql` in Supabase's SQL editor. It creates `business_settings`, `orders`, an invoice-number sequence, and row-level access rules. It creates no products table. Enable the native Clerk third-party provider in Supabase if using Clerk tokens for direct customer order reads; the current Next.js API verifies Clerk identity and scopes database access on the server.

Official setup references:

- [Clerk Next.js quickstart](https://clerk.com/docs/getting-started/quickstart)
- [Supabase Clerk integration](https://supabase.com/docs/guides/auth/third-party/clerk)

Sign in as an authorized administrator and open `/en/dashboard` to configure your actual business identity, NPR pricing rates, pickup address, production lead days, and commercial model approvals. No example rates are silently applied. Product ordering stays disabled until sales configuration is complete. Commercial approvals store model IDs only, not product data. Each approved ID must be covered by your actual commercial printing rights.

## MakerWorld integration status

Public page data and script bundles were inspected on October 11, 2026:

- Homepage JSON: `/_next/data/{buildId}/en.json`; `pageProps.v2Props.foryouData.hits[].design`.
- Search JSON: `/_next/data/{buildId}/en/search/models.json?keyword=...&orderBy=...`; `pageProps.designs`, `total`.
- Next data build ID uses `MAKERWORLD_BUILD_ID` or the supplied bootstrap ID, and discovers the current ID from page HTML on HTTP 404. Source HTML remains a fallback.
- Details: `/api/v1/design-service/design/{id}` returns a full design object when accessible, with a fallback to `/en/models/{id}` page data.
- Profiles: `instances[]`, with `prediction` in seconds, `weight` in grams, materials and printer/plate metadata.

**MakerWorld website listing endpoints remain blocked in this environment.** Public contest discovery supplies a bounded live catalog fallback; detail access works through the Bambu API. Model details now work through Axios HTTP/2 and were verified in the production app, including source images and print profiles. Homepage/search HTML and the supplied Next data JSON URLs return HTTP 403 from curl and Node HTTP/2, even with standard Next navigation headers. Axios 1.20.0 was also tested using both HTTP/1 and HTTP/2: homepage/search remain 403 and direct detail returns 200. The in-app browser JSON tab was separately verified working. The successful browser request includes Cloudflare session cookies; those are not copied into the app. These are internal endpoints; no public supported API was verified. If both listing sources fail, the catalog displays a source-error state rather than inventing products.

`MAKERWORLD_ORIGIN` optionally points to an **authorized gateway you operate**, serving original source HTML/JSON at the same fixed `/_next/data/...`, `/en/...` and `/api/v1/design-service/design/...` paths. It is a server deployment setting, never user-controlled. This repository does not supply such a gateway, automate challenges, forward browsing sessions, or promise anti-bot bypass. Validate source access and permission before enabling production use.

Discovery uses paginated/infinite loading and bounded caching. The fallback searches the available contest-derived catalog; it is not an exhaustive search of all MakerWorld designs. Images use approved MakerWorld CDN hosts; display/reuse permissions still depend on the source and creator's terms.

## Orders and invoices

- Currency: NPR, with totals represented as integer minor units.
- Fulfillment: studio-configured pickup or delivery to supported cities, with studio confirmation before production.
- Payment: unpaid invoice; no online payment is collected.
- Pricing: material × grams + machine × hours + setup per unit, with markup and a minimum charge per unit.
- Checkout re-fetches the model/profile, checks commercial approval and settings, calculates the price server-side, and rejects a changed price for customer review.
- Quantity: 1–20 per configuration; at most 20 configurations per order.
- A user-scoped unique request ID prevents duplicate orders on retries. The attempt survives a tab reload with only a hash and request ID in session storage; server request fingerprints reject reusing an ID for changed contents. The client rotates the ID when checkout contents change; server-side policy hashes reject changed terms before placement.
- Order status and payment status are separate. Administrators update them through server-verified routes.
- Invoice numbers are generated uniquely by Postgres. The invoice view prints cleanly; use the browser's Save as PDF option. Automatic server-generated PDF files and email delivery are not implemented.
- Optional studio-configured tax is calculated in integer minor units and snapshotted on invoices. The business must supply its applicable tax rate/label. Cash-on-delivery orders collect a delivery address and support nationwide Nepal delivery or selected cities, with a studio-configured flat fee. Courier booking remains manual.

The server API uses the Supabase secret with explicit Clerk ownership checks. Browser roles have no order insert/update access; customers cannot choose totals, invoice numbers, payment status, or another customer ID.

## Routes

All customer routes preserve `en`, `es`, `fr`, `de`, or `ja` locale prefixes:

- `/`: storefront
- `/shop`: live MakerWorld search
- `/models/[id]`: live model detail and configuration
- `/cart`, `/checkout`: local purchase flow
- `/login`, `/register`: Clerk sign-in and sign-up
- `/orders`, `/orders/[id]`: customer order history and invoice
- `/dashboard`: studio settings and production orders, for approved administrators only

Legacy starter authentication/project APIs are retired with HTTP 410 responses. The unused starter modules remain as reference code; active commerce routes do not use their mock data or authentication.

## Validation

```sh
npm run lint
npm test
npm run build
```

Tests cover source mapping and failures, unsafe image URLs, pricing and quantity validation, cart interactions, profile selection, commercial approvals, server-owned prices, identity scoping, idempotent retries, and price-change rejection. Live Clerk sign-in, Supabase writes/RLS, source reliability, and invoice numbering require real external configuration and must be verified before launch.

## Commerce launch setup

The store now separates live model discovery from `/products`, a studio-curated list of sellable SKUs. Configure products under Dashboard → Sales & fulfillment setup: model/profile IDs, tested material, local colors, dimensions, included parts, fixed NPR price in minor units, lead days, and commercial permission reference/expiry. An active product must have a valid approved source profile before sales can be enabled. No source catalog is copied into the database; business settings store offer metadata and source references.

Patan is the initial pickup city. The exact address/hours, support number, payment instructions and cancellation/return/privacy policies must be supplied by the business. Sales default to disabled. Manual payment supports cash on delivery, pay-at-pickup or bank transfer; neither collects an online payment or initiates a bank transaction. Paid/refunded status changes require a real transaction reference. Completed orders require payment to be recorded.

Apply `src/core/commerce/migrations/002-fulfillment.sql` and `003-reviews.sql` after migration 001. Migration 002 adds production assignments, pickup/payment/policy snapshots, order history, cancellation requests, revision guards and an atomic notification outbox. Direct customer database reads exclude internal production/payment notes. Migration 003 adds verified product reviews: only the owner of a paid, completed order may review a purchased SKU.

Notifications are queued transactionally when an order is created or customer-facing state changes. Set server-only `ORDER_NOTIFICATION_WEBHOOK_URL` and `ORDER_NOTIFICATION_WEBHOOK_SECRET` to an HTTPS delivery adapter you operate. It receives an authenticated JSON event with event ID, invoice number, recipient email, status/payment state and ready date. It must deduplicate the `Idempotency-Key` header and deliver the email/SMS before returning success. The administrator can dispatch pending events in the dashboard. A protected scheduler endpoint is implemented; its external schedule, a concrete email/SMS provider, online payment gateway, delivery courier booking, tax-specific accounting and continuous monitoring are not configured. No messages or transactions are sent while these integrations are absent.

Dashboard integration checks verify migration access, source detail access and deployment-origin configuration. They do not establish Clerk end-to-end sign-in, production RLS correctness, delivery success or payment settlement. Rehearse those against your real configured services before enabling sales. Bounded request bodies protect commerce endpoints. Production uses an atomic Supabase quota shared across replicas (migration 005); development uses process quotas. Client IP headers are ignored unless explicitly configured as trusted. Configure your ingress to overwrite the selected header, and add edge limits for application-wide traffic.

Before launch, verify: customer sign-in → configured SKU/color → reviewed total/policies → one stored order on retry → notification delivery → recorded real payment → printing/quality check → pickup → completed order → verified review. Test declined/failed notifications, expired permissions, source outages, changed prices, unavailable colors, cancellation requests and concurrent admin updates. Keep sales disabled until this rehearsal passes.

## Cash-on-delivery launch checklist

Implemented: address collection, supported-city selection and server validation, server-owned flat delivery fee, immutable address/fee snapshots, customer invoice display, admin delivery address and dispatch tracking. Apply `004-delivery.sql` and `005-launch-operations.sql` after migrations 001–003 before dispatching orders.

In Dashboard → Sales & fulfillment setup, select **Cash on delivery**, choose **All Nepal** (or enter selected delivery cities), an explicit delivery fee in NPR minor units (100 = NPR 1; 0 = free), delivery instructions, a support phone and the real policy text. Fees are added once per order after product tax; the fee is not included in the configured product tax calculation. Confirm this matches the business's accounting requirements before launch. Existing pickup orders retain their original terms.

Delivery workflow: received → confirmed → queued → printing → quality check → ready → dispatched → completed. The dashboard shows the delivery address and phone. Arrange dispatch manually with your chosen courier. Record collected cash with a receipt/reference before completion; dispatch does not mark an order paid. Online payments, including eSewa and Khalti, are deferred.

### Notification scheduling

A scheduler can call `POST /api/studio/notifications/dispatch` (GET is also supported) with `Authorization: Bearer <ORDER_NOTIFICATION_CRON_SECRET>`. Use a separate random secret of at least 32 characters, configured only on the server and scheduler. The existing webhook URL/secret still configure the delivery adapter. Each call handles at most five events with idempotency keys, atomic claims, stale-lock recovery and a maximum of five attempts. Admin manual dispatch remains available. No external schedule or delivery account is provisioned by this code.

### Still required in the real environment

- [ ] Configure Clerk login, Supabase credentials, administrator IDs and the production HTTPS origin.
- [ ] Apply migrations 001–005 and verify customer ownership/RLS with separate accounts.
- [ ] Enter actual business details, licensed SKUs, tested print profiles, colors, prices, tax, service cities, fees and policies.
- [ ] Rehearse real registration/login, cart persistence, checkout, duplicate-submit recovery and invoice access.
- [ ] Verify source listings/search and details on the deployment; fallback discovery is not exhaustive MakerWorld search.
- [ ] Rehearse source outage, changed price/fee/policies, unsupported city, unavailable color, expired license and cancellation.
- [ ] Rehearse admin assignments, quality checks, dispatch, collected cash, completion, refund and verified review.
- [ ] Connect an email/SMS adapter and a scheduler; verify actual delivery, retries and idempotency.
- [ ] Choose and rehearse manual courier dispatch, failed deliveries and cash reconciliation.
- [ ] Configure hosting ingress rate limits, monitoring and database backups.
- [ ] Run lint, tests and a production build; perform mobile and locale checks on the deployed site.
- [ ] Enable sales only after the real purchase and delivery rehearsal passes.

Automatic server PDF generation is not included; invoices support browser Print / Save as PDF. This checklist records deployment work, not completed live verification.

## Current business draft and remaining launch work

The new-admin form now prefills **Lit3D**, **Patan**, **cash on delivery**, and **All Nepal**. `Contact pending` and `contact@lit3d.example` are visibly non-operational placeholders. The draft can be saved, but sales cannot be enabled with a placeholder contact/email. No delivery fee, licensed inventory, real customer contact, business policies or prices have been fabricated. An administrator must enter those actual values. The database draft has not been saved remotely because service credentials are absent.

Implemented and locally checked:

- [x] Customer login integration and server-gated checkout; admin-only management controls and APIs.
- [x] Live model discovery/detail integration with bounded fallback and explicit failure states.
- [x] Persistent cart, SKU/color selection, server-owned pricing, quantity and capacity checks.
- [x] Nationwide delivery address fields, district/city capture, Nepal-only validation and immutable fee/address/policy snapshots.
- [x] Reload-safe checkout retries and server rejection of changed request contents.
- [x] Paginated customer history and admin search/pagination across all orders.
- [x] Production assignments, quality checks, dispatch, cash receipts, cancellation and refund recording (including refunds after completed delivery).
- [x] Verified reviews, printable invoices and browser Save as PDF.
- [x] Notification outbox, authenticated dispatch, failed-event requeue and idempotency keys. Email/SMS provider connection is deferred by the business.
- [x] Shared production quota migration, monitoring endpoints, read-only launch verification and backup/migration commands.
- [x] Local lint, automated tests and production build. These checks do not verify live account integration or actual fulfillment.

Still pending externally:

- [ ] Actual Clerk and Supabase account credentials, administrator identity, and an HTTPS deployment host/origin.
- [ ] Apply migrations 001–005 against the real database and rehearse account ownership/RLS.
- [ ] Replace placeholder contact/email; supply exact business details, delivery fee, licensed products, prices and actual policies.
- [ ] Run the full customer/admin purchase, production, cash delivery, cancellation/refund and review rehearsal with real accounts.
- [ ] Validate deployed source reliability; contest fallback is not exhaustive MakerWorld search.
- [ ] Arrange nationwide courier handoff, delivery failures and cash reconciliation.
- [ ] Configure an external scheduler/uptime monitor, edge limits and recurring backups, then verify a backup restore in staging.
- [ ] Connect email/SMS later, as requested; eSewa/Khalti remain deferred. Online payments and automatic courier booking are not implemented.
- [ ] Enable sales after the production rehearsal passes.

### Operations commands

`npm run launch:check -- --url https://YOUR-DEPLOYMENT` performs read-only liveness, authenticated readiness and live catalog checks. It reports missing account settings by key name without printing secrets. `GET /api/health` is public liveness only. `POST /api/health` requires the scheduler bearer secret and returns readiness booleans with 200 or 503; it reveals no customer data. It does not prove Clerk login, source access or notification delivery. Use the admin diagnostics for source and migration checks.

A random scheduler credential has been generated locally in the ignored `.env.local`. Configure its deployment counterpart and scheduler privately. Schedule `POST /api/studio/maintenance` daily with that bearer credential to remove expired shared quota buckets. The notification dispatch endpoint still requires a real delivery adapter; it remains inactive while email/SMS is deferred.

Set `SUPABASE_DATABASE_URL` privately for PostgreSQL CLI operations. `npm run migrate` uses installed `psql` to apply all migrations in order in a single transaction, stopping and rolling back on errors. `npm run backup -- /ABSOLUTE/PATH/OUTSIDE/REPO/backup.dump` uses installed `pg_dump` to create a private public-schema backup, refusing to overwrite an existing file. Backups include sensitive customer information; store them in your protected backup location. Actual migration, backup and restore execution are pending credentials. Reapply grants/migrations when restoring into staging and verify order history, invoices, policies, RLS and notification state before relying on the backup.

### Latest local verification

The production build was rehearsed locally: public liveness returned 200, live catalog discovery returned models through the available source/fallback, and model 13849 rendered real images and print profiles. At a 390px mobile viewport, the model page had no horizontal overflow; mobile navigation and Japanese locale switching worked. Anonymous checkout showed the sign-in gate, and login showed the explicit missing-Clerk setup state. The launch checker correctly exited with pending authentication/database/quota/sales readiness because account keys are missing. The migration command refused to connect without database credentials. These are local smoke results, not a completed production purchase or deployment rehearsal.

### Default model ordering

Source models can be added to cart through valid print profiles without a per-model approval list or studio SKU. Profile orders use the configured printing rates; curated SKU products retain their fixed prices and validation. Checkout still requires enabled sales, usable production data, server-verified positive pricing, delivery details and accepted policies. Adding an item to cart does not enable store sales.

### Customer flow and variable delivery

Customer account management is available at `/[locale]/account`. Signed-in customers can reuse contact details and delivery addresses from their own previous orders; no new customer information is stored in browser storage. Cart rows show verified quote amounts and profile-change links. Checkout recalculates location/weight delivery fees after a city is selected, and the server independently recalculates them before order insertion.

Configure rate bands in Admin → Store setup → Delivery & payment. Each band has a city (or `*` fallback), maximum weight in grams and fee in paisa. Weight is source-profile grams × quantity plus the configured per-order packaging allowance. Exact-city bands take priority; unsupported cities/weights are rejected. Rate bands replace the existing flat fee. If no bands exist, the configured flat fee remains in effect. Enter actual courier tariffs and packaging allowance; the app does not book a courier or obtain live carrier quotes.
