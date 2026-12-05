// Farmer data layer. Today: mock store. Later: swap each body for apiRequest(...)
// (the planned endpoints are listed in the comments), pages do not change.
import { db, delay, nextId, transitionOrder, FARMER_ID } from "../../../mocks/store";

const mine = (list) => list.filter((x) => x.farmerId === FARMER_ID);
const ACTIVE_ORDER = ["pending", "confirmed", "shipped"];
export const stockState = (c) => (c.quantityAvailable <= 0 ? "out_of_stock" : c.quantityAvailable <= c.lowStockAt ? "low" : "in_stock");

export const NEXT_STATUS = { pending: ["confirmed", "rejected"], confirmed: ["shipped"], shipped: ["delivered"] };

// GET /orders/incoming + /crops/mine + /inventory/alerts
export async function getOverview() {
  await delay();
  const orders = mine(db.orders);
  const crops = mine(db.crops);
  const revenue = orders.filter((o) => o.status === "delivered").reduce((s, o) => s + o.totalAmount, 0);
  return {
    activeListings: crops.filter((c) => c.status === "active").length,
    pendingOrders: orders.filter((o) => o.status === "pending").length,
    revenue,
    lowStock: crops.filter((c) => ["low", "out_of_stock"].includes(stockState(c))),
    recentOrders: [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    unreadNotifications: db.notifications.filter((n) => n.audience === "farmer" && !n.read).length,
  };
}

// GET /crops/mine
export async function listCrops() { await delay(); return mine(db.crops); }
export async function getCrop(id) {
  await delay(150);
  const crop = db.crops.find((c) => c.id === id);
  if (!crop) throw new Error("Crop not found");
  return crop;
}
// POST /crops (multipart) | PATCH /crops/:id
export async function saveCrop(data, id) {
  await delay(400);
  if (id) {
    const i = db.crops.findIndex((c) => c.id === id);
    db.crops[i] = { ...db.crops[i], ...data };
    return db.crops[i];
  }
  const crop = { id: nextId("c"), farmerId: FARMER_ID, farmerName: "Demo Farmer", isApproved: false, lowStockAt: 10, status: "active", ...data };
  db.crops.unshift(crop);
  return crop;
}
export async function setCropStatus(id, status) {
  await delay(150);
  const crop = db.crops.find((c) => c.id === id);
  crop.status = status;
  return crop;
}
// DELETE /crops/:id (blocked while orders are active, see UC-3.1)
export async function deleteCrop(id) {
  await delay(300);
  const blocked = db.orders.some((o) => ACTIVE_ORDER.includes(o.status) && o.items.some((it) => it.cropId === id));
  if (blocked) throw new Error("This listing has active orders. Complete or cancel them first.");
  db.crops = db.crops.filter((c) => c.id !== id);
}

// GET /orders/incoming, GET /orders/:id
export async function listOrders() {
  await delay();
  return [...mine(db.orders)].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}
export async function getOrder(id) {
  await delay(150);
  const order = db.orders.find((o) => o.id === id);
  if (!order) throw new Error("Order not found");
  return order;
}
// PATCH /orders/:id/status
export async function updateOrderStatus(id, status, note = "") {
  await delay(300);
  const order = db.orders.find((o) => o.id === id);
  if (!NEXT_STATUS[order.status]?.includes(status)) throw new Error("This status change is not allowed.");
  transitionOrder(order, status, note, "farmer"); // also notifies the buyer and restores stock on reject
  return { ...order };
}

// GET /inventory, PATCH /inventory/:cropId/stock, GET /inventory/:cropId/history
export async function listInventory() { await delay(); return mine(db.crops); }
export async function updateStock(cropId, quantity, reason) {
  await delay(300);
  const crop = db.crops.find((c) => c.id === cropId);
  const change = quantity - crop.quantityAvailable;
  crop.quantityAvailable = quantity;
  if (quantity <= 0) crop.status = "out_of_stock";
  else if (crop.status === "out_of_stock") crop.status = "active";
  db.stockHistory.unshift({ id: nextId("s"), cropId, change, quantity, reason: reason || "Manual update", at: new Date().toISOString() });
  return crop;
}
export async function stockHistory(cropId) { await delay(120); return db.stockHistory.filter((h) => h.cropId === cropId); }
