import { useState, useEffect, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════════════════════
// ASTIN UK RETAIL LOYALTY — COMPLETE DASHBOARD
// British luxury retail aesthetic: racing green + warm brass
// All values in GBP (£), all dates in DD/MM/YYYY
// ═══════════════════════════════════════════════════════════════════════════════

// ─── DATA (mirrors server.js for standalone prototype) ───────────────────────

const INITIAL_CUSTOMER = {
  id: "user_Sangeetha",
  name: "Sangeetha",
  email: "Sangeetha@astin.co.uk",
  tier: "Platinum",
  memberSince: "2022-09-10",
  memberId: "ASTN-PLT-004817",
  totalPointsEarned: 4285,
  totalPointsRedeemed: 1250,
  pointsBalance: 3035,
};

const INITIAL_TRANSACTIONS = [
  { id: "TXN-UK90201", date: "2026-03-11T14:22:00Z", type: "earned", description: "Menswear \u2014 Linen Blazer", purchaseAmountGBP: 189.00, points: 189, source: "pos_oxford_st", storeLocation: "London Oxford St" },
  { id: "TXN-UK90188", date: "2026-03-09T11:05:00Z", type: "earned", description: "Homeware \u2014 Egyptian Cotton Bedding Set", purchaseAmountGBP: 245.00, points: 245, source: "pos_covent_garden", storeLocation: "London Covent Garden" },
  { id: "TXN-UK90154", date: "2026-03-06T16:30:00Z", type: "redeemed", description: "Redeemed: \u00A35 off in-store", purchaseAmountGBP: 0, points: -500, source: "astin_rewards", storeLocation: "Rewards", couponCode: "ASTN-UK-7F3A-9D2E" },
  { id: "TXN-UK90130", date: "2026-03-03T10:15:00Z", type: "earned", description: "Womenswear \u2014 Cashmere Jumper", purchaseAmountGBP: 165.00, points: 165, source: "pos_manchester", storeLocation: "Manchester Deansgate" },
  { id: "TXN-UK90098", date: "2026-02-28T13:40:00Z", type: "earned", description: "Accessories \u2014 Leather Weekend Bag", purchaseAmountGBP: 320.00, points: 320, source: "pos_online", storeLocation: "Astin Online" },
  { id: "TXN-UK90071", date: "2026-02-24T15:50:00Z", type: "redeemed", description: "Redeemed: \u00A37.50 off in-store", purchaseAmountGBP: 0, points: -750, source: "astin_rewards", storeLocation: "Rewards", couponCode: "ASTN-UK-2B8C-4E1F" },
  { id: "TXN-UK90045", date: "2026-02-20T09:30:00Z", type: "earned", description: "Menswear \u2014 Oxford Shirt (x2)", purchaseAmountGBP: 130.00, points: 130, source: "pos_edinburgh", storeLocation: "Edinburgh George St" },
  { id: "TXN-UK90032", date: "2026-02-17T12:20:00Z", type: "earned", description: "Beauty \u2014 Fragrance Gift Set", purchaseAmountGBP: 95.00, points: 95, source: "pos_birmingham", storeLocation: "Birmingham Bullring" },
  { id: "TXN-UK90018", date: "2026-02-14T18:10:00Z", type: "earned", description: "Food Hall \u2014 Valentine\u2019s Hamper", purchaseAmountGBP: 78.50, points: 78, source: "pos_oxford_st", storeLocation: "London Oxford St" },
  { id: "TXN-UK89995", date: "2026-02-10T10:45:00Z", type: "earned", description: "Homeware \u2014 Scented Candle Collection", purchaseAmountGBP: 54.00, points: 54, source: "pos_online", storeLocation: "Astin Online" },
  { id: "TXN-UK89971", date: "2026-02-07T14:00:00Z", type: "earned", description: "Womenswear \u2014 Silk Scarf", purchaseAmountGBP: 85.00, points: 85, source: "pos_bath", storeLocation: "Bath Milsom St" },
  { id: "TXN-UK89950", date: "2026-02-03T11:35:00Z", type: "earned", description: "Menswear \u2014 Wool Overcoat", purchaseAmountGBP: 425.00, points: 425, source: "pos_oxford_st", storeLocation: "London Oxford St" },
];

const INITIAL_REDEMPTIONS = [
  { id: "RDM-UK001", couponCode: "ASTN-UK-7F3A-9D2E", reward: "\u00A35 off your next Astin purchase", pointsCost: 500, discountGBP: 5.00, createdAt: "2026-03-06T16:30:00Z", expiresAt: "2026-04-06T16:30:00Z", status: "active" },
  { id: "RDM-UK002", couponCode: "ASTN-UK-2B8C-4E1F", reward: "\u00A37.50 off your next Astin purchase", pointsCost: 750, discountGBP: 7.50, createdAt: "2026-02-24T15:50:00Z", expiresAt: "2026-03-24T15:50:00Z", status: "active" },
];

const REWARDS_CATALOG = [
  { id: "rw1", name: "\u00A32.50 off at Astin", pointsCost: 250, discountGBP: 2.50, icon: "\uD83C\uDFF7\uFE0F", cat: "discount" },
  { id: "rw2", name: "\u00A35 off at Astin", pointsCost: 500, discountGBP: 5.00, icon: "\uD83C\uDF81", cat: "discount" },
  { id: "rw3", name: "\u00A310 off at Astin", pointsCost: 1000, discountGBP: 10.00, icon: "\uD83D\uDCB7", cat: "discount" },
  { id: "rw4", name: "\u00A320 off at Astin", pointsCost: 2000, discountGBP: 20.00, icon: "\u2B50", cat: "premium" },
  { id: "rw5", name: "Free Gift Wrapping", pointsCost: 150, discountGBP: 0, icon: "\uD83C\uDF80", cat: "perk" },
  { id: "rw6", name: "Astin Food Hall Voucher", pointsCost: 800, discountGBP: 8.00, icon: "\uD83C\uDF7D\uFE0F", cat: "experience" },
];

const ASTIN_STORES = [
  "London Oxford St",
  "London Covent Garden",
  "Manchester Deansgate",
  "Edinburgh George St",
  "Birmingham Bullring",
  "Bath Milsom St",
  "Leeds Victoria Quarter",
  "Bristol Cabot Circus",
  "Astin Online",
];

const POINTS_PER_POUND = 1;

// ─── UTILITY ─────────────────────────────────────────────────────────────────

function fmtDateUK(isoStr) {
  const d = new Date(isoStr);
  return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
}

function fmtGBP(amount) {
  return "\u00A3" + Number(amount).toFixed(2);
}

function genCoupon() {
  const h = () => Math.random().toString(16).substring(2, 6).toUpperCase();
  return "ASTN-UK-" + h() + "-" + h();
}

function genTxnId() {
  return "TXN-UK" + Math.floor(80000 + Math.random() * 19999);
}

// ─── BARCODE SVG ─────────────────────────────────────────────────────────────

function generateBars(text) {
  const bars = [];
  let seed = 0;
  for (let i = 0; i < text.length; i++) {
    seed = (seed * 31 + text.charCodeAt(i)) & 0xffff;
  }
  const rng = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed; };
  for (let i = 0; i < 60; i++) {
    bars.push({ w: (rng() % 3) + 1, black: i % 2 === 0 });
  }
  return bars;
}

function BarcodeSVG({ code, width = 220, height = 54 }) {
  const bars = generateBars(code);
  const totalW = bars.reduce((s, b) => s + b.w, 0);
  const sc = width / totalW;
  let x = 0;
  return (
    <svg width={width} height={height + 20} viewBox={"0 0 " + width + " " + (height + 20)}>
      <rect x="0" y="0" width={width} height={height} fill="white" rx="2" />
      {bars.map((b, i) => {
        const sx = x * sc;
        const sw = b.w * sc;
        x += b.w;
        return b.black ? <rect key={i} x={sx} y={3} width={sw} height={height - 6} fill="#0C2E1E" /> : null;
      })}
      <text x={width / 2} y={height + 16} textAnchor="middle" fontFamily="'JetBrains Mono',monospace" fontSize="10" fill="#0C2E1E" fontWeight="bold" letterSpacing="1">
        {code}
      </text>
    </svg>
  );
}

// ─── PDF GENERATION ──────────────────────────────────────────────────────────

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector('script[src="' + src + '"]')) { resolve(); return; }
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

async function generateAstinPDF(customer, txns, redemptions) {
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js");
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 16;
  const CW = W - M * 2;
  let y = 0;

  const GRN = [12, 46, 30];
  const BRASS = [183, 151, 72];
  const SLT = [100, 116, 139];
  const LG = [245, 245, 240];
  const WH = [255, 255, 255];
  const EMR = [22, 163, 74];
  const RD = [220, 38, 38];
  const DK = [20, 36, 28];

  const rr = (rx, ry, rw, rh, rad, col) => { doc.setFillColor(...col); doc.roundedRect(rx, ry, rw, rh, rad, rad, "F"); };

  const drawFooter = (pg, tot) => {
    doc.setDrawColor(...BRASS);
    doc.setLineWidth(0.3);
    doc.line(M, H - 16, W - M, H - 16);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(...SLT);
    doc.text("Astin Rewards \u2014 System-generated statement. Astin Points subject to programme terms & conditions. Astin is a registered trademark.", M, H - 11);
    doc.setTextColor(...BRASS);
    doc.text("Page " + pg + " of " + tot, W - M, H - 11, { align: "right" });
  };

  // ── HEADER ──
  rr(0, 0, W, 50, 0, GRN);
  doc.setFillColor(...BRASS);
  doc.rect(0, 50, W, 1.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.setTextColor(...WH);
  doc.text("ASTIN", M, 19);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...BRASS);
  doc.text("REWARDS STATEMENT", M, 26);
  doc.setFontSize(7);
  doc.text("United Kingdom  |  GBP (\u00A3)", M, 33);

  const today = new Date();
  const todayUK = String(today.getDate()).padStart(2, "0") + "/" + String(today.getMonth() + 1).padStart(2, "0") + "/" + today.getFullYear();
  doc.setFontSize(8.5);
  doc.setTextColor(180, 195, 185);
  doc.text("Generated: " + todayUK, W - M, 19, { align: "right" });
  doc.text("Period: 03/02/2026 \u2013 11/03/2026", W - M, 27, { align: "right" });

  rr(W - M - 28, 33, 28, 10, 4, BRASS);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...GRN);
  doc.text(customer.tier.toUpperCase(), W - M - 14, 39.5, { align: "center" });

  y = 60;

  // ── CUSTOMER ──
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...GRN);
  doc.text(customer.name, M, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...SLT);
  doc.text("Member: " + customer.memberId + "  |  Since: " + fmtDateUK(customer.memberSince) + "  |  " + customer.email, M, y + 6.5);
  y += 16;

  // ── SUMMARY CARDS ──
  const cards = [
    { l: "TOTAL EARNED", v: customer.totalPointsEarned.toLocaleString("en-GB") + " pts", a: GRN },
    { l: "REDEEMED", v: customer.totalPointsRedeemed.toLocaleString("en-GB") + " pts", a: RD },
    { l: "BALANCE", v: customer.pointsBalance.toLocaleString("en-GB") + " pts", a: EMR },
    { l: "VALUE", v: "\u00A3" + (customer.pointsBalance / 100).toFixed(2), a: BRASS },
  ];
  const cw = (CW - 9) / 4;
  cards.forEach((c, i) => {
    const cx = M + i * (cw + 3);
    rr(cx, y, cw, 26, 3, LG);
    doc.setFillColor(...c.a);
    doc.roundedRect(cx, y, cw, 2.2, 1, 1, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(...SLT);
    doc.text(c.l, cx + cw / 2, y + 11, { align: "center" });
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...GRN);
    doc.text(c.v, cx + cw / 2, y + 20.5, { align: "center" });
  });
  y += 36;

  // ── ACTIVE COUPONS ──
  if (redemptions.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...GRN);
    doc.text("Active Coupon Codes", M, y);
    doc.setDrawColor(...BRASS);
    doc.setLineWidth(0.5);
    doc.line(M, y + 2, M + 40, y + 2);
    y += 8;
    redemptions.forEach((r) => {
      rr(M, y, CW, 12, 2, LG);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(...GRN);
      doc.text(r.couponCode, M + 4, y + 8);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...SLT);
      doc.text(r.reward + "  |  Expires: " + fmtDateUK(r.expiresAt), M + 55, y + 8);
      y += 14;
    });
    y += 3;
  }

  // ── TRANSACTION TABLE ──
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...GRN);
  doc.text("Transaction Ledger", M, y);
  doc.setDrawColor(...BRASS);
  doc.setLineWidth(0.5);
  doc.line(M, y + 2, M + 38, y + 2);
  y += 8;

  const cols = [
    { l: "DATE", x: M, w: 22 },
    { l: "REF", x: M + 22, w: 24 },
    { l: "DESCRIPTION", x: M + 46, w: 56 },
    { l: "STORE", x: M + 102, w: 36 },
    { l: "SPEND", x: M + 138, w: 20 },
    { l: "POINTS", x: M + 158, w: 20 },
  ];
  const rowH = 7.5;

  const drawTH = (atY) => {
    rr(M, atY, CW, 8, 2, GRN);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(...WH);
    cols.forEach((c) => {
      const al = (c.l === "SPEND" || c.l === "POINTS") ? "right" : "left";
      const tx = al === "right" ? c.x + c.w - 2 : c.x + 2;
      doc.text(c.l, tx, atY + 5.5, { align: al });
    });
    return atY + 10;
  };

  y = drawTH(y);

  txns.forEach((txn, idx) => {
    if (y + rowH > H - 22) { doc.addPage(); y = 16; y = drawTH(y); }
    const bg = idx % 2 === 0 ? WH : LG;
    rr(M, y, CW, rowH, 1, bg);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...GRN);
    doc.text(fmtDateUK(txn.date), cols[0].x + 2, y + 5.2);
    doc.setFontSize(6.5);
    doc.setTextColor(...SLT);
    doc.text(txn.id, cols[1].x + 2, y + 5.2);
    doc.setFontSize(7.5);
    doc.setTextColor(...GRN);
    const desc = txn.description.length > 32 ? txn.description.substring(0, 30) + "\u2026" : txn.description;
    doc.text(desc, cols[2].x + 2, y + 5.2);
    doc.setFontSize(7);
    doc.setTextColor(...SLT);
    doc.text(txn.storeLocation, cols[3].x + 2, y + 5.2);
    doc.setFontSize(7.5);
    doc.setTextColor(...SLT);
    doc.text(txn.purchaseAmountGBP > 0 ? "\u00A3" + txn.purchaseAmountGBP.toFixed(2) : "\u2014", cols[4].x + cols[4].w - 2, y + 5.2, { align: "right" });
    const isD = txn.type === "redeemed";
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...(isD ? RD : EMR));
    doc.text((isD ? "" : "+") + txn.points.toLocaleString("en-GB"), cols[5].x + cols[5].w - 2, y + 5.2, { align: "right" });
    y += rowH;
  });

  y += 4;
  if (y + 10 > H - 22) { doc.addPage(); y = 16; }
  rr(M, y, CW, 9, 2, DK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...WH);
  doc.text("NET POINTS THIS PERIOD", M + 4, y + 6.2);
  const net = txns.reduce((s, t) => s + t.points, 0);
  doc.setTextColor(...(net >= 0 ? [134, 239, 172] : [252, 165, 165]));
  doc.setFontSize(10);
  doc.text((net >= 0 ? "+" : "") + net.toLocaleString("en-GB"), W - M - 4, y + 6.2, { align: "right" });

  const tot = doc.internal.getNumberOfPages();
  for (let p = 1; p <= tot; p++) { doc.setPage(p); drawFooter(p, tot); }

  doc.save("Astin_Statement_" + customer.memberId + ".pdf");
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN DASHBOARD COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export default function AstinUKDashboard() {
  const [customer, setCustomer] = useState(INITIAL_CUSTOMER);
  const [txns, setTxns] = useState(INITIAL_TRANSACTIONS);
  const [redemptions, setRedemptions] = useState(INITIAL_REDEMPTIONS);
  const [filter, setFilter] = useState("all");
  const [view, setView] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [syncForm, setSyncForm] = useState({ amount: "", store: ASTIN_STORES[0], desc: "" });
  const [syncing, setSyncing] = useState(false);
  const [redeemingId, setRedeemingId] = useState(null);
  const [couponModal, setCouponModal] = useState(null);

  useEffect(() => { const t = setTimeout(() => setReady(true), 60); return () => clearTimeout(t); }, []);

  const flash = useCallback((msg, dur) => { setToast(msg); setTimeout(() => setToast(null), dur || 3200); }, []);

  const handleSync = useCallback(() => {
    const amt = parseFloat(syncForm.amount);
    if (!amt || amt <= 0) { flash("Please enter a valid purchase amount in \u00A3"); return; }
    setSyncing(true);
    setTimeout(() => {
      const pts = Math.floor(amt * POINTS_PER_POUND);
      const txn = { id: genTxnId(), date: new Date().toISOString(), type: "earned", description: syncForm.desc || ("Purchase at Astin " + syncForm.store), purchaseAmountGBP: amt, points: pts, source: "external_pos", storeLocation: syncForm.store };
      setCustomer((p) => ({ ...p, totalPointsEarned: p.totalPointsEarned + pts, pointsBalance: p.pointsBalance + pts }));
      setTxns((p) => [txn, ...p]);
      setSyncForm({ amount: "", store: ASTIN_STORES[0], desc: "" });
      setSyncing(false);
      flash("+" + pts.toLocaleString("en-GB") + " Astin Points awarded from \u00A3" + amt.toFixed(2) + " purchase");
    }, 700);
  }, [syncForm, flash]);

  const handleRedeem = useCallback((reward) => {
    if (customer.pointsBalance < reward.pointsCost) { flash("Insufficient Astin Points"); return; }
    setRedeemingId(reward.id);
    setTimeout(() => {
      const code = genCoupon();
      const now = new Date();
      const exp = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const rdm = { id: "RDM-UK" + Math.random().toString(36).substring(2, 8).toUpperCase(), couponCode: code, reward: reward.name, pointsCost: reward.pointsCost, discountGBP: reward.discountGBP, createdAt: now.toISOString(), expiresAt: exp.toISOString(), status: "active" };
      const txn = { id: genTxnId(), date: now.toISOString(), type: "redeemed", description: "Redeemed: " + reward.name, purchaseAmountGBP: 0, points: -reward.pointsCost, source: "astin_rewards", storeLocation: "Rewards", couponCode: code };
      setCustomer((p) => ({ ...p, totalPointsRedeemed: p.totalPointsRedeemed + reward.pointsCost, pointsBalance: p.pointsBalance - reward.pointsCost }));
      setTxns((p) => [txn, ...p]);
      setRedemptions((p) => [rdm, ...p]);
      setRedeemingId(null);
      setCouponModal(rdm);
      flash(reward.name + " redeemed! Present the code at any Astin till.");
    }, 900);
  }, [customer.pointsBalance, flash]);

  const handlePDF = useCallback(async () => {
    setPdfBusy(true);
    try { await generateAstinPDF(customer, txns, redemptions); flash("Astin Statement PDF downloaded"); }
    catch (e) { flash("PDF generation failed \u2014 please retry"); }
    finally { setPdfBusy(false); }
  }, [customer, txns, redemptions, flash]);

  const filtered = filter === "all" ? txns : txns.filter((t) => t.type === filter);
  const tierProg = Math.min(100, Math.round((customer.totalPointsEarned / 5000) * 100));
  const balanceGBP = (customer.pointsBalance / 100).toFixed(2);

  // ── COLOURS ──
  const GRN = "#0C2E1E";
  const BRASS = "#B79748";
  const CREAM = "#FAF9F6";
  const LBRASS = "#D4BC7C";

  return (
    <div style={{ minHeight: "100vh", background: CREAM, fontFamily: "'DM Sans',system-ui,sans-serif", color: "#1e293b" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,300&family=Playfair+Display:wght@500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0}
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes toastSlide{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes scaleIn{from{opacity:0;transform:scale(.93)}to{opacity:1;transform:scale(1)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        .fu{animation:fadeUp .45s ease-out both}
        .d1{animation-delay:.05s}.d2{animation-delay:.1s}.d3{animation-delay:.16s}.d4{animation-delay:.22s}.d5{animation-delay:.28s}.d6{animation-delay:.34s}
        .hov{transition:transform .2s,box-shadow .2s}
        .hov:hover{transform:translateY(-3px);box-shadow:0 12px 32px rgba(12,46,30,.1)}
        .toast-a{animation:toastSlide .28s ease-out both}
        .modal-a{animation:scaleIn .3s ease-out both}
        input:focus,select:focus{outline:none;border-color:${BRASS}!important;box-shadow:0 0 0 3px rgba(183,151,72,.12)!important}
        button{font-family:inherit;cursor:pointer}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#c5c0b6;border-radius:3px}
        .txn-row{transition:background .12s}.txn-row:hover{background:rgba(183,151,72,.04)!important}
      `}</style>

      {/* ═══ NAVIGATION ═══ */}
      <nav style={{ background: GRN, padding: "0 28px", display: "flex", justifyContent: "space-between", alignItems: "center", height: 58, borderBottom: "2.5px solid " + BRASS, position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 7 }}>
          <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, fontWeight: 800, color: BRASS, letterSpacing: 3 }}>ASTIN</span>
          <span style={{ fontSize: 8, color: "#6b8f7a", letterSpacing: 4.5, fontWeight: 500 }}>REWARDS \u00B7 UK</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {[{ k: "dashboard", l: "Dashboard" }, { k: "sync", l: "POS Sync" }, { k: "redeem", l: "Redeem at Astin" }].map((t) => (
            <button key={t.k} onClick={() => setView(t.k)} style={{
              background: view === t.k ? "rgba(183,151,72,.14)" : "transparent",
              border: "1px solid " + (view === t.k ? "rgba(183,151,72,.35)" : "transparent"),
              color: view === t.k ? BRASS : "#7d9e8c",
              padding: "6px 17px", borderRadius: 7, fontSize: 12.5, fontWeight: view === t.k ? 600 : 400, transition: "all .2s",
            }}>{t.l}</button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ background: "rgba(183,151,72,.12)", border: "1px solid rgba(183,151,72,.28)", borderRadius: 6, padding: "3px 11px", fontSize: 9.5, color: BRASS, fontWeight: 700, letterSpacing: 1.5 }}>{customer.tier.toUpperCase()}</span>
          <div style={{ width: 33, height: 33, borderRadius: "50%", background: "linear-gradient(135deg," + BRASS + "," + LBRASS + ")", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: GRN, fontSize: 13 }}>A</div>
        </div>
      </nav>

      {/* ═══ MAIN ═══ */}
      <main style={{ maxWidth: 1000, margin: "0 auto", padding: "28px 16px 56px" }}>

        {/* ══════════════ DASHBOARD ══════════════ */}
        {view === "dashboard" && (<>
          {/* Header row */}
          <div className={ready ? "fu d1" : ""} style={{ opacity: ready ? undefined : 0, display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 22, flexWrap: "wrap", gap: 14 }}>
            <div>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 29, fontWeight: 700, color: GRN, marginBottom: 2 }}>Welcome back, Abhi</h1>
              <p style={{ color: "#7d8e85", fontSize: 13 }}>{customer.memberId} &middot; Member since {fmtDateUK(customer.memberSince)}</p>
            </div>
            <button onClick={handlePDF} disabled={pdfBusy} style={{
              display: "inline-flex", alignItems: "center", gap: 9, background: GRN, color: BRASS,
              fontWeight: 600, fontSize: 13, padding: "10px 24px", borderRadius: 9,
              border: "1px solid rgba(183,151,72,.3)", transition: "all .3s", opacity: pdfBusy ? .65 : 1,
            }}>
              {pdfBusy ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation: "spin 1s linear infinite" }}><path d="M21 12a9 9 0 11-6.219-8.56" strokeLinecap="round" /></svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
              )}
              {pdfBusy ? "Generating\u2026" : "Download Astin Statement"}
            </button>
          </div>

          {/* Summary cards */}
          <div className={ready ? "fu d2" : ""} style={{ opacity: ready ? undefined : 0, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12, marginBottom: 18 }}>
            {[
              { label: "Total Earned", val: customer.totalPointsEarned.toLocaleString("en-GB"), sfx: "pts", clr: GRN, bg: "rgba(12,46,30,.04)", bdr: "rgba(12,46,30,.1)" },
              { label: "Redeemed", val: customer.totalPointsRedeemed.toLocaleString("en-GB"), sfx: "pts", clr: "#b91c1c", bg: "rgba(185,28,28,.04)", bdr: "rgba(185,28,28,.12)" },
              { label: "Balance", val: customer.pointsBalance.toLocaleString("en-GB"), sfx: "pts", clr: "#16a34a", bg: "rgba(22,163,74,.05)", bdr: "rgba(22,163,74,.15)" },
              { label: "Balance Value", val: "\u00A3" + balanceGBP, sfx: "", clr: BRASS, bg: "rgba(183,151,72,.06)", bdr: "rgba(183,151,72,.2)" },
            ].map((c) => (
              <div key={c.label} className="hov" style={{ background: c.bg, border: "1px solid " + c.bdr, borderRadius: 12, padding: "18px 16px", position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: c.clr, borderRadius: "12px 12px 0 0" }} />
                <p style={{ fontSize: 10, fontWeight: 500, color: "#8a9e92", letterSpacing: 1.3, textTransform: "uppercase", marginBottom: 7 }}>{c.label}</p>
                <p style={{ fontSize: 26, fontWeight: 700, color: c.clr, lineHeight: 1 }}>{c.val}{c.sfx && <span style={{ fontSize: 11, fontWeight: 500, color: "#94a3b8", marginLeft: 4 }}>{c.sfx}</span>}</p>
              </div>
            ))}
          </div>

          {/* Tier progress */}
          <div className={ready ? "fu d3" : ""} style={{ opacity: ready ? undefined : 0, background: "white", border: "1px solid #e8e5de", borderRadius: 12, padding: "15px 18px", marginBottom: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 7 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: GRN }}>Progress to <span style={{ color: BRASS }}>Diamond</span></span>
              <span style={{ fontSize: 11, color: "#8a9e92" }}>{(5000 - customer.totalPointsEarned).toLocaleString("en-GB")} pts to go</span>
            </div>
            <div style={{ height: 7, borderRadius: 4, background: "#eae8e2", overflow: "hidden" }}>
              <div style={{ height: "100%", borderRadius: 4, width: ready ? tierProg + "%" : "0%", background: "linear-gradient(90deg," + BRASS + "," + LBRASS + ")", transition: "width 1.2s cubic-bezier(.22,1,.36,1)" }} />
            </div>
            <p style={{ fontSize: 10, color: "#94a3b8", marginTop: 4, textAlign: "right" }}>{tierProg}%</p>
          </div>

          {/* Active coupons */}
          {redemptions.length > 0 && (
            <div className={ready ? "fu d4" : ""} style={{ opacity: ready ? undefined : 0, marginBottom: 18 }}>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: GRN, marginBottom: 10 }}>Active Coupon Codes</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 10 }}>
                {redemptions.filter((r) => r.status === "active").slice(0, 4).map((r) => (
                  <div key={r.id} className="hov" style={{ background: "white", border: "1px solid #e8e5de", borderRadius: 11, padding: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                      <div>
                        <p style={{ fontSize: 12.5, fontWeight: 600, color: GRN }}>{r.reward}</p>
                        <p style={{ fontSize: 10.5, color: "#8a9e92" }}>{r.pointsCost} pts &middot; Exp {fmtDateUK(r.expiresAt)}</p>
                      </div>
                      <span style={{ background: "rgba(22,163,74,.08)", color: "#16a34a", fontSize: 9, fontWeight: 600, padding: "2px 7px", borderRadius: 5 }}>ACTIVE</span>
                    </div>
                    <div style={{ background: "#faf9f6", border: "1px dashed #d4cfc5", borderRadius: 7, padding: "8px 0", textAlign: "center" }}>
                      <BarcodeSVG code={r.couponCode} width={210} height={44} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transaction ledger */}
          <div className={ready ? "fu d5" : ""} style={{ opacity: ready ? undefined : 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
              <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: 19, fontWeight: 700, color: GRN }}>Transaction Ledger</h3>
              <div style={{ display: "flex", gap: 5 }}>
                {[{ k: "all", l: "All" }, { k: "earned", l: "Earned" }, { k: "redeemed", l: "Redeemed" }].map((t) => (
                  <button key={t.k} onClick={() => setFilter(t.k)} style={{
                    background: filter === t.k ? "rgba(183,151,72,.1)" : "transparent",
                    border: "1px solid " + (filter === t.k ? BRASS : "#e2dfda"),
                    color: filter === t.k ? "#8a7030" : "#94a3b8",
                    padding: "5px 15px", borderRadius: 7, fontSize: 12, fontWeight: filter === t.k ? 600 : 400, transition: "all .2s",
                  }}>{t.l}</button>
                ))}
              </div>
            </div>
            <div style={{ background: "white", border: "1px solid #e8e5de", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: "88px 94px 1fr 110px 70px 70px", background: GRN, padding: "10px 16px", gap: 4 }}>
                {["Date", "Ref", "Description", "Store", "Spend", "Points"].map((h) => (
                  <span key={h} style={{ fontSize: 10, fontWeight: 600, color: BRASS, letterSpacing: 1, textTransform: "uppercase", textAlign: (h === "Spend" || h === "Points") ? "right" : "left" }}>{h}</span>
                ))}
              </div>
              {filtered.map((txn, idx) => {
                const isD = txn.type === "redeemed";
                return (
                  <div key={txn.id} className="txn-row" style={{
                    display: "grid", gridTemplateColumns: "88px 94px 1fr 110px 70px 70px",
                    padding: "10px 16px", gap: 4,
                    borderBottom: idx < filtered.length - 1 ? "1px solid #f2f0ec" : "none",
                    background: idx % 2 === 0 ? "transparent" : "rgba(245,245,240,.5)",
                  }}>
                    <span style={{ fontSize: 12, color: "#1e293b", fontWeight: 500 }}>{fmtDateUK(txn.date)}</span>
                    <span style={{ fontSize: 10, color: "#94a3b8", fontFamily: "'JetBrains Mono',monospace" }}>{txn.id}</span>
                    <span style={{ fontSize: 12, color: GRN, fontWeight: 500 }}>{txn.description}</span>
                    <span style={{ fontSize: 11, color: "#7d8e85" }}>{txn.storeLocation}</span>
                    <span style={{ fontSize: 12, color: "#64748b", textAlign: "right" }}>{txn.purchaseAmountGBP > 0 ? fmtGBP(txn.purchaseAmountGBP) : "\u2014"}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, textAlign: "right", color: isD ? "#dc2626" : "#16a34a" }}>{isD ? "" : "+"}{txn.points.toLocaleString("en-GB")}</span>
                  </div>
                );
              })}
              {filtered.length === 0 && <div style={{ padding: 32, textAlign: "center", color: "#94a3b8", fontSize: 13 }}>No transactions found.</div>}
            </div>
          </div>

          {/* Net row */}
          <div className={ready ? "fu d6" : ""} style={{ opacity: ready ? undefined : 0, background: GRN, borderRadius: 10, padding: "13px 20px", marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 11.5, fontWeight: 600, color: "#7d9e8c", letterSpacing: .5 }}>NET POINTS THIS PERIOD</span>
            {(() => { const n = txns.reduce((s, t) => s + t.points, 0); return <span style={{ fontSize: 19, fontWeight: 700, color: n >= 0 ? "#86efac" : "#fca5a5" }}>{n >= 0 ? "+" : ""}{n.toLocaleString("en-GB")}</span>; })()}
          </div>
        </>)}

       {/* ══════════════ POS SYNC ══════════════ */}
{view === "sync" && (
  <div className="fu d1" style={{ maxWidth: 560, margin: "0 auto" }}>
    
    <div style={{ textAlign: "center", marginBottom: 24 }}>
      <span
        style={{
          display: "inline-block",
          background: "rgba(183,151,72,.1)",
          border: "1px solid rgba(183,151,72,.22)",
          borderRadius: 7,
          padding: "3px 13px",
          fontSize: 10,
          fontWeight: 600,
          color: BRASS,
          letterSpacing: 1.5,
          marginBottom: 8,
          textTransform: "uppercase",
        }}
      >
        Astin POS Integration
      </span>

      <h2
        style={{
          fontFamily: "'Playfair Display',serif",
          fontSize: 25,
          fontWeight: 700,
          color: GRN,
          marginBottom: 4,
        }}
      >
        Billing Sync
      </h2>

      <p style={{ color: "#7d8e85", fontSize: 13 }}>
        Simulate a purchase to award Astin loyalty points.
      </p>
    </div>

    <div
      style={{
        background: "white",
        border: "1px solid #e8e5de",
        borderRadius: 14,
        padding: 26,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
        
        <div>
          <label
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: GRN,
              display: "block",
              marginBottom: 4,
            }}
          >
            Purchase Amount (£)
          </label>

         <input
  type="number"
  placeholder="e.g. 125.50"
  value={syncForm.amount}
  onChange={(e) => setSyncForm((p) => ({ ...p, amount: e.target.value }))}
  style={{
    width: "100%",
    padding: "10px 13px",
    border: "1px solid #e2dfda",
    borderRadius: 8,
    fontSize: 14,
    fontFamily: "inherit",
    color: "#1e293b",
    background: "#ffffff",
    transition: "all .2s"
  }}
/>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 13 }}>
          
          <div>
            <label
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: GRN,
                display: "block",
                marginBottom: 4,
              }}
            >
              Astin Store
            </label>

            <select
              value={syncForm.store}
              onChange={(e) =>
                setSyncForm((p) => ({ ...p, store: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px 13px",
                border: "1px solid #e2dfda",
                borderRadius: 8,
                fontSize: 13,
                color: GRN,
                background: "white",
              }}
            >
              {ASTIN_STORES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: GRN,
                display: "block",
                marginBottom: 4,
              }}
            >
              Description
            </label>

            <input
              type="text"
              placeholder="e.g. Menswear"
              value={syncForm.desc}
              onChange={(e) =>
                setSyncForm((p) => ({ ...p, desc: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "10px 13px",
                border: "1px solid #e2dfda",
                borderRadius: 8,
                fontSize: 13,
                color: GRN,
              }}
            />
          </div>
        </div>

        {syncForm.amount && parseFloat(syncForm.amount) > 0 && (
          <div
            style={{
              background: "rgba(22,163,74,.05)",
              border: "1px solid rgba(22,163,74,.15)",
              borderRadius: 9,
              padding: "9px 15px",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontSize: 12, color: "#16a34a" }}>
              Astin Points to award:
            </span>

            <span style={{ fontSize: 16, fontWeight: 700, color: "#16a34a" }}>
              +{Math.floor(parseFloat(syncForm.amount) * POINTS_PER_POUND)}
            </span>
          </div>
        )}

        <button
          onClick={handleSync}
          disabled={syncing}
          style={{
            width: "100%",
            padding: "12px",
            borderRadius: 9,
            border: "none",
            background:
              "linear-gradient(135deg," + BRASS + "," + LBRASS + ")",
            color: GRN,
            fontSize: 14,
            fontWeight: 700,
          }}
        >
          {syncing ? "Syncing..." : "Sync Billing & Award Points"}
        </button>
      </div>
    </div>
  </div>
)}

        {/* ══════════════ REDEEM AT ASTIN ══════════════ */}
        {view === "redeem" && (
          <div className="fu d1">
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <span style={{ display: "inline-block", background: "rgba(22,163,74,.06)", border: "1px solid rgba(22,163,74,.16)", borderRadius: 7, padding: "3px 13px", fontSize: 10, fontWeight: 600, color: "#16a34a", letterSpacing: 1.5, marginBottom: 8, textTransform: "uppercase" }}>In-Store Redemption</span>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 25, fontWeight: 700, color: GRN, marginBottom: 4 }}>Redeem at Astin</h2>
              <p style={{ color: "#7d8e85", fontSize: 13 }}>Your balance: <span style={{ color: "#16a34a", fontWeight: 700 }}>{customer.pointsBalance.toLocaleString("en-GB")} pts</span> (<span style={{ color: BRASS, fontWeight: 600 }}>\u00A3{balanceGBP} value</span>) &middot; 100 pts = \u00A31</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(265px,1fr))", gap: 12, marginBottom: 24 }}>
              {REWARDS_CATALOG.map((rw) => {
                const ok = customer.pointsBalance >= rw.pointsCost;
                const busy = redeemingId === rw.id;
                return (
                  <div key={rw.id} className="hov" style={{ background: "white", border: "1px solid #e8e5de", borderRadius: 13, padding: 18, opacity: ok ? 1 : .5, transition: "all .25s" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                      <div>
                        <span style={{ fontSize: 26, display: "block", marginBottom: 5 }}>{rw.icon}</span>
                        <p style={{ fontSize: 14, fontWeight: 600, color: GRN }}>{rw.name}</p>
                        <p style={{ fontSize: 11.5, color: "#7d8e85", marginTop: 2 }}><span style={{ fontWeight: 700, color: BRASS }}>{rw.pointsCost.toLocaleString("en-GB")}</span> Astin Points</p>
                      </div>
                      <span style={{
                        background: rw.cat === "discount" ? "rgba(183,151,72,.08)" : rw.cat === "premium" ? "rgba(12,46,30,.06)" : rw.cat === "perk" ? "rgba(219,39,119,.06)" : "rgba(37,99,235,.06)",
                        color: rw.cat === "discount" ? "#8a7030" : rw.cat === "premium" ? GRN : rw.cat === "perk" ? "#be185d" : "#2563eb",
                        fontSize: 9, fontWeight: 600, padding: "2px 7px", borderRadius: 5, textTransform: "uppercase", letterSpacing: .5,
                      }}>{rw.cat}</span>
                    </div>
                    <button onClick={() => handleRedeem(rw)} disabled={!ok || busy} style={{
                      width: "100%", padding: "9px", borderRadius: 8,
                      border: ok ? "none" : "1px solid #e2dfda",
                      background: busy ? "#94a3b8" : ok ? GRN : "transparent",
                      color: ok ? BRASS : "#94a3b8",
                      fontSize: 12.5, fontWeight: 600, transition: "all .3s",
                    }}>{busy ? "Redeeming\u2026" : ok ? "Redeem Now" : "Not Enough Points"}</button>
                  </div>
                );
              })}
            </div>
            {/* Active coupons list */}
            {redemptions.length > 0 && (
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: GRN, marginBottom: 12 }}>Your Active Coupons</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {redemptions.filter((r) => r.status === "active").map((r) => (
                    <div key={r.id} className="hov" style={{ background: "white", border: "1px solid #e8e5de", borderRadius: 13, padding: 18 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
                        <div>
                          <p style={{ fontSize: 14, fontWeight: 600, color: GRN }}>{r.reward}</p>
                          <p style={{ fontSize: 11, color: "#7d8e85" }}>{r.pointsCost} pts &middot; Issued {fmtDateUK(r.createdAt)} &middot; Expires {fmtDateUK(r.expiresAt)}</p>
                        </div>
                        <span style={{ background: "rgba(22,163,74,.07)", color: "#16a34a", fontSize: 9.5, fontWeight: 600, padding: "3px 9px", borderRadius: 5 }}>ACTIVE</span>
                      </div>
                      <div style={{ background: "#faf9f6", border: "2px dashed #d4cfc5", borderRadius: 9, padding: "14px 0", textAlign: "center" }}>
                        <p style={{ fontSize: 9, color: "#94a3b8", marginBottom: 7, textTransform: "uppercase", letterSpacing: 2, fontWeight: 600 }}>Present to Astin till operator</p>
                        <BarcodeSVG code={r.couponCode} width={250} height={52} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ═══ COUPON MODAL ═══ */}
      {couponModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(12,46,30,.55)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 18 }} onClick={() => setCouponModal(null)}>
          <div className="modal-a" onClick={(e) => e.stopPropagation()} style={{ background: "white", borderRadius: 18, padding: 30, maxWidth: 390, width: "100%", textAlign: "center", boxShadow: "0 20px 56px rgba(0,0,0,.18)" }}>
            <div style={{ width: 52, height: 52, borderRadius: "50%", background: "linear-gradient(135deg,rgba(22,163,74,.1),rgba(22,163,74,.2))", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", fontSize: 24, color: "#16a34a" }}>{"\u2713"}</div>
            <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: 21, fontWeight: 700, color: GRN, marginBottom: 3 }}>Reward Redeemed!</h3>
            <p style={{ color: "#7d8e85", fontSize: 12.5, marginBottom: 18 }}>{couponModal.reward} &middot; {couponModal.pointsCost} pts</p>
            <div style={{ background: "#faf9f6", border: "2px dashed " + BRASS, borderRadius: 11, padding: "18px 0", marginBottom: 18 }}>
              <p style={{ fontSize: 9, color: "#94a3b8", marginBottom: 9, textTransform: "uppercase", letterSpacing: 2, fontWeight: 600 }}>Your Astin Coupon Code</p>
              <BarcodeSVG code={couponModal.couponCode} width={240} height={54} />
              <p style={{ fontSize: 10, color: "#7d8e85", marginTop: 9 }}>Valid until {fmtDateUK(couponModal.expiresAt)}</p>
            </div>
            <p style={{ fontSize: 11, color: "#7d8e85", marginBottom: 16 }}>Present this barcode at any Astin store till</p>
            <button onClick={() => setCouponModal(null)} style={{ width: "100%", padding: 11, borderRadius: 9, border: "none", background: GRN, color: BRASS, fontSize: 13.5, fontWeight: 600 }}>Done</button>
          </div>
        </div>
      )}

      {/* ═══ TOAST ═══ */}
      {toast && (
        <div className="toast-a" style={{
          position: "fixed", bottom: 22, left: "50%", transform: "translateX(-50%)",
          background: GRN, color: BRASS, padding: "10px 24px",
          borderRadius: 10, fontSize: 13, fontWeight: 600,
          border: "1px solid rgba(183,151,72,.28)", boxShadow: "0 10px 32px rgba(0,0,0,.2)", zIndex: 110, whiteSpace: "nowrap",
        }}>{toast}</div>
      )}
    </div>
  );
}
