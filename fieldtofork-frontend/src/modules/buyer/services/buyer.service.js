// Buyer data layer. Today: mock store. Later: swap each body for apiRequest(...)
// (planned endpoints are in the comments), pages do not change.
import { db, delay, nextId, nextOrderNo, notify, transitionOrder, FARMERS, BUYER_ID } from "../../../mocks/store";

const cart = () => db.carts[BUYER_ID];
const wishlist = () => db.wishlists[BUYER_ID];
const available = (c) => c && c.status === "active" && c.isApproved && c.quantityAvailable > 0;

// ---------- Marketplace (UC-3.2 / FR-3.3) ----------
// GET /crops?search=&category=&minPrice=&maxPrice=&location=&sort=&page=
// The page filters / sorts / paginates this list in the browser.
export async function listAvailableCrops() {
  await delay();
  return db.crops.filter(available);
}
export async function getCropDetails(id) {
  await delay(150);
  const c = db.crops.find((x) => x.id === id);
  if (!c || !c.isApproved || c.status === "inactive") throw new Error("This listing is no longer available.");
  return { ...c, farmer: FARMERS[c.farmerId] };
}

// ---------- Wishlist ----------
// GET /wishlist, POST/DELETE /wishlist/:cropId
export const getWishlistIds = async () => [...wishlist()];
export async function toggleWishlist(cropId) {
  const list = wishlist();
  const i = list.indexOf(cropId);
  if (i >= 0) list.splice(i, 1);
  else list.push(cropId);
  return [...list];
}
export async function listWishlist() {
  await delay();
  return db.crops.filter((c) => wishlist().includes(c.id));
}

// ---------- Cart ----------
// GET /cart, POST /cart, PATCH /cart/:cropId, DELETE /cart/:cropId
export const getCartCount = async () => cart().length;
export async function getCart() {
  await delay(150);
  return cart().map((it) => ({ ...it, crop: db.crops.find((c) => c.id === it.cropId) })).filter((it) => it.crop);
}
export async function addToCart(cropId, quantity = 1) {
  const c = db.crops.find((x) => x.id === cropId);
  if (!available(c)) throw new Error("This crop is out of stock.");
  const line = cart().find((it) => it.cropId === cropId);
  const next = (line?.quantity || 0) + quantity;
  if (next > c.quantityAvailable) throw new Error(`Only ${c.quantityAvailable} ${c.unit} available.`);
  if (line) line.quantity = next;
  else cart().push({ cropId, quantity });
  return cart().length;
}
export async function setCartQuantity(cropId, quantity) {
  const c = db.crops.find((x) => x.id === cropId);
  if (quantity > c.quantityAvailable) throw new Error(`Only ${c.quantityAvailable} ${c.unit} available.`);
  cart().find((it) => it.cropId === cropId).quantity = Math.max(1, quantity);
}
export async function removeFromCart(cropId) {
  db.carts[BUYER_ID] = cart().filter((it) => it.cropId !== cropId);
}

// ---------- Place order (UC-3.3 / FR-3.4) ----------
// POST /orders  { items:[{cropId, quantity}], deliveryAddress, paymentMethod:"cod" }
// One order is created per farmer. Stock is checked and reserved; every farmer is notified.
export async function placeOrder({ items, delivery, buyerName, fromCart = false }) {
  await delay(500);
  for (const it of items) {
    const c = db.crops.find((x) => x.id === it.cropId);
    if (!available(c)) throw new Error(`${c?.name || "A crop"} is no longer available.`);
    if (!(it.quantity > 0)) throw new Error("Quantity must be greater than 0.");
    if (it.quantity > c.quantityAvailable) throw new Error(`Only ${c.quantityAvailable} ${c.unit} of ${c.name} available.`);
  }
  const byFarmer = {};
  items.forEach((it) => {
    const c = db.crops.find((x) => x.id === it.cropId);
    (byFarmer[c.farmerId] ||= []).push({ cropId: c.id, name: c.name, quantity: it.quantity, unit: c.unit, unitPrice: c.pricePerUnit });
  });

  const created = Object.entries(byFarmer).map(([farmerId, lines]) => {
    lines.forEach((l) => {
      const c = db.crops.find((x) => x.id === l.cropId);
      c.quantityAvailable -= l.quantity; // reserve
      if (c.quantityAvailable === 0) c.status = "out_of_stock";
      db.stockHistory.unshift({ id: nextId("s"), cropId: c.id, change: -l.quantity, quantity: c.quantityAvailable, reason: "Reserved for a new order", at: new Date().toISOString() });
    });
    const order = {
      id: nextId("o"), orderNumber: nextOrderNo(), farmerId, farmer: FARMERS[farmerId], buyerId: BUYER_ID,
      buyer: { id: BUYER_ID, name: buyerName || delivery.name, phone: delivery.phone, city: delivery.city },
      items: lines, totalAmount: lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0),
      deliveryAddress: `${delivery.address}, ${delivery.city}`, deliveryNote: delivery.note || "",
      paymentMethod: "cod", paymentStatus: "cod_pending", status: "pending", createdAt: new Date().toISOString(),
      timeline: [{ status: "pending", at: new Date().toISOString(), note: "Order placed" }],
    };
    db.orders.unshift(order);
    notify("farmer", { type: "order", title: "New order received", body: `${order.buyer.name} ordered ${lines.map((l) => `${l.quantity} ${l.unit} ${l.name}`).join(", ")}.` });
    return order;
  });

  if (fromCart) db.carts[BUYER_ID] = cart().filter((it) => !items.some((o) => o.cropId === it.cropId));
  return created;
}

// ---------- Orders: tracking + history (UC-3.4 / FR-3.5 / FR-3.6) ----------
// GET /orders/mine, GET /orders/:id, PATCH /orders/:id/status
const mine = () => db.orders.filter((o) => o.buyerId === BUYER_ID);
export async function listMyOrders() {
  await delay();
  return [...mine()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}
export async function getMyOrder(id) {
  await delay(150);
  const o = mine().find((x) => x.id === id);
  if (!o) throw new Error("Order not found");
  return o;
}
// Buyer may cancel before dispatch (Pending or Accepted); stock goes back to the farmer.
export async function cancelOrder(id, reason) {
  await delay(300);
  const o = mine().find((x) => x.id === id);
  if (!["pending", "confirmed"].includes(o.status)) throw new Error("This order can no longer be cancelled.");
  transitionOrder(o, "cancelled", reason || "Cancelled by buyer", "buyer");
  return { ...o };
}
// Buyer confirms the produce arrived -> Delivered, COD payment becomes Paid.
export async function confirmReceipt(id) {
  await delay(300);
  const o = mine().find((x) => x.id === id);
  if (o.status !== "shipped") throw new Error("Only dispatched orders can be confirmed.");
  transitionOrder(o, "delivered", "Receipt confirmed by buyer", "buyer");
  return { ...o };
}

// ---------- Overview ----------
export async function getBuyerOverview() {
  await delay();
  const orders = mine();
  return {
    activeOrders: orders.filter((o) => ["pending", "confirmed", "shipped"].includes(o.status)).length,
    completedOrders: orders.filter((o) => o.status === "delivered").length,
    totalSpent: orders.filter((o) => o.status === "delivered").reduce((s, o) => s + o.totalAmount, 0),
    cartItems: cart().length,
    recentOrders: [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    newArrivals: db.crops.filter(available).sort((a, b) => new Date(b.harvestDate) - new Date(a.harvestDate)).slice(0, 4),
  };
}
