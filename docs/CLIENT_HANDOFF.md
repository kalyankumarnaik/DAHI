# Client Handoff & Deployment Guide — Kumbha Dahi

## 1. Executive Summary
**Kumbha Dahi** is delivered as a complete, dependency-free static web platform comprising:
- **Brand Storytelling Storefront** (`index.html`, `styles.css`, `app.js`)
- **Customer Self-Service Dashboard** (`customer.html`, `dashboards.css`, `dashboards.js`)
- **Admin Kitchen & Dispatch Dashboard** (`admin.html`, `dashboards.css`, `dashboards.js`)
- **Browser QA Verification Suite** (`tests.html`, `tests.js`)

Because all assets, animations, and state persistence run natively in the browser using HTML5 Canvas, inline SVG, CSS, and vanilla JavaScript, the package can be hosted on any static web server (GitHub Pages, Netlify, Vercel, Cloudflare Pages, or S3) with zero backend maintenance required for frontend evaluation.

---

## 2. Deliverable Checklist

| Deliverable | File(s) | Status |
| :--- | :--- | :--- |
| Scroll-Driven 10-Clip Story | `index.html`, `app.js`, `styles.css` | Ready |
| Matka Configurator & Pairings | `index.html`, `app.js` | Ready |
| Basket, Promos & Checkout Flow | `index.html`, `app.js` | Ready |
| Separate Customer & Admin Logins | `customer-login.html`, `admin-login.html`, `auth.js` | Ready |
| Customer Order, Ritual & Credit Portal | `customer.html`, `dashboards.js`, `print.css` | Ready |
| Admin Kitchen, Route-Sheet & Dispatch Ops | `admin.html`, `dashboards.js`, `print.css` | Ready |
| Environment Config & Sync Script | `.env.example`, `env.config.js`, `scripts/sync-env.mjs` | Ready |
| Cross-Tab Real-Time Sync | `app.js`, `dashboards.js` | Ready |
| CSV Export & Demo Seeding | `dashboards.js` | Ready |
| Browser QA Test Suite | `tests.html`, `tests.js` | Ready |
| Documentation, Security & Templates | `README.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `.editorconfig`, `docs/*`, `.github/*` | Ready |

---

## 3. Client Acceptance Walkthrough

### A. Storefront & Scroll Story (`index.html`)
1. Scroll slowly from top to bottom (or click **Auto-Play Story**) to verify all 10 clips across Sections 1–4.
2. Confirm Clip 7 renders the **night tint**, **moon-to-sunrise sky arc**, and **curd surface clock** ticking `10:00 PM` → `6:00 AM`.
3. Under **Choose Your Matka**, test switching pot sizes (`250g`, `500g`, `1kg`), milk profiles, and `Daily Ritual · 10% Off`.
4. Add a matka and a pairing from **Complete Your Morning Table**, open the **Basket**, and test `DAHI10` or `MATKA50`.
5. Complete checkout and verify an `KD-YYYY-XXXX` Order ID and 4-step confirmation receipt appear.

### B. Customer Portal (`customer.html`)
1. Verify the newly placed order appears in **Your Orders** and in the **5-Stage Live Pipeline Tracker**.
2. Click **Load Sample Orders** to inspect multi-stage history (`Culturing Overnight`, `Scheduled`, `Delivered`).
3. Test **Receipt**, **Return Clay Pot (+₹15)** on delivered orders, **Reorder**, and **Save Delivery Profile**.

### C. Admin Ops (`admin.html`)
1. Verify **Active Pot & Milk Aggregation** totals all active items and splits `6:00 AM` vs `7:30 AM` drops.
2. Change an order status inline (or via bulk checkbox update) and verify `customer.html` updates immediately.
3. Click **Inspect** on any row to edit payment status (`Paid` / `Pending on Delivery` / `Refunded`) and kitchen notes.
4. Click **Export Orders CSV** to download `kumbha-dahi-orders.csv`.

---

## 4. Production Deployment Options

### Option 1: GitHub Pages
1. Push the repository to GitHub.
2. Go to **Settings → Pages → Build and deployment**.
3. Set Source to **Deploy from a branch**, select `main` and `/ (root)`, and click **Save**.

### Option 2: Netlify / Vercel / Cloudflare Pages
1. Connect the Git repository (or drag-and-drop the `curd/` folder in Netlify Drop).
2. Leave **Build command** empty and set **Publish directory** to `.` (root).

---

## 5. Future Backend / Media Integration Notes
- **Payment Gateway & Database:** Replace `safeStorageGet`/`safeStorageSet` in `app.js` and `dashboards.js` with REST or GraphQL API calls (`POST /api/orders`, `PATCH /api/orders/:id`) when connecting a live backend (e.g., Supabase, Firebase, or Node/Postgres) and Razorpay/Stripe checkout.
- **Video Clips (Optional):** If replacing the Canvas scenes with pre-rendered `.mp4` clips (e.g., generated via Higgsfield MCP), map normalized scroll progress `p` directly to `<video>.currentTime` inside `renderScene(p)`.
