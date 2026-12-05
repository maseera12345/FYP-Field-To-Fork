// In-memory fake database so the dashboards work BEFORE the backend modules exist.
// Farmer and buyer dashboards share this store (buyer places order -> farmer sees it).
// When backend endpoints are ready, only the *.service.js files change; pages stay the same.

export const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));
let counter = 1000;
export const nextId = (prefix) => `${prefix}${++counter}`;
let orderSeq = 1007;
export const nextOrderNo = () => `F2F-${++orderSeq}`;
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

export const FARMER_ID = "f1"; // the farmer dashboard behaves as this farmer
export const BUYER_ID = "b1"; // the buyer dashboard behaves as this buyer

export const FARMERS = {
  f1: { id: "f1", name: "Demo Farmer", phone: "0300-1112223", city: "Faisalabad" },
  f2: { id: "f2", name: "Muhammad Aslam", phone: "0301-2223334", city: "Bhakkar" },
  f3: { id: "f3", name: "Gul Zaman", phone: "0302-3334445", city: "Mardan" },
  f4: { id: "f4", name: "Imran Khan", phone: "0303-4445556", city: "Quetta" },
  f5: { id: "f5", name: "Syed Ali Raza", phone: "0304-5556667", city: "Mirpurkhas" },
};
const BUYERS = {
  b1: { id: "b1", name: "Ali Traders", phone: "0300-1234567", city: "Lahore" },
  b2: { id: "b2", name: "Fresh Mart", phone: "0321-7654321", city: "Islamabad" },
  b3: { id: "b3", name: "Hassan Foods", phone: "0333-9988776", city: "Karachi" },
};

export const ORDER_LABEL = { pending: "placed", confirmed: "accepted", shipped: "dispatched", delivered: "completed", cancelled: "cancelled", rejected: "rejected" };

const crop = (o) => ({ lowStockAt: 10, status: "active", isApproved: true, images: [], description: "", farmerName: FARMERS[o.farmerId].name, ...o });

export const db = {
  crops: [
    crop({ id: "c1", farmerId: "f1", name: "Basmati Rice (Super Kernel)", category: "rice", pricePerUnit: 11500, mandiPrice: 11800, unit: "maund", quantityAvailable: 120, lowStockAt: 30, location: "Gujranwala, Punjab", harvestDate: "2026-11-02", description: "Freshly harvested super kernel basmati, low moisture." }),
    crop({ id: "c2", farmerId: "f1", name: "Wheat (Sehar-2006)", category: "wheat", pricePerUnit: 3900, mandiPrice: 3900, unit: "maund", quantityAvailable: 18, lowStockAt: 25, location: "Faisalabad, Punjab", harvestDate: "2026-05-20", description: "Clean, sun-dried wheat." }),
    crop({ id: "c3", farmerId: "f1", name: "Cotton (Phutti)", category: "cotton", pricePerUnit: 8800, mandiPrice: 8600, unit: "maund", quantityAvailable: 0, lowStockAt: 20, status: "out_of_stock", location: "Multan, Punjab", harvestDate: "2026-10-10", description: "First picking." }),
    crop({ id: "c4", farmerId: "f1", name: "Tomatoes", category: "vegetables", pricePerUnit: 110, mandiPrice: 118, unit: "kg", quantityAvailable: 400, lowStockAt: 100, location: "Sargodha, Punjab", harvestDate: "2026-11-28", description: "Fresh red tomatoes, graded." }),
    crop({ id: "c5", farmerId: "f1", name: "Kinnow", category: "fruits", pricePerUnit: 190, mandiPrice: 200, unit: "kg", quantityAvailable: 250, lowStockAt: 60, status: "inactive", isApproved: false, location: "Sargodha, Punjab", harvestDate: "2026-12-01", description: "Sweet kinnow, pending admin approval." }),
    crop({ id: "c6", farmerId: "f2", name: "Sharbati Wheat", category: "wheat", pricePerUnit: 3850, mandiPrice: 3900, unit: "maund", quantityAvailable: 300, lowStockAt: 50, location: "Bhakkar, Punjab", harvestDate: "2026-05-25", description: "Bold golden grain, cleaned and graded." }),
    crop({ id: "c7", farmerId: "f3", name: "Yellow Maize", category: "maize", pricePerUnit: 2650, mandiPrice: 2700, unit: "maund", quantityAvailable: 500, lowStockAt: 80, location: "Mardan, KPK", harvestDate: "2026-09-18", description: "Dry yellow maize, suitable for feed." }),
    crop({ id: "c8", farmerId: "f4", name: "Red Onions", category: "vegetables", pricePerUnit: 62, mandiPrice: 65, unit: "kg", quantityAvailable: 2000, lowStockAt: 300, location: "Quetta, Balochistan", harvestDate: "2026-11-10", description: "Firm red onions with good shelf life." }),
    crop({ id: "c9", farmerId: "f5", name: "Sindhri Mangoes", category: "fruits", pricePerUnit: 135, mandiPrice: 130, unit: "kg", quantityAvailable: 900, lowStockAt: 100, location: "Mirpurkhas, Sindh", harvestDate: "2026-06-20", description: "Sweet Sindhri mangoes, export-style packing." }),
    crop({ id: "c10", farmerId: "f2", name: "Potatoes (Sante)", category: "vegetables", pricePerUnit: 44, mandiPrice: 45, unit: "kg", quantityAvailable: 5000, lowStockAt: 500, location: "Okara, Punjab", harvestDate: "2026-11-15", description: "Clean washed potatoes." }),
    crop({ id: "c11", farmerId: "f4", name: "Pomegranate", category: "fruits", pricePerUnit: 170, mandiPrice: 178, unit: "kg", quantityAvailable: 400, lowStockAt: 60, location: "Quetta, Balochistan", harvestDate: "2026-10-30", description: "Deep red kandhari pomegranate." }),
    crop({ id: "c12", farmerId: "f5", name: "Green Chilli", category: "vegetables", pricePerUnit: 120, mandiPrice: 125, unit: "kg", quantityAvailable: 150, lowStockAt: 40, location: "Kunri, Sindh", harvestDate: "2026-12-02", description: "Fresh spicy green chilli." }),
  ],
  orders: [
    { id: "o1", orderNumber: "F2F-1001", farmerId: "f1", farmer: FARMERS.f1, buyerId: "b1", buyer: BUYERS.b1, items: [{ cropId: "c1", name: "Basmati Rice (Super Kernel)", quantity: 10, unit: "maund", unitPrice: 11500 }], totalAmount: 115000, deliveryAddress: "Shop 14, Akbari Mandi, Lahore", paymentMethod: "cod", paymentStatus: "cod_pending", status: "pending", createdAt: daysAgo(0), timeline: [{ status: "pending", at: daysAgo(0), note: "Order placed" }] },
    { id: "o2", orderNumber: "F2F-1002", farmerId: "f1", farmer: FARMERS.f1, buyerId: "b2", buyer: BUYERS.b2, items: [{ cropId: "c4", name: "Tomatoes", quantity: 150, unit: "kg", unitPrice: 110 }], totalAmount: 16500, deliveryAddress: "G-9 Markaz, Islamabad", paymentMethod: "cod", paymentStatus: "cod_pending", status: "confirmed", createdAt: daysAgo(2), timeline: [{ status: "pending", at: daysAgo(2), note: "Order placed" }, { status: "confirmed", at: daysAgo(1), note: "Accepted by farmer" }] },
    { id: "o3", orderNumber: "F2F-1003", farmerId: "f1", farmer: FARMERS.f1, buyerId: "b1", buyer: BUYERS.b1, items: [{ cropId: "c2", name: "Wheat (Sehar-2006)", quantity: 40, unit: "maund", unitPrice: 3900 }], totalAmount: 156000, deliveryAddress: "Shop 14, Akbari Mandi, Lahore", paymentMethod: "cod", paymentStatus: "cod_pending", status: "shipped", createdAt: daysAgo(5), timeline: [{ status: "pending", at: daysAgo(5), note: "Order placed" }, { status: "confirmed", at: daysAgo(4), note: "Accepted by farmer" }, { status: "shipped", at: daysAgo(2), note: "Dispatched" }] },
    { id: "o4", orderNumber: "F2F-1004", farmerId: "f1", farmer: FARMERS.f1, buyerId: "b3", buyer: BUYERS.b3, items: [{ cropId: "c1", name: "Basmati Rice (Super Kernel)", quantity: 25, unit: "maund", unitPrice: 11500 }], totalAmount: 287500, deliveryAddress: "Plot 7, Sabzi Mandi, Karachi", paymentMethod: "cod", paymentStatus: "paid", status: "delivered", createdAt: daysAgo(14), timeline: [{ status: "pending", at: daysAgo(14), note: "Order placed" }, { status: "confirmed", at: daysAgo(13), note: "Accepted" }, { status: "shipped", at: daysAgo(11), note: "Dispatched" }, { status: "delivered", at: daysAgo(8), note: "Delivered" }] },
    { id: "o5", orderNumber: "F2F-1005", farmerId: "f1", farmer: FARMERS.f1, buyerId: "b2", buyer: BUYERS.b2, items: [{ cropId: "c5", name: "Kinnow", quantity: 80, unit: "kg", unitPrice: 190 }], totalAmount: 15200, deliveryAddress: "G-9 Markaz, Islamabad", paymentMethod: "cod", paymentStatus: "cancelled", status: "rejected", createdAt: daysAgo(9), timeline: [{ status: "pending", at: daysAgo(9), note: "Order placed" }, { status: "rejected", at: daysAgo(8), note: "Out of season" }] },
    { id: "o6", orderNumber: "F2F-1006", farmerId: "f2", farmer: FARMERS.f2, buyerId: "b1", buyer: BUYERS.b1, items: [{ cropId: "c6", name: "Sharbati Wheat", quantity: 20, unit: "maund", unitPrice: 3850 }], totalAmount: 77000, deliveryAddress: "Shop 14, Akbari Mandi, Lahore", paymentMethod: "cod", paymentStatus: "cod_pending", status: "confirmed", createdAt: daysAgo(3), timeline: [{ status: "pending", at: daysAgo(3), note: "Order placed" }, { status: "confirmed", at: daysAgo(2), note: "Accepted by farmer" }] },
    { id: "o7", orderNumber: "F2F-1007", farmerId: "f5", farmer: FARMERS.f5, buyerId: "b1", buyer: BUYERS.b1, items: [{ cropId: "c9", name: "Sindhri Mangoes", quantity: 100, unit: "kg", unitPrice: 135 }], totalAmount: 13500, deliveryAddress: "Shop 14, Akbari Mandi, Lahore", paymentMethod: "cod", paymentStatus: "paid", status: "delivered", createdAt: daysAgo(20), timeline: [{ status: "pending", at: daysAgo(20), note: "Order placed" }, { status: "confirmed", at: daysAgo(19), note: "Accepted" }, { status: "shipped", at: daysAgo(17), note: "Dispatched" }, { status: "delivered", at: daysAgo(15), note: "Receipt confirmed by buyer" }] },
  ],
  stockHistory: [
    { id: "s1", cropId: "c2", change: -22, quantity: 18, reason: "Sold via order F2F-1003", at: daysAgo(4) },
    { id: "s2", cropId: "c2", change: 40, quantity: 40, reason: "New harvest added", at: daysAgo(30) },
  ],
  // audience = which dashboard shows it ("farmer" | "buyer")
  notifications: [
    { id: "n1", audience: "farmer", type: "order", title: "New order received", body: "Ali Traders ordered 10 maund of Basmati Rice.", read: false, at: daysAgo(0) },
    { id: "n2", audience: "farmer", type: "stock", title: "Low stock", body: "Wheat (Sehar-2006) is below your stock limit.", read: false, at: daysAgo(1) },
    { id: "n3", audience: "farmer", type: "message", title: "New message", body: "Fresh Mart: Can you deliver by Friday?", read: true, at: daysAgo(2) },
    { id: "n4", audience: "farmer", type: "system", title: "Welcome to FieldToFork", body: "Add your first crop listing to start selling.", read: true, at: daysAgo(6) },
    { id: "n5", audience: "buyer", type: "order", title: "Order F2F-1003 dispatched", body: "Demo Farmer has dispatched your wheat order.", read: false, at: daysAgo(2) },
    { id: "n6", audience: "buyer", type: "order", title: "Order F2F-1006 accepted", body: "Muhammad Aslam accepted your order.", read: false, at: daysAgo(2) },
    { id: "n7", audience: "buyer", type: "system", title: "Welcome to FieldToFork", body: "Browse the marketplace and order directly from farmers.", read: true, at: daysAgo(10) },
  ],
  conversations: [
    { id: "cv1", audience: "farmer", with: { name: "Fresh Mart", role: "buyer" }, messages: [{ id: "m1", mine: false, text: "Salam, is the tomato stock fresh?", at: daysAgo(2) }, { id: "m2", mine: true, text: "Walaikum assalam, picked this morning.", at: daysAgo(2) }, { id: "m3", mine: false, text: "Can you deliver by Friday?", at: daysAgo(1) }] },
    { id: "cv2", audience: "farmer", with: { name: "Ali Traders", role: "buyer" }, messages: [{ id: "m4", mine: false, text: "Please confirm my rice order.", at: daysAgo(0) }] },
    { id: "cv3", audience: "buyer", with: { name: "Demo Farmer", role: "farmer" }, messages: [{ id: "m5", mine: true, text: "Please confirm my rice order.", at: daysAgo(0) }] },
    { id: "cv4", audience: "buyer", with: { name: "Muhammad Aslam", role: "farmer" }, messages: [{ id: "m6", mine: true, text: "Can you keep 20 maund aside for me?", at: daysAgo(3) }, { id: "m7", mine: false, text: "Yes, order accepted. Dispatch in 2 days.", at: daysAgo(2) }] },
  ],
  carts: { [BUYER_ID]: [] }, // [{ cropId, quantity }]
  wishlists: { [BUYER_ID]: ["c9"] }, // [cropId]
};

// ---- helpers shared by farmer + buyer services ----
export function notify(audience, { type = "order", title, body }) {
  db.notifications.unshift({ id: nextId("n"), audience, type, title, body, read: false, at: new Date().toISOString() });
}

/** The single place where an order changes status (timeline, payment, stock, notification). */
export function transitionOrder(order, status, note, by) {
  order.status = status;
  order.timeline.push({ status, at: new Date().toISOString(), note: note || `Marked as ${ORDER_LABEL[status]}` });
  if (status === "delivered") order.paymentStatus = "paid"; // COD cash collected
  if (status === "cancelled" || status === "rejected") {
    order.paymentStatus = "cancelled";
    order.items.forEach((it) => {
      const c = db.crops.find((x) => x.id === it.cropId);
      if (!c) return;
      c.quantityAvailable += it.quantity; // give the reserved quantity back
      if (c.status === "out_of_stock" && c.quantityAvailable > 0) c.status = "active";
      db.stockHistory.unshift({ id: nextId("s"), cropId: c.id, change: it.quantity, quantity: c.quantityAvailable, reason: `Order ${order.orderNumber} ${ORDER_LABEL[status]}`, at: new Date().toISOString() });
    });
  }
  const other = by === "farmer" ? "buyer" : "farmer";
  notify(other, {
    type: "order",
    title: `Order ${order.orderNumber} ${ORDER_LABEL[status]}`,
    body: by === "farmer" ? `${order.farmer.name} marked your order as ${ORDER_LABEL[status]}.` : `${order.buyer.name} marked the order as ${ORDER_LABEL[status]}.`,
  });
  return order;
}
