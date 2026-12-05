// Admin data layer. Today: mock store. Later: replace each body with apiRequest(...)
// (planned endpoints are in the comments); pages do not change.
import { db, delay, log, nextId, MANDI_CROPS, MARKETS } from "../../../mocks/adminStore";
import { DAY, dayKey, endOfDay, lastDays, startOfDay } from "../utils/time";

const ms = (iso) => new Date(iso).getTime();
const pct = (cur, prev) => (prev === 0 ? (cur > 0 ? 100 : 0) : Math.round(((cur - prev) / prev) * 100));
const counted = (o) => !["cancelled", "rejected"].includes(o.status);

// ---------------------------------------------------------------- analytics (UC-4.4 / FR-4.4)
// GET /admin/analytics?days=30
function compute(days) {
  const labels = lastDays(days);
  const start = startOfDay(labels[0]);
  const prevStart = start - days * DAY;
  const inRange = (iso) => ms(iso) >= start;
  const inPrev = (iso) => ms(iso) >= prevStart && ms(iso) < start;
  const idx = Object.fromEntries(labels.map((l, i) => [l, i]));
  const zeros = () => labels.map(() => 0);

  const registrations = zeros(), orderCount = zeros(), orderValue = zeros(), scans = zeros();
  db.users.forEach((u) => { const i = idx[dayKey(ms(u.createdAt))]; if (i !== undefined) registrations[i]++; });
  db.orders.forEach((o) => { const i = idx[dayKey(ms(o.createdAt))]; if (i !== undefined) { orderCount[i]++; if (counted(o)) orderValue[i] += o.totalAmount; } });
  db.disease.forEach((d) => { const i = idx[d.date]; if (i !== undefined) scans[i] = d.total; });

  const ordersIn = db.orders.filter((o) => inRange(o.createdAt));
  const ordersPrev = db.orders.filter((o) => inPrev(o.createdAt));
  const ordersByStatus = ["pending", "confirmed", "shipped", "delivered", "cancelled", "rejected"].map((s) => ({ status: s, value: ordersIn.filter((o) => o.status === s).length }));
  const diseaseTotals = {};
  db.disease.filter((d) => idx[d.date] !== undefined).forEach((d) => Object.entries(d.byDisease).forEach(([k, v]) => (diseaseTotals[k] = (diseaseTotals[k] || 0) + v)));
  const deliveredValue = ordersIn.filter((o) => o.status === "delivered").reduce((s, o) => s + o.totalAmount, 0);
  const deliveredPrev = ordersPrev.filter((o) => o.status === "delivered").reduce((s, o) => s + o.totalAmount, 0);
  const newUsers = db.users.filter((u) => inRange(u.createdAt)).length;
  const newUsersPrev = db.users.filter((u) => inPrev(u.createdAt)).length;
  const scanTotal = scans.reduce((a, b) => a + b, 0);

  return {
    days, labels, registrations, orderCount, orderValue, scans,
    usersByRole: [
      { label: "Farmers", value: db.users.filter((u) => u.role === "farmer").length },
      { label: "Buyers", value: db.users.filter((u) => u.role === "buyer").length },
    ],
    listingsByStatus: ["active", "pending", "hidden"].map((s) => ({ status: s, value: db.listings.filter((l) => l.status === s).length })),
    ordersByStatus, topDiseases: Object.entries(diseaseTotals).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value),
    totals: {
      users: db.users.length, activeListings: db.listings.filter((l) => l.status === "active").length,
      orders: ordersIn.length, ordersDelta: pct(ordersIn.length, ordersPrev.length),
      deliveredValue, valueDelta: pct(deliveredValue, deliveredPrev),
      newUsers, newUsersDelta: pct(newUsers, newUsersPrev),
      inProgress: db.orders.filter((o) => ["pending", "confirmed", "shipped"].includes(o.status)).length,
      scans: scanTotal,
    },
    isEmpty: ordersIn.length === 0 && newUsers === 0 && scanTotal === 0,
  };
}

export async function getAnalytics(days = 30) { await delay(); return compute(days); }

// ---------------------------------------------------------------- overview
export async function getOverview(days = 30) {
  await delay();
  const staleBefore = dayKey(Date.now() - 2 * DAY);
  return {
    analytics: compute(days),
    queue: {
      pendingListings: db.listings.filter((l) => l.status === "pending").length,
      reportedListings: db.listings.filter((l) => l.reportCount > 0 && l.status !== "hidden").length,
      deactivatedFarmers: db.users.filter((u) => u.role === "farmer" && u.status === "deactivated").length,
      deactivatedBuyers: db.users.filter((u) => u.role === "buyer" && u.status === "deactivated").length,
      stalePrices: db.mandi.filter((m) => m.date < staleBefore).length,
    },
    recentLogs: db.logs.slice(0, 7),
  };
}

// ---------------------------------------------------------------- users (UC-4.1 / FR-4.1)
// GET /admin/users?role=, GET /admin/users/:id, PATCH /admin/users/:id/status, DELETE /admin/users/:id
export async function listUsers(role) { await delay(); return db.users.filter((u) => u.role === role); }
export async function getUserDetails(id) {
  await delay(150);
  const user = db.users.find((u) => u.id === id);
  if (!user) throw new Error("This user no longer exists.");
  const mine = user.role === "farmer" ? db.orders.filter((o) => o.farmer.id === id) : db.orders.filter((o) => o.buyer.id === id);
  return {
    user,
    stats: user.role === "farmer"
      ? { listings: db.listings.filter((l) => l.farmerId === id && l.status !== "removed").length, orders: mine.length, value: mine.filter((o) => o.status === "delivered").reduce((s, o) => s + o.totalAmount, 0) }
      : { orders: mine.length, active: mine.filter((o) => ["pending", "confirmed", "shipped"].includes(o.status)).length, value: mine.filter((o) => o.status === "delivered").reduce((s, o) => s + o.totalAmount, 0) },
    activity: db.logs.filter((l) => l.userId === id).slice(0, 5),
  };
}
export async function setUserStatus(id, status) {
  await delay(350);
  const u = db.users.find((x) => x.id === id);
  if (!u) throw new Error("This user no longer exists.");
  u.status = status;
  log(status === "deactivated" ? "SUSPEND USER" : "ACTIVATE USER", "users", id, u.name);
  return { ...u };
}
export async function deleteUser(id) {
  await delay(400);
  const i = db.users.findIndex((x) => x.id === id);
  if (i < 0) throw new Error("This user no longer exists.");
  const [u] = db.users.splice(i, 1);
  db.listings = db.listings.filter((l) => l.farmerId !== id); // their listings go with the account
  log("DELETE USER", "users", id, u.name);
  return u;
}

// ---------------------------------------------------------------- listings (UC-4.2 / FR-4.2)
// GET /admin/listings, PATCH /admin/listings/:id/moderate { action, reason }
export async function listListings() { await delay(); return [...db.listings]; }
export async function moderateListing(id, action, reason = "") {
  await delay(400);
  const l = db.listings.find((x) => x.id === id);
  if (!l) throw new Error("This listing was already removed by the farmer.");
  if (action === "approve" || action === "restore") { l.status = "active"; l.moderationNote = ""; l.reportCount = 0; l.reportReason = ""; }
  if (action === "hide") { l.status = "hidden"; l.moderationNote = reason; }
  if (action === "remove") db.listings = db.listings.filter((x) => x.id !== id);
  log({ approve: "APPROVE LISTING", restore: "RESTORE LISTING", hide: "HIDE LISTING", remove: "REMOVE LISTING" }[action], "crops", id, reason || l.name);
  return { listing: { ...l }, farmerNotified: true }; // farmer gets an in-app notification
}

// ---------------------------------------------------------------- orders (monitoring)
export async function listOrders() { await delay(); return [...db.orders]; }

// ---------------------------------------------------------------- mandi prices (UC-4.3 / FR-4.3)
// GET /admin/mandi-prices, POST /admin/mandi-prices, PATCH /:id, DELETE /:id, POST /admin/mandi-prices/upload
export async function listMandiPrices() { await delay(); return [...db.mandi].sort((a, b) => (b.date + b.crop).localeCompare(a.date + a.crop)); }

function checkRow({ crop, market, date, price }) {
  const errs = [];
  const c = MANDI_CROPS.find((x) => x.name.toLowerCase() === String(crop).trim().toLowerCase());
  if (!c) errs.push(`Unknown crop "${crop}"`);
  if (!MARKETS.some((m) => m.toLowerCase() === String(market).trim().toLowerCase())) errs.push(`Unknown market "${market}"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(new Date(date).getTime())) errs.push("Date must be YYYY-MM-DD");
  else if (date > dayKey(Date.now())) errs.push("Date cannot be in the future");
  const p = Number(price);
  if (!(p > 0)) errs.push("Price must be a number above 0");
  else if (c && (p < c.base * 0.3 || p > c.base * 3)) errs.push(`Price looks wrong for ${c.name} (expected about Rs ${Math.round(c.base * 0.3)} to ${c.base * 3})`);
  return { errs, crop: c?.name, market: MARKETS.find((m) => m.toLowerCase() === String(market).trim().toLowerCase()), unit: c?.unit, price: p, date };
}

/** Validates CSV text (header: crop,market,date,price). Any error rejects the whole file. */
export function validateMandiCsv(rows) {
  const [head = [], ...body] = rows;
  const cols = head.map((h) => h.toLowerCase());
  const need = ["crop", "market", "date", "price"];
  if (need.some((n) => !cols.includes(n))) return { valid: [], errors: [{ row: 1, message: `Header must contain: ${need.join(", ")}` }] };
  const errors = [], valid = [];
  body.forEach((r, i) => {
    const rec = Object.fromEntries(need.map((n) => [n, r[cols.indexOf(n)] ?? ""]));
    const res = checkRow(rec);
    if (res.errs.length) errors.push({ row: i + 2, message: res.errs.join("; ") });
    else valid.push(res);
  });
  if (body.length === 0) errors.push({ row: 2, message: "The file has no data rows" });
  return { valid, errors };
}

function upsert(res) {
  const existing = db.mandi.find((m) => m.crop === res.crop && m.market === res.market && m.date === res.date);
  if (existing) { existing.previousPrice = existing.price; existing.price = res.price; existing.updatedAt = new Date().toISOString(); existing.updatedBy = "Admin"; return "updated"; }
  const last = db.mandi.filter((m) => m.crop === res.crop && m.market === res.market).sort((a, b) => b.date.localeCompare(a.date))[0];
  db.mandi.unshift({ id: nextId("m_"), crop: res.crop, market: res.market, unit: res.unit, price: res.price, previousPrice: last?.price ?? res.price, date: res.date, updatedBy: "Admin", updatedAt: new Date().toISOString() });
  return "added";
}
export async function saveMandiPrice(form, id) {
  await delay(400);
  const res = checkRow(form);
  if (res.errs.length) throw new Error(res.errs[0]);
  if (id) {
    const m = db.mandi.find((x) => x.id === id);
    if (!m) throw new Error("This price record no longer exists.");
    Object.assign(m, { previousPrice: m.price, price: res.price, crop: res.crop, market: res.market, date: res.date, unit: res.unit, updatedAt: new Date().toISOString(), updatedBy: "Admin" });
    log("UPDATE MANDI PRICE", "mandi_prices", id, `${res.crop} / ${res.market}`);
    return { alertsEvaluated: true };
  }
  if (db.mandi.some((m) => m.crop === res.crop && m.market === res.market && m.date === res.date)) throw new Error("A price for this crop, market and date already exists. Edit that record instead.");
  upsert(res);
  log("ADD MANDI PRICE", "mandi_prices", `${res.crop}`, `${res.market} ${res.date}`);
  return { alertsEvaluated: true };
}
export async function importMandiPrices(valid) {
  await delay(600);
  const result = valid.map(upsert);
  log("IMPORT MANDI PRICES", "mandi_prices", "csv", `${valid.length} rows`);
  return { added: result.filter((r) => r === "added").length, updated: result.filter((r) => r === "updated").length, alertsEvaluated: true };
}
export async function deleteMandiPrice(id) {
  await delay(300);
  const m = db.mandi.find((x) => x.id === id);
  if (!m) throw new Error("This price record no longer exists.");
  db.mandi = db.mandi.filter((x) => x.id !== id);
  log("DELETE MANDI PRICE", "mandi_prices", id, `${m.crop} / ${m.market}`);
}

// ---------------------------------------------------------------- reports (UC-4.5 / FR-4.5)
// POST /admin/reports { from, to }
export async function generateReport({ from, to }) {
  await delay(300);
  if (!from || !to) throw new Error("Choose both dates.");
  if (from > to) throw new Error("The start date must be before the end date.");
  const s = startOfDay(from), e = endOfDay(to);
  const within = (iso) => ms(iso) >= s && ms(iso) <= e;
  const users = db.users.filter((u) => within(u.createdAt));
  const orders = db.orders.filter((o) => within(o.createdAt));
  const listings = db.listings.filter((l) => within(l.createdAt));
  const days = [];
  for (let t = s; t <= e && days.length < 366; t += DAY) days.push(dayKey(t));
  const daily = days.map((d) => {
    const os = orders.filter((o) => dayKey(ms(o.createdAt)) === d);
    return { date: d, newUsers: users.filter((u) => dayKey(ms(u.createdAt)) === d).length, orders: os.length, value: os.filter(counted).reduce((a, o) => a + o.totalAmount, 0), scans: db.disease.find((x) => x.date === d)?.total ?? 0 };
  });
  const scans = daily.reduce((a, d) => a + d.scans, 0);
  const report = {
    id: nextId("r"), from, to, generatedAt: new Date().toISOString(),
    summary: {
      newFarmers: users.filter((u) => u.role === "farmer").length, newBuyers: users.filter((u) => u.role === "buyer").length,
      listingsCreated: listings.length, orders: orders.length,
      byStatus: ["pending", "confirmed", "shipped", "delivered", "cancelled", "rejected"].map((st) => ({ status: st, value: orders.filter((o) => o.status === st).length })),
      completedValue: orders.filter((o) => o.status === "delivered").reduce((a, o) => a + o.totalAmount, 0),
      scans, priceUpdates: db.mandi.filter((m) => within(m.updatedAt)).length, adminActions: db.logs.filter((l) => l.userId === "admin-root" && within(l.createdAt)).length,
    },
    daily,
  };
  report.isEmpty = report.summary.newFarmers + report.summary.newBuyers + report.summary.listingsCreated + report.summary.orders + report.summary.scans + report.summary.priceUpdates === 0;
  db.reports.unshift(report);
  log("GENERATE REPORT", "reports", report.id, `${from} to ${to}`);
  return report;
}
export async function listReports() { await delay(100); return [...db.reports]; }

// ---------------------------------------------------------------- activity log + notifications
// GET /admin/activity-logs
export async function listLogs() { await delay(); return [...db.logs]; }
export async function listAdminNotifications() { await delay(150); return [...db.notifications]; }
export async function markAdminNotifications(id) { db.notifications.filter((n) => !id || n.id === id).forEach((n) => (n.read = true)); }
