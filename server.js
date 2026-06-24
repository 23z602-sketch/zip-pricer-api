const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// ─── Pricing Rules ───────────────────────────────────────────────────────────
// In production: replace with DB lookup or real shipping API (EasyPost, Shippo)
const ZIP_PRICING = {
  // Texas
  "75028": { price: 1499, label: "$1,499", region: "Texas", tax: 0.0825 },
  "75001": { price: 1499, label: "$1,499", region: "Texas", tax: 0.0825 },
  "77001": { price: 1499, label: "$1,499", region: "Texas", tax: 0.0825 },

  // New York
  "10001": { price: 1699, label: "$1,699", region: "New York", tax: 0.08 },
  "10002": { price: 1699, label: "$1,699", region: "New York", tax: 0.08 },
  "11001": { price: 1699, label: "$1,699", region: "New York", tax: 0.08 },

  // California
  "90210": { price: 1799, label: "$1,799", region: "California", tax: 0.0725 },
  "90001": { price: 1799, label: "$1,799", region: "California", tax: 0.0725 },
  "94102": { price: 1799, label: "$1,799", region: "California", tax: 0.0725 },
};

const DEFAULT_PRICE = {
  price: 1599,
  label: "$1,599",
  region: "Standard",
  tax: 0.07,
};

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Shopify ZIP Pricer API',
    version: '1.0.0',
  });
});

// ─── Main Pricing Endpoint ────────────────────────────────────────────────────
// POST /api/price
// Body: { zip: "75028", variantId: "12345678" }
app.post('/api/price', (req, res) => {
  const { zip, variantId } = req.body;

  if (!zip) {
    return res.status(400).json({ error: 'ZIP code is required' });
  }

  const cleanZip = String(zip).trim().slice(0, 5);

  if (!/^\d{5}$/.test(cleanZip)) {
    return res.status(400).json({ error: 'Invalid ZIP code. Please enter a 5-digit US ZIP code.' });
  }

  const pricing = ZIP_PRICING[cleanZip] || DEFAULT_PRICE;

  // Simulate slight processing delay (remove in prod)
  setTimeout(() => {
    res.json({
      zip: cleanZip,
      variantId: variantId || null,
      price: pricing.price,
      label: pricing.label,
      region: pricing.region,
      tax: pricing.tax,
      taxAmount: parseFloat((pricing.price * pricing.tax).toFixed(2)),
      total: parseFloat((pricing.price * (1 + pricing.tax)).toFixed(2)),
      totalLabel: `$${(pricing.price * (1 + pricing.tax)).toFixed(2)}`,
    });
  }, 300);
});

// ─── GET version (for testing in browser) ─────────────────────────────────────
app.get('/api/price', (req, res) => {
  res.json({
    message: 'Use POST /api/price with body { zip, variantId }',
    testZips: ['75028', '10001', '90210'],
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ ZIP Pricer API running on port ${PORT}`);
});
