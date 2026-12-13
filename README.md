# Kumbha Dahi — Slow-Set Artisanal Matka Curd Platform

A complete, zero-dependency static web application featuring a **10-clip scroll-driven brand story**, an **end-to-end orderable storefront**, a **Customer Portal Dashboard**, and an **Admin Kitchen & Dispatch Operations Dashboard**.

---

## Key Features

### 1. Scroll-Driven Interactive Story (`index.html`, `app.js`)
- **10-Clip Visual Narrative across 4 Sections:**
  - **Section 1 (Hero):** Glossy sky-blue paint drips over off-white cotton paper (`#FAF6EE`) with black-ink Indian village sketches (hut, banyan tree, cow, stone well, haystack, milk cans); a handmade terracotta matka rolls to center and a glass mug pours fresh milk.
  - **Section 2 (Setting the Curd):** Smooth crane camera transition to top-down view surrounded by ink grass sketches; a stainless-steel spoon dips a scoop of starter curd into the milk.
  - **Section 3 (Stirred & Left Overnight):** Sky-blue paint floods the canvas, circular stirring swirls appear, and an **overnight transformation** renders a moon-to-sunrise sky, night tint, and a minimalist clock directly on the curd surface (`10:00 PM` → `6:00 AM`).
  - **Section 4 (Packed & Ready):** A matching clay lid settles onto the pot, the camera swings down to a 3/4 product shot as blue paint washes back to corner-sketched paper, and the round **Kumbha Dahi** brand sticker flips onto the pot belly.
- **Hands-Free Auto-Play & Chapter Scrubber:** Jump to any story beat or toggle Auto-Play at any time.

### 2. End-to-End Orderable Storefront (`index.html#order`)
- **Matka Configurator:** Choose pot size (`250g` ₹110, `500g` ₹195, `1kg` ₹360), milk profile (`Classic A2`, `Malai-Rich`, `Light Set`), subscription cadence (`Single Morning` or `Daily Ritual · 10% Off`), sunrise delivery window (`6:00 AM` / `7:30 AM`), and quantity (`1–12`).
- **Morning Table Pairings:** One-click add-ons (*Hand-Carved Neem Spoon*, *Jeera-Mint Matka Chaas*, *Forest Wildflower Honey*, *Reusable Terracotta Lid*).
- **Persistent Basket & Promo Engine:** Quantity steppers, automatic ₹299+ free delivery threshold, and promo codes (`DAHI10` for 10% off, `MATKA50` for ₹50 off ₹250+).
- **Validated Checkout & Receipt Tracker:** Validates customer name, 10-digit phone, address, 6-digit pincode, local delivery date, and payment option (`UPI Instant`, `Pay at Doorstep`, `Card`), generating a unique Order ID (`KD-YYYY-XXXX`).

### 3. Customer Login & Dashboard (`customer-login.html`, `customer.html`)
- **Dedicated Customer Auth:** Sign in via Password or **4-digit SMS OTP quick login**, register a new account with a live password strength meter, reset forgotten passwords, and remember mobile numbers.
- Live 5-stage fermentation & delivery tracker (`Order Logged` → `Clay Fired` → `10 PM Set` → `Dawn Drop` → `Delivered`).
- KPI cards for active reservations, total orders, ₹15-per-pot clay return credits, and total spend.
- Search & status filters (`All`, `Active`, `Delivered`, `Cancelled`), itemized printable receipts (`print.css`), **Pause/Resume Ritual** & **Skip +1 Day** controls for Daily Rituals, 1-click batch reordering, pot return logging, cancellation, and saved delivery profile auto-prefill.

### 4. Admin Login & Operations Dashboard (`admin-login.html`, `admin.html`)
- **Dedicated Operator Auth:** Multi-operator support (`admin@kumbhadahi.in`, `dispatch@kumbhadahi.in`), active shift selector (`Night Culturing` vs `Morning Dispatch`), 3-attempt 15s lockout timer, and recent sign-in audit log.
- Gross revenue, paid vs. doorstep split, active queue count, total units, and returned clay pots.
- **Nightly Kitchen Aggregation & Rider Route-Sheet:** Automatically groups active orders by pot/pairing counts, `6:00 AM` vs `7:30 AM` drop splits, and **Pincode Route-Sheets** with one-click print support.
- Search, multi-filter table, inline status updates, bulk status actions, Order Inspector modal (payment status + kitchen/rider notes + delete), and **CSV export** (`kumbha-dahi-orders.csv`).
- Cross-tab live sync via `localStorage` and `storage` events.

---

## Project Structure

```text
curd/
├── index.html                    # Scroll-driven storefront & checkout experience
├── recipes.html                  # Cultured table recipes with servings scaler
├── quality.html                  # Batch Lab thermal cooling curve & certificate lookup
├── gifting.html                  # Bulk & festive matka gifting quote configurator
├── customer-login.html           # Dedicated Customer sign-in & registration page
├── customer.html                 # Customer tracking, pot credits & delivery profile
├── admin-login.html              # Dedicated Admin & kitchen ops login page
├── admin.html                    # Admin kitchen prep, dispatch & CSV ops dashboard
├── styles.css                    # Storefront & checkout responsive theme
├── dashboards.css                # Shared Login, Customer & Admin dashboard styles
├── extras.css                    # Shared styling for Recipes, Batch Lab & Gifting
├── print.css                     # Clean print stylesheet for receipts & route sheets
├── env.config.js                 # Browser runtime environment config (window.KUMBHA_ENV)
├── .env.example                  # Environment variable template
├── app.js                        # 60fps Canvas story renderer & storefront logic
├── api-client.js                 # Timeout-safe REST sync client for server.mjs
├── i18n.js                       # English / Hindi / Kannada localization switcher
├── theme.js                      # Warm Evening Lamp / Daylight theme toggle
├── shortcuts.js                  # Storefront keyboard shortcuts & modal guide
├── macros.js                     # Interactive A2 protein & probiotic macro calculator
├── reviews.js                    # Customer tasting reviews filter & publisher
├── recipes.js                    # Recipe filter, scaling & basket integration
├── quality.js                    # Canvas thermal/pH chart & batch certificate lookup
├── gifting.js                    # Gift hamper tier pricing & quote storage
├── vouchers.js                   # Digital GIFT-XXXX voucher issuer & checkout redemption
├── auth.js                       # Customer & Admin login, OTP, reset, lockout & audit log
├── dashboards.js                 # Customer & Admin dashboard state + cross-tab sync
├── addresses.js                  # Customer multi-address book & checkout prefill sync
├── loyalty.js                    # Clay Coins tier wallet & pot credit redemption
├── referrals.js                  # Customer referral code generator & ₹25 invite reward
├── care-guide.js                 # Customer clay-pot care tips & personal CSV export
├── inventory.js                  # Admin milk procurement & clay-pot stock ledger
├── suppliers.js                  # Morning herd milk procurement & QC pass/hold log
├── riders.js                     # Dawn rider roster & active order assignment
├── stickers.js                   # Printable matka belly sticker label generator
├── notifications.js              # Dawn WhatsApp / SMS customer notification composer
├── analytics.js                  # Admin Canvas demand & revenue bar chart
├── backup.js                     # Admin JSON snapshot export & schema-validated restore
├── sw.js                         # PWA Service Worker for offline shell caching
├── offline.html                  # Offline fallback page
├── server.mjs                    # Zero-dependency Node static & JSON API server
├── tests.html                    # Browser-based QA & unit verification suite
├── tests.js                      # Assertions for pricing, promos, auth, env & routing
├── tests/
│   ├── core.test.mjs             # Node built-in unit tests (node --test)
│   └── api.test.mjs              # Node HTTP REST API integration tests
├── scripts/
│   ├── sync-env.mjs              # Node script to regenerate env.config.js from .env
│   └── smoke-test.mjs            # End-to-end JS syntax, HTML & API smoke runner
├── manifest.webmanifest          # Web app manifest
├── robots.txt                    # Search crawler rules
├── sitemap.xml                   # Sitemap for storefront & portals
├── package.json                  # Project metadata & static server scripts
├── CHANGELOG.md                  # Versioned release notes
├── CODE_OF_CONDUCT.md            # Community & contributor standards
├── CONTRIBUTING.md               # Branching & manual pull request workflow
├── SECURITY.md                   # Security policy & demo credential disclosure
├── LICENSE                       # MIT License
├── .editorconfig                 # Consistent indentation & encoding settings
├── .gitignore                    # Standard OS, editor & build ignores
├── .github/
│   ├── PULL_REQUEST_TEMPLATE.md  # Structured PR review checklist
│   ├── workflows/
│   │   ├── ci.yml                # GitHub Actions CI running npm run smoke & npm test
│   │   └── pages.yml             # GitHub Pages automated deployment workflow
│   └── ISSUE_TEMPLATE/
│       ├── bug_report.md         # Bug report template
│       └── feature_request.md    # Feature request template
└── docs/
    ├── ARCHITECTURE.md           # State schemas, scroll timeline & sync flow
    └── CLIENT_HANDOFF.md         # Client delivery notes, QA & deployment guide
```

---

## Quick Start

No build step or `npm install` is required.

### Option A: Direct Browser Open
Open [index.html](index.html) directly in Chrome, Edge, or Firefox.

### Option B: Local HTTP Server (or Built-in Node API Server)
```bash
# Built-in static + JSON REST API server (Node.js)
npm run server

# Or Python 3 static server
python -m http.server 8000
```
Then visit:
- Storefront: `http://localhost:8000/index.html`
- Customer Login & Dashboard: `http://localhost:8000/customer-login.html` (`9845012345` / `curd1234`)
- Admin Login & Ops Dashboard: `http://localhost:8000/admin-login.html` (`admin@kumbhadahi.in` / `matka@2026`)
- QA Test Suite: `http://localhost:8000/tests.html`

---

## Promo Codes & Testing Tips
- **`DAHI10`** — 10% off any basket subtotal.
- **`MATKA50`** — ₹50 off baskets with ₹250+ subtotal.
- **Environment Config:** Customize `.env` (based on `.env.example`) for delivery fees, promo rules, pot return credits, or lockout limits, then run `npm run env:sync` (via `scripts/sync-env.mjs`) to regenerate `env.config.js`.
- Click **Load Sample Orders** inside `customer.html` or `admin.html` to populate realistic multi-stage orders immediately.
- Open `customer.html` and `admin.html` in two tabs side-by-side (served over `http://localhost`) to observe instant cross-tab status updates.
