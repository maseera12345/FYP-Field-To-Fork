// In-memory platform data for the ADMIN dashboard (replace with real API later).
// Generated with a fixed seed so charts look the same on every refresh.
import { ADMIN_ACCOUNT } from "../modules/admin/config/adminAccount";
import { DAY, dayKey } from "../modules/admin/utils/time";

export const delay = (ms = 280) => new Promise((r) => setTimeout(r, ms));

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(20261205);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (a, b) => Math.floor(a + rand() * (b - a + 1));
const iso = (ms) => new Date(ms).toISOString();
const now = Date.now();
let seq = 5000;
export const nextId = (p) => `${p}${++seq}`;

export const CITIES = [
  ["Lahore", "Punjab"], ["Faisalabad", "Punjab"], ["Multan", "Punjab"], ["Gujranwala", "Punjab"], ["Sargodha", "Punjab"],
  ["Islamabad", "Islamabad"], ["Karachi", "Sindh"], ["Hyderabad", "Sindh"], ["Peshawar", "KPK"], ["Mardan", "KPK"], ["Quetta", "Balochistan"],
];
export const CATEGORIES = ["wheat", "rice", "maize", "cotton", "vegetables", "fruits", "other"];
export const MARKETS = ["Lahore", "Faisalabad", "Multan", "Karachi", "Peshawar", "Quetta"];
export const MANDI_CROPS = [
  { name: "Wheat", unit: "40 kg", base: 3900 }, { name: "Rice (Basmati)", unit: "40 kg", base: 11500 }, { name: "Rice (IRRI)", unit: "40 kg", base: 5200 },
  { name: "Maize", unit: "40 kg", base: 2650 }, { name: "Cotton (Phutti)", unit: "40 kg", base: 8600 }, { name: "Sugarcane", unit: "40 kg", base: 450 },
  { name: "Tomato", unit: "kg", base: 115 }, { name: "Onion", unit: "kg", base: 64 }, { name: "Potato", unit: "kg", base: 45 },
  { name: "Mango (Sindhri)", unit: "kg", base: 132 }, { name: "Kinnow", unit: "kg", base: 195 },
];
const DISEASES = ["Leaf blight", "Powdery mildew", "Wheat rust", "Bacterial spot", "Early blight", "Healthy crop"];

const FARMER_NAMES = ["Muhammad Aslam", "Gul Zaman", "Imran Khan", "Syed Ali Raza", "Rana Tariq", "Haji Bashir Ahmed", "Zafar Iqbal", "Abdul Rehman", "Nasir Mehmood", "Shahid Hussain", "Liaqat Ali", "Fazal Karim", "Mushtaq Ahmed", "Riaz Hussain", "Javed Akhtar", "Khalid Mehmood"];
const BUYER_NAMES = ["Ali Traders", "Fresh Mart", "Hassan Foods", "Green Basket", "City Grocers", "Punjab Agro Stores", "Karachi Fresh Hub", "Madina Dry Fruits", "Kisan Wholesale", "Al-Noor Mart", "Metro Produce", "Sunrise Foods", "Bilal Traders", "Capital Fresh", "Zaitoon Foods", "Lahore Mandi Co"];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");
function makeUsers(names, role, deactivated) {
  return names.map((name, i) => {
    const [city, province] = pick(CITIES);
    const joinedDays = i < 3 ? between(0, 6) : between(3, 150);
    return {
      id: `u_${role[0]}${String(i + 1).padStart(2, "0")}`, role, name,
      email: `${slug(name)}@example.pk`, phone: `03${between(0, 4)}${between(1000000, 9999999)}`,
      city, province, status: deactivated.includes(i) ? "deactivated" : "active", isEmailVerified: true,
      createdAt: iso(now - joinedDays * DAY - between(0, 80000000)), lastLoginAt: iso(now - between(0, 20) * DAY - between(0, 60000000)),
    };
  });
}
const users = [...makeUsers(FARMER_NAMES, "farmer", [4, 11]), ...makeUsers(BUYER_NAMES, "buyer", [7])];
const farmers = users.filter((u) => u.role === "farmer");
const buyers = users.filter((u) => u.role === "buyer");

const CATALOG = [
  ["Basmati Rice (Super Kernel)", "rice", "maund", 11500], ["Wheat (Sehar-2006)", "wheat", "maund", 3900], ["Cotton (Phutti)", "cotton", "maund", 8800],
  ["Yellow Maize", "maize", "maund", 2650], ["Tomatoes", "vegetables", "kg", 110], ["Red Onions", "vegetables", "kg", 62], ["Potatoes (Sante)", "vegetables", "kg", 44],
  ["Sindhri Mangoes", "fruits", "kg", 135], ["Kinnow", "fruits", "kg", 190], ["Green Chilli", "vegetables", "kg", 120], ["Pomegranate", "fruits", "kg", 170],
  ["Cauliflower", "vegetables", "kg", 70], ["Garlic", "vegetables", "kg", 310], ["Sugarcane", "other", "maund", 450],
];
const REPORT_REASONS = ["Price looks unrealistic", "Photo does not match the crop", "Duplicate listing", "Misleading description"];
const HIDDEN_REASONS = ["Photo does not match the crop", "Price far above mandi rate", "Duplicate of another listing"];
const listings = Array.from({ length: 28 }, (_, i) => {
  const [name, category, unit, price] = CATALOG[i % CATALOG.length];
  const f = farmers[(i * 3 + 1) % farmers.length];
  const status = i % 7 === 0 ? "pending" : [5, 13, 20].includes(i) ? "hidden" : "active";
  const reported = [2, 9, 16, 23].includes(i);
  return {
    id: `l${String(i + 1).padStart(2, "0")}`, name, category, unit,
    pricePerUnit: Math.round(price * (0.92 + rand() * 0.2)), quantity: unit === "kg" ? between(100, 3000) : between(20, 400),
    farmerId: f.id, farmerName: f.name, location: `${f.city}, ${f.province}`, status,
    createdAt: iso(now - (status === "pending" ? between(0, 3) : between(2, 100)) * DAY - between(0, 70000000)),
    reportCount: reported ? between(1, 4) : 0, reportReason: reported ? pick(REPORT_REASONS) : "",
    moderationNote: status === "hidden" ? HIDDEN_REASONS[[5, 13, 20].indexOf(i)] : "",
  };
});

const STAGES = ["pending", "confirmed", "shipped", "delivered"];
const orders = Array.from({ length: 90 }, (_, i) => {
  const roll = rand();
  const status = roll < 0.45 ? "delivered" : roll < 0.55 ? "shipped" : roll < 0.67 ? "confirmed" : roll < 0.82 ? "pending" : roll < 0.92 ? "cancelled" : "rejected";
  const l = pick(listings);
  const qty = l.unit === "kg" ? between(50, 600) : between(5, 60);
  const created = now - between(0, 89) * DAY - between(0, 80000000);
  const path = status === "cancelled" || status === "rejected" ? ["pending", status] : STAGES.slice(0, STAGES.indexOf(status) + 1);
  return {
    id: `o${i + 1}`, status, createdAt: iso(created), buyer: pick(buyers), farmer: farmers.find((f) => f.id === l.farmerId),
    items: [{ name: l.name, quantity: qty, unit: l.unit, unitPrice: l.pricePerUnit }], totalAmount: qty * l.pricePerUnit,
    paymentStatus: status === "delivered" ? "paid" : status === "cancelled" || status === "rejected" ? "cancelled" : "cod_pending",
    timeline: path.map((s, k) => ({ status: s, at: iso(created + k * between(8, 30) * 3600000) })),
  };
}).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map((o, i) => ({ ...o, orderNumber: `F2F-${2090 - i}` }));

const mandi = [];
MANDI_CROPS.forEach((c) => MARKETS.forEach((m) => {
  if (rand() < 0.14) return;
  const price = Math.round((c.base * (0.93 + rand() * 0.15)) / (c.base > 1000 ? 5 : 1)) * (c.base > 1000 ? 5 : 1);
  const age = rand() < 0.88 ? 0 : between(2, 4);
  mandi.push({
    id: `m_${mandi.length + 1}`, crop: c.name, market: m, unit: c.unit, price,
    previousPrice: Math.round(price * (0.95 + rand() * 0.1)), date: dayKey(now - age * DAY),
    updatedBy: rand() < 0.5 ? "Data feed" : ADMIN_ACCOUNT.name, updatedAt: iso(now - age * DAY - between(0, 40000000)),
  });
}));

const disease = Array.from({ length: 120 }, (_, i) => {
  const t = now - (119 - i) * DAY;
  const weekday = new Date(t).getDay();
  const total = between(5, 18) + (weekday === 0 || weekday === 6 ? 4 : 0) + Math.floor(i / 12);
  const byDisease = {};
  DISEASES.forEach((d) => (byDisease[d] = 0));
  for (let k = 0; k < total; k++) byDisease[pick(DISEASES)]++;
  return { date: dayKey(t), total, byDisease };
});

const AUDIT = [["USER LOGIN", "users"], ["REGISTER USER", "users"], ["CREATE LISTING", "crops"], ["PLACE ORDER", "orders"], ["UPDATE ORDER STATUS", "orders"], ["DISEASE SCAN", "predictions"], ["ADD MANDI PRICE", "mandi_prices"]];
const logs = Array.from({ length: 70 }, (_, i) => {
  const [action, entity] = pick(AUDIT);
  const actor = entity === "orders" && action === "PLACE ORDER" ? pick(buyers) : pick(users);
  return {
    id: `a${i + 1}`, userId: actor.id, actorName: actor.name, action, entity, entityId: `${entity.slice(0, 3)}_${between(100, 999)}`,
    ipAddress: `${between(39, 203)}.${between(0, 255)}.${between(0, 255)}.${between(1, 254)}`, note: "", createdAt: iso(now - between(0, 30) * DAY - between(0, 80000000)),
  };
});
[["SUSPEND USER", "users", 14], ["HIDE LISTING", "crops", 11], ["ADD MANDI PRICE", "mandi_prices", 6], ["GENERATE REPORT", "reports", 3]].forEach(([action, entity, days]) =>
  logs.push({ id: nextId("a"), userId: "admin-root", actorName: ADMIN_ACCOUNT.name, action, entity, entityId: `${entity.slice(0, 3)}_${between(100, 999)}`, ipAddress: "127.0.0.1", note: "", createdAt: iso(now - days * DAY) })
);
logs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

export const db = {
  users, listings, orders, mandi, disease, logs, reports: [],
  notifications: [
    { id: "an1", type: "listing", title: "New listings need review", body: "Several listings are waiting for approval.", read: false, at: iso(now - 3600000) },
    { id: "an2", type: "report", title: "A listing was reported", body: "Buyers reported a listing for a misleading description.", read: false, at: iso(now - 7 * 3600000) },
    { id: "an3", type: "user", title: "New farmers joined", body: "3 new accounts were created in the last week.", read: true, at: iso(now - 2 * DAY) },
    { id: "an4", type: "price", title: "Mandi prices are getting old", body: "Some markets have no price for today.", read: true, at: iso(now - 3 * DAY) },
  ],
};

/** Records an admin action in the activity log (FR-4.1: every admin action is logged). */
export function log(action, entity, entityId, note = "") {
  db.logs.unshift({ id: nextId("a"), userId: "admin-root", actorName: ADMIN_ACCOUNT.name, action, entity, entityId, ipAddress: "127.0.0.1", note, createdAt: new Date().toISOString() });
}
