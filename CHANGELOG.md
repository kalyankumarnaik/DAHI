# Changelog

All notable changes to the **Kumbha Dahi** web platform are documented in this file.

## [1.10.0] - 2026-12-13
### Added
- **GitHub Pages Deployment Workflow (`.github/workflows/pages.yml`):** Automated static deployment on pushes to `main` using `actions/deploy-pages@v4`.

## [1.9.0] - 2026-12-13
### Added
- **Multi-Address Book (`addresses.js`, `customer.html`):** Save multiple labeled delivery addresses (`Home`, `Office`, `Parents`) and sync the default selection to storefront checkout.
- **Dawn Rider Roster & Assignment (`riders.js`, `admin.html`):** Assign active morning drops across zone riders (`Arjun Rao`, `Karthik N`, `Suresh M`).
- **Digital Gift Vouchers (`vouchers.js`, `gifting.html`, `app.js`):** Issue ₹250 / ₹500 `GIFT-XXXX` vouchers and redeem them inside the storefront basket.

## [1.8.0] - 2026-12-13
### Added
- **Node Test Suite (`tests/core.test.mjs`, `tests/api.test.mjs`, `npm test`):** Automated unit & HTTP API integration tests running in CI alongside `npm run smoke`.
- **Dairy Farm Procurement (`suppliers.js`, `admin.html`):** Tracks Gir & Sahiwal milk intake lots, fat %, temperature, and QC Pass/Hold toggles.
- **Printable Matka Belly Labels & Dawn Notifications (`stickers.js`, `notifications.js`, `print.css`):** Generates printable belly stickers from active orders and copyable SMS/WhatsApp stage updates.
- **Customer Clay-Care Guide & Personal CSV Export (`care-guide.js`, `customer.html`):** Interactive terracotta care accordion and personal order CSV export.
- **Keyboard Shortcuts & Accessibility (`shortcuts.js`, `index.html`, `styles.css`):** Added `/`, `B`, `T`, `?`, `Esc` shortcuts modal and `:focus-visible` outlines.

## [1.7.0] - 2026-12-13
### Added
- **Customer Referral Program (`referrals.js`, `customer.html`, `app.js`):** Deterministic `KUMBHA-XXXX` invite codes, clipboard share helper, and ₹25 referral discount in storefront checkout.
- **Protein & Probiotic Macro Calculator (`macros.js`, `index.html`, `styles.css`):** Live serving slider (`50g–500g`) and milk-profile selector computing kcal, A2 protein, milk fat, and calcium.
- **Admin JSON Backup & Restore (`backup.js`, `admin.html`):** Full JSON snapshot download (`orders`, `inventory`, `reviews`, `gifts`) and schema-validated restore.
- **Warm Evening Lamp Theme (`theme.js`, `styles.css`, `dashboards.css`):** Cross-tab synchronized `🌙 Lamp` / `☀️ Day` theme toggle across storefront and dashboards.

## [1.6.0] - 2026-12-10
### Added
- **Customer Loyalty Wallet & Credit Redemption (`loyalty.js`, `customer.html`, `index.html`, `app.js`):** Tracks Clay Coins, customer tiers (`Clay Starter`, `Matka Regular`, `Dawn Patron`), and lets customers apply earned ₹15 pot-return credits in the storefront basket.
- **Admin Demand Analytics Chart (`analytics.js`, `admin.html`):** Live HTML5 Canvas sales-mix and unit-demand bar chart across pot sizes and pairings.
- **Automated Smoke Suite & GitHub Actions CI (`scripts/smoke-test.mjs`, `.github/workflows/ci.yml`):** Verifies all JS syntax, static page responses, and REST API order roundtrips via `npm run smoke`.

## [1.5.0] - 2026-12-09
### Added
- **REST API Sync Client (`api-client.js`):** Connects storefront orders, customer tasting reviews, and admin status/ops updates to `server.mjs` when running over HTTP/HTTPS while preserving offline `localStorage` fallback.
- **Milk Procurement & Clay-Pot Inventory Ledger (`inventory.js`, `admin.html`):** Tracks A2 milk litres, fired pot sizes (`250g`, `500g`, `1kg`), and clay lids with low-stock threshold alerts.
- **Multi-Language Support (`i18n.js`, `index.html`):** Interactive English (`EN`), Hindi (`हिन्दी`), and Kannada (`ಕನ್ನಡ`) switcher persisted across visits.

## [1.4.0] - 2026-12-09
### Added
- **PWA Offline Mode (`sw.js`, `offline.html`):** Caches the full static app shell and serves an artisanal offline page when disconnected.
- **Pincode Serviceability & Customer Reviews (`index.html`, `app.js`, `reviews.js`):** Instant 6-digit dawn delivery hub checker and filterable verified morning tasting reviews with live rating average.
- **Zero-Dependency Local Backend (`server.mjs`):** Serves static files and REST endpoints (`/api/health`, `/api/orders`, `/api/orders/:id`, `/api/reviews`) persisted to `data/store.json`.
- **Extra Experience Pages (`recipes.html`, `quality.html`, `gifting.html`):** Servings-scaled curd recipes, Canvas thermal/pH batch lab, and corporate/festive gift builder.

## [1.3.0] - 2026-12-07
### Added
- **Separate Customer & Admin Login Pages (`customer-login.html`, `admin-login.html`, `auth.js`):** Isolated customer & operator sessions, SMS OTP quick-login simulation, password strength meter, forgot/reset password flow, remember mobile toggle, admin shift selector, multi-operator accounts, 3-attempt 15s lockout timer, and sign-in audit log.
- **Environment Config System (`.env.example`, `env.config.js`, `scripts/sync-env.mjs`):** Configurable delivery fees, promo rules, pot-return credits, and lockout limits synced via `npm run env:sync`.
- **Operations & Print Upgrades (`print.css`, `admin.html`, `customer.html`, `dashboards.js`):** Printable receipts and route sheets, Dawn Rider Route-Sheet grouped by pincode, and Daily Ritual Pause/Resume + Skip +1 Day controls.
- **Submission & Governance Files:** `.editorconfig`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, and `.github/ISSUE_TEMPLATE/*`.

## [1.2.0] - 2026-12-07
### Added
- **Customer Dashboard (`customer.html`):** Live 5-stage fermentation/delivery tracker, pot-return credit tracking (₹15/pot), search & status filters, receipt modal, one-click reorder, cancellation, and persistent dawn delivery profile.
- **Admin Operations Dashboard (`admin.html`):** Revenue and order KPIs, nightly 10:00 PM clay pot & drop-window aggregation, inline & bulk status updates, order inspector modal (payment status + kitchen/rider notes), and CSV export.
- **Client Submission & QA Pack:** `README.md`, `docs/CLIENT_HANDOFF.md`, `docs/ARCHITECTURE.md`, `CONTRIBUTING.md`, `.github/PULL_REQUEST_TEMPLATE.md`, `tests.html`, `tests.js`, `manifest.webmanifest`, `robots.txt`, `sitemap.xml`, `package.json`, `.gitignore`, and `LICENSE`.

### Fixed
- Local timezone date calculation for tomorrow's default delivery date in checkout (`app.js`).
- Cross-tab synchronization across storefront, customer dashboard, and admin dashboard via `storage` events.

## [1.1.0] - 2026-12-07
### Added
- Complete end-to-end ordering: subscription plans (`Daily Ritual · 10% Off`), quantity steppers, Morning Table Pairings add-ons, promo codes (`DAHI10`, `MATKA50`), free-delivery threshold (`₹299+`), validated checkout modal, confirmation receipt tracker, and Nutrition/FAQ section.

## [1.0.0] - 2026-12-07
### Added
- Initial **Kumbha Dahi** storefront featuring the 10-clip scroll-driven Canvas & SVG story across 4 sections, including the overnight moon-to-sunrise sky, night tint, and clock-on-curd overlay.
