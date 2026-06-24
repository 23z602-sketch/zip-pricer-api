# Shopify ZIP Code–Based Product Pricing

A Shopify storefront extension + Node.js backend that shows customers a **location-based price** when they enter their ZIP code on a product page.

---

## Architecture

```
Customer Browser (Shopify Storefront)
        │
        │  enters ZIP → clicks "Check Price"
        ▼
Shopify Theme Snippet  (snippets/zip-pricer.liquid)
  • Renders ZIP input + button near the product price
  • On click: POST /api/price  { zip, variantId }
        │
        ▼
Backend API  (Node.js / Express — hosted on Render.com)
  • Validates ZIP code
  • Looks up pricing rules (hardcoded for demo; DB-ready)
  • Returns { price, label, region, tax, total }
        │
        ▼
Storefront JS updates the DOM — price shown inline, no page reload
```

---

## Test ZIP Codes

| ZIP Code | Price   | Region     |
|----------|---------|------------|
| 75028    | $1,499  | Texas      |
| 10001    | $1,699  | New York   |
| 90210    | $1,799  | California |
| (other)  | $1,599  | Standard   |

---

## Project Structure

```
shopify-zip-pricer/
├── backend/
│   ├── server.js          ← Express API (pricing logic lives here)
│   ├── package.json
│   └── render.yaml        ← One-click Render.com deploy config
│
└── shopify-theme/
    ├── snippets/
    │   └── zip-pricer.liquid   ← Drop into your Shopify theme snippets folder
    └── INJECTION_GUIDE.liquid  ← Where to add the snippet in your product template
```

---

## Setup Guide

### Step 1 — Create a Free Shopify Dev Store

1. Go to [partners.shopify.com](https://partners.shopify.com)
2. Sign up for a free Partner account
3. Go to **Stores → Add Store → Development Store**
4. Add a product (e.g. "Premium Widget", price $1,499)

---

### Step 2 — Deploy the Backend

#### Option A: Render.com (recommended — free tier)

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Set:
   - **Root directory:** `backend`
   - **Build command:** `npm install`
   - **Start command:** `npm start`
5. Click **Deploy** — you'll get a URL like `https://shopify-zip-pricer-api.onrender.com`

#### Option B: Railway.app

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select the `backend` folder
3. Railway auto-detects Node.js and deploys

#### Option C: Run Locally (for testing)

```bash
cd backend
npm install
npm start
# API running at http://localhost:3000
```

Test it:
```bash
curl -X POST http://localhost:3000/api/price \
  -H "Content-Type: application/json" \
  -d '{"zip": "75028", "variantId": "12345"}'
```

Expected response:
```json
{
  "zip": "75028",
  "variantId": "12345",
  "price": 1499,
  "label": "$1,499",
  "region": "Texas",
  "tax": 0.0825,
  "taxAmount": 123.68,
  "total": 1622.68,
  "totalLabel": "$1622.68"
}
```

---

### Step 3 — Add the Snippet to Shopify

1. In Shopify Admin → **Online Store → Themes → Edit Code**
2. Under **Snippets**, click **Add a new snippet** → name it `zip-pricer`
3. Paste the contents of `shopify-theme/snippets/zip-pricer.liquid`
4. **Update the API_URL** on line ~95:
   ```js
   API_URL: 'https://YOUR-APP.onrender.com/api/price',
   ```
5. Save

---

### Step 4 — Inject into the Product Template

1. In the theme editor, find your product section:
   - Dawn/Craft/Sense themes: `sections/main-product.liquid`
   - Older themes: `templates/product.liquid`
2. Find the price block and add one line after it:
   ```liquid
   {%- render 'zip-pricer', product: product -%}
   ```
3. Save and preview your product page

See `shopify-theme/INJECTION_GUIDE.liquid` for theme-specific examples.

---

## API Reference

### `POST /api/price`

**Request body:**
```json
{
  "zip": "75028",
  "variantId": "optional-shopify-variant-id"
}
```

**Response:**
```json
{
  "zip": "75028",
  "variantId": "12345678",
  "price": 1499,
  "label": "$1,499",
  "region": "Texas",
  "tax": 0.0825,
  "taxAmount": 123.68,
  "total": 1622.68,
  "totalLabel": "$1622.68"
}
```

**Error response (400):**
```json
{ "error": "Invalid ZIP code. Please enter a 5-digit US ZIP code." }
```

---

## Extending This Demo

| Feature | How |
|---|---|
| Real shipping rates | Swap hardcoded rules with EasyPost / Shippo API |
| Per-product pricing | Add `variantId` lookup to pricing rules |
| Database-driven rules | Replace `ZIP_PRICING` object with a DB query (PostgreSQL/MongoDB) |
| Admin UI | Build a Shopify embedded app with Polaris to manage ZIP rules |
| Analytics | Log ZIP lookups to track demand by region |

---

## Built With

- **Backend:** Node.js + Express
- **Hosting:** Render.com (free tier)
- **Storefront:** Shopify Liquid + Vanilla JS
- **Dev Store:** Shopify Partners (free)

---

*Built as part of a Shopify ZIP-based pricing assignment.*
