// ═══════════════════════════════════════════════════════════════════════════════
// ASTIN UK RETAIL LOYALTY — SERVER.JS
// Node.js/Express backend with POS Sync API & In-Store Redemption Engine
// All monetary values in GBP (£). UK date formatting throughout.
// ═══════════════════════════════════════════════════════════════════════════════

const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

/* ─────────────────────────────────────────────────────────────
   ROOT ROUTE (Prevents "Cannot GET /")
───────────────────────────────────────────────────────────── */

app.get("/", (req, res) => {
  res.send("ASTIN UK Loyalty Platform API Running 🚀");
});

// ─────────────────────────────────────────────────────────────────────────────
// CONFIGURATION
// ─────────────────────────────────────────────────────────────────────────────

const POINTS_PER_POUND = 1;
const POINTS_TO_POUNDS_RATIO = 100;

// ─────────────────────────────────────────────────────────────────────────────
// IN-MEMORY DATA STORE
// ─────────────────────────────────────────────────────────────────────────────

const customers = {
  user_Sangeetha: {
    id: "user_Sangeetha",
    name: "Sangeetha",
    email: "Sangeetha@astin.co.uk",
    tier: "Platinum",
    memberSince: "2022-09-10",
    memberId: "ASTN-PLT-004817",
    totalPointsEarned: 4285,
    totalPointsRedeemed: 1250,
    pointsBalance: 3035,
  },
};

const transactions = {
  user_Sangeetha: [
    { id: "TXN-UK90201", date: "2026-03-11T14:22:00Z", type: "earned", description: "Menswear — Linen Blazer", purchaseAmountGBP: 189.00, points: 189, source: "pos_oxford_st", storeLocation: "London Oxford St" },
    { id: "TXN-UK90188", date: "2026-03-09T11:05:00Z", type: "earned", description: "Homeware — Egyptian Cotton Bedding Set", purchaseAmountGBP: 245.00, points: 245, source: "pos_covent_garden", storeLocation: "London Covent Garden" },
  ],
};

const activeRedemptions = {
  user_Sangeetha: [
    {
      id: "RDM-UK001",
      couponCode: "ASTN-UK-7F3A-9D2E",
      reward: "£5 off your next Astin purchase",
      pointsCost: 500,
      discountGBP: 5.0,
      createdAt: "2026-03-06T16:30:00Z",
      expiresAt: "2026-04-06T16:30:00Z",
      status: "active",
    },
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// UTILITY FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

function generateCouponCode() {
  const seg1 = crypto.randomBytes(2).toString("hex").toUpperCase();
  const seg2 = crypto.randomBytes(2).toString("hex").toUpperCase();
  return "ASTN-UK-" + seg1 + "-" + seg2;
}

function generateTxnId() {
  const num = Math.floor(80000 + Math.random() * 19999);
  return "TXN-UK" + num;
}

// ─────────────────────────────────────────────────────────────────────────────
// ENDPOINTS
// ─────────────────────────────────────────────────────────────────────────────

app.get("/api/astin/health", (req, res) => {
  res.json({
    status: "ok",
    service: "Astin UK Loyalty Platform",
    version: "2.0.0",
    region: "GB",
    currency: "GBP",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/astin/customer/:customerId", (req, res) => {
  const customer = customers[req.params.customerId];
  if (!customer) return res.status(404).json({ error: "Customer not found" });

  res.json({ success: true, customer });
});

app.get("/api/astin/transactions/:customerId", (req, res) => {
  const txns = transactions[req.params.customerId];
  if (!txns) return res.status(404).json({ error: "Customer not found" });

  const { type, limit } = req.query;
  let filtered = [...txns];

  if (type && type !== "all") filtered = filtered.filter((t) => t.type === type);
  if (limit) filtered = filtered.slice(0, parseInt(limit));

  res.json({ success: true, transactions: filtered, total: filtered.length });
});

app.get("/api/astin/redemptions/:customerId", (req, res) => {
  const redemptions = activeRedemptions[req.params.customerId] || [];
  res.json({ success: true, redemptions });
});

// ─────────────────────────────────────────────────────────────
// POS SYNC WEBHOOK
// ─────────────────────────────────────────────────────────────

app.post("/api/astin/sync-billing", (req, res) => {
  const { customer_id, store_location, purchase_amount_gbp } = req.body;

  if (!customer_id)
    return res.status(400).json({ error: "Missing required field: customer_id" });

  if (!purchase_amount_gbp)
    return res.status(400).json({ error: "Missing purchase amount" });

  if (!store_location)
    return res.status(400).json({ error: "Missing store_location" });

  const pointsAwarded = Math.floor(purchase_amount_gbp * POINTS_PER_POUND);
  const txnId = generateTxnId();

  const newTransaction = {
    id: txnId,
    date: new Date().toISOString(),
    type: "earned",
    description: "Purchase at Astin " + store_location,
    purchaseAmountGBP: purchase_amount_gbp,
    points: pointsAwarded,
    source: "external_pos",
    storeLocation: store_location,
  };

  const customer = customers[customer_id];

  customer.totalPointsEarned += pointsAwarded;
  customer.pointsBalance += pointsAwarded;

  transactions[customer_id].unshift(newTransaction);

  res.json({
    success: true,
    message: "Purchase synced",
    points_awarded: pointsAwarded,
    new_balance: customer.pointsBalance,
  });
});

// ─────────────────────────────────────────────────────────────
// REDEEM POINTS
// ─────────────────────────────────────────────────────────────

app.post("/api/astin/redeem", (req, res) => {
  const { customer_id, reward_name, points_cost } = req.body;

  const customer = customers[customer_id];

  if (!customer)
    return res.status(404).json({ error: "Customer not found" });

  if (customer.pointsBalance < points_cost)
    return res.status(400).json({ error: "Insufficient points" });

  const discountGBP = points_cost / POINTS_TO_POUNDS_RATIO;
  const couponCode = generateCouponCode();

  customer.pointsBalance -= points_cost;

  res.json({
    success: true,
    coupon_code: couponCode,
    discount_gbp: discountGBP,
    new_balance: customer.pointsBalance,
  });
});

// ─────────────────────────────────────────────────────────────
// COUPON VERIFY
// ─────────────────────────────────────────────────────────────

app.get("/api/astin/verify-coupon/:code", (req, res) => {
  res.json({
    valid: true,
    code: req.params.code,
  });
});

// ─────────────────────────────────────────────────────────────
// SERVER START
// ─────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log("\n  ASTIN UK LOYALTY PLATFORM");
  console.log("  http://localhost:" + PORT);
  console.log("  Currency: GBP | Region: UK\n");

  console.log("  POST /api/astin/sync-billing   <- POS Webhook");
  console.log("  POST /api/astin/redeem         <- Redemption");
  console.log("  GET  /api/astin/verify-coupon/:code\n");
});