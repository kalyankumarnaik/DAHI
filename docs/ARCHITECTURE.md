# Architecture Overview — Kumbha Dahi

## 1. Scroll Story Engine (`app.js`)
The scroll-driven stage uses a `980vh` outer track (`#story-stage`) paired with a `100vh` sticky `<canvas id="sceneCanvas">` viewport. Scroll position is normalized to `p ∈ [0, 1]` and smoothed each animation frame (`requestAnimationFrame`) via exponential damping (`0.16`).

### 10-Clip Normalized Progress Map

| Clip | Progress Range | Section | Visual Behaviour |
| :--- | :--- | :--- | :--- |
| Clip 01 | `0.00 – 0.10` | Section 1 · Hero | Matka rolls in from left onto village-sketched cotton paper |
| Clip 02 | `0.10 – 0.20` | Section 1 · Hero | Glass mug enters, tilts, and pours white milk into matka |
| Clip 03 | `0.20 – 0.30` | Section 2 · Setting | Crane rise & perspective morph to top-down view with grass ink |
| Clip 04 | `0.30 – 0.40` | Section 2 · Setting | Steel spoon enters from bottom-right and dips starter curd |
| Clip 05 | `0.40 – 0.50` | Section 3 · Overnight | Glossy sky-blue paint band floods downward across the canvas |
| Clip 06 | `0.50 – 0.60` | Section 3 · Overnight | Spoon stirs milk in circular arcs leaving cream swirl trails |
| Clip 07 | `0.60 – 0.72` | Section 3 · Overnight | Night tint, moon-to-sunrise sky, curd clock (`10 PM → 6 AM`), glossy set |
| Clip 08 | `0.72 – 0.81` | Section 4 · Packed | Matching terracotta lid lowers gently onto top-down pot |
| Clip 09 | `0.81 – 0.91` | Section 4 · Packed | Camera swings down to 3/4 view as blue paint washes back to paper |
| Clip 10 | `0.91 – 1.00` | Section 4 · Packed | Round Kumbha Dahi sticker flips in 3D and presses onto belly |

---

## 2. Shared Data Schemas (`localStorage`)

All three views (`index.html`, `customer.html`, `admin.html`) share browser `localStorage` keys and synchronize across open tabs via `window.addEventListener("storage", ...)`.

### `kumbha_dahi_basket_v1`
```json
[
  {
    "key": "500g Family Matka|Classic A2 Whole|One-Time Batch|6:00 AM – 7:00 AM",
    "title": "500g Family Matka",
    "subtitle": "Classic A2 Whole · One-Time Batch · 6:00 AM – 7:00 AM",
    "price": 195,
    "qty": 2
  }
]
```

### `kumbha_dahi_orders_v1`
```json
[
  {
    "id": "KD-2026-4108",
    "createdAt": "12/7/2026, 3:00:00 PM",
    "deliveryDate": "2026-12-08",
    "customer": {
      "name": "Ananya Rao",
      "phone": "9845012345",
      "address": "42 Banyan Courtyard, Indiranagar 12th Main",
      "pincode": "560038",
      "notes": "Hang in doorstep cotton bag"
    },
    "payment": "UPI (GPay / PhonePe / Paytm)",
    "paymentStatus": "Paid",
    "items": [],
    "total": 475,
    "status": "Culturing Overnight",
    "potReturned": false,
    "adminNote": "Batch #B14"
  }
]
```

### `kumbha_dahi_customer_profile_v1`
```json
{
  "name": "Ananya Rao",
  "phone": "9845012345",
  "address": "42 Banyan Courtyard, Indiranagar 12th Main",
  "pincode": "560038",
  "notes": "Hang in doorstep cotton bag"
}
```

---

## 3. Order Status Pipeline
1. `Scheduled for 10:00 PM Clay Set`
2. `Clay Fired & Filled`
3. `Culturing Overnight`
4. `Out for Dawn Delivery`
5. `Delivered`
6. `Cancelled` (terminal off-pipeline state)
