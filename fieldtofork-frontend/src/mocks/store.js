// In-memory fake database so the dashboards work BEFORE the backend modules exist.
// Farmer and buyer dashboards share this store (buyer places order -> farmer sees it).
// When backend endpoints are ready, only the *.service.js files change; pages stay the same.

export const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));
let counter = 1000;
export const nextId = (prefix) => `${prefix}${++counter}`;
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

export const FARMER_ID = "f1";

export const db = {
  crops: [
    { id: "c1", farmerId: FARMER_ID, farmerName: "Demo Farmer", name: "Basmati Rice (Super Kernel)", category: "rice", pricePerUnit: 11500, unit: "maund", quantityAvailable: 120, lowStockAt: 30, location: "Gujranwala, Punjab", harvestDate: "2026-11-02", status: "active", isApproved: true, description: "Freshly harvested super kernel basmati, low moisture.", images: [] },
    { id: "c2", farmerId: FARMER_ID, farmerName: "Demo Farmer", name: "Wheat (Sehar-2006)", category: "wheat", pricePerUnit: 3900, unit: "maund", quantityAvailable: 18, lowStockAt: 25, location: "Faisalabad, Punjab", harvestDate: "2026-05-20", status: "active", isApproved: true, description: "Clean, sun-dried wheat.", images: [] },
    { id: "c3", farmerId: FARMER_ID, farmerName: "Demo Farmer", name: "Cotton (Phutti)", category: "cotton", pricePerUnit: 8800, unit: "maund", quantityAvailable: 0, lowStockAt: 20, location: "Multan, Punjab", harvestDate: "2026-10-10", status: "out_of_stock", isApproved: true, description: "First picking.", images: [] },
    { id: "c4", farmerId: FARMER_ID, farmerName: "Demo Farmer", name: "Tomatoes", category: "vegetables", pricePerUnit: 110, unit: "kg", quantityAvailable: 400, lowStockAt: 100, location: "Sargodha, Punjab", harvestDate: "2026-11-28", status: "active", isApproved: true, description: "Fresh red tomatoes, graded.", images: [] },
    { id: "c5", farmerId: FARMER_ID, farmerName: "Demo Farmer", name: "Kinnow", category: "fruits", pricePerUnit: 190, unit: "kg", quantityAvailable: 250, lowStockAt: 60, location: "Sargodha, Punjab", harvestDate: "2026-12-01", status: "inactive", isApproved: false, description: "Sweet kinnow, pending admin approval.", images: [] },
  ],
  orders: [
    { id: "o1", orderNumber: "F2F-1001", farmerId: FARMER_ID, buyer: { id: "b1", name: "Ali Traders", phone: "0300-1234567", city: "Lahore" }, items: [{ cropId: "c1", name: "Basmati Rice (Super Kernel)", quantity: 10, unit: "maund", unitPrice: 11500 }], totalAmount: 115000, deliveryAddress: "Shop 14, Akbari Mandi, Lahore", paymentMethod: "cod", status: "pending", createdAt: daysAgo(0), timeline: [{ status: "pending", at: daysAgo(0), note: "Order placed" }] },
    { id: "o2", orderNumber: "F2F-1002", farmerId: FARMER_ID, buyer: { id: "b2", name: "Fresh Mart", phone: "0321-7654321", city: "Islamabad" }, items: [{ cropId: "c4", name: "Tomatoes", quantity: 150, unit: "kg", unitPrice: 110 }], totalAmount: 16500, deliveryAddress: "G-9 Markaz, Islamabad", paymentMethod: "cod", status: "confirmed", createdAt: daysAgo(2), timeline: [{ status: "pending", at: daysAgo(2), note: "Order placed" }, { status: "confirmed", at: daysAgo(1), note: "Accepted by farmer" }] },
    { id: "o3", orderNumber: "F2F-1003", farmerId: FARMER_ID, buyer: { id: "b1", name: "Ali Traders", phone: "0300-1234567", city: "Lahore" }, items: [{ cropId: "c2", name: "Wheat (Sehar-2006)", quantity: 40, unit: "maund", unitPrice: 3900 }], totalAmount: 156000, deliveryAddress: "Shop 14, Akbari Mandi, Lahore", paymentMethod: "cod", status: "shipped", createdAt: daysAgo(5), timeline: [{ status: "pending", at: daysAgo(5), note: "Order placed" }, { status: "confirmed", at: daysAgo(4), note: "Accepted by farmer" }, { status: "shipped", at: daysAgo(2), note: "Dispatched" }] },
    { id: "o4", orderNumber: "F2F-1004", farmerId: FARMER_ID, buyer: { id: "b3", name: "Hassan Foods", phone: "0333-9988776", city: "Karachi" }, items: [{ cropId: "c1", name: "Basmati Rice (Super Kernel)", quantity: 25, unit: "maund", unitPrice: 11500 }], totalAmount: 287500, deliveryAddress: "Plot 7, Sabzi Mandi, Karachi", paymentMethod: "cod", status: "delivered", createdAt: daysAgo(14), timeline: [{ status: "pending", at: daysAgo(14), note: "Order placed" }, { status: "confirmed", at: daysAgo(13), note: "Accepted" }, { status: "shipped", at: daysAgo(11), note: "Dispatched" }, { status: "delivered", at: daysAgo(8), note: "Delivered" }] },
    { id: "o5", orderNumber: "F2F-1005", farmerId: FARMER_ID, buyer: { id: "b2", name: "Fresh Mart", phone: "0321-7654321", city: "Islamabad" }, items: [{ cropId: "c5", name: "Kinnow", quantity: 80, unit: "kg", unitPrice: 190 }], totalAmount: 15200, deliveryAddress: "G-9 Markaz, Islamabad", paymentMethod: "cod", status: "rejected", createdAt: daysAgo(9), timeline: [{ status: "pending", at: daysAgo(9), note: "Order placed" }, { status: "rejected", at: daysAgo(8), note: "Out of season" }] },
  ],
  stockHistory: [
    { id: "s1", cropId: "c2", change: -22, quantity: 18, reason: "Sold via order F2F-1003", at: daysAgo(4) },
    { id: "s2", cropId: "c2", change: 40, quantity: 40, reason: "New harvest added", at: daysAgo(30) },
  ],
  notifications: [
    { id: "n1", type: "order", title: "New order received", body: "Ali Traders ordered 10 maund of Basmati Rice.", read: false, at: daysAgo(0) },
    { id: "n2", type: "stock", title: "Low stock", body: "Wheat (Sehar-2006) is below your stock limit.", read: false, at: daysAgo(1) },
    { id: "n3", type: "message", title: "New message", body: "Fresh Mart: Can you deliver by Friday?", read: true, at: daysAgo(2) },
    { id: "n4", type: "system", title: "Welcome to FieldToFork", body: "Add your first crop listing to start selling.", read: true, at: daysAgo(6) },
  ],
  conversations: [
    { id: "cv1", with: { name: "Fresh Mart", role: "buyer" }, messages: [{ id: "m1", mine: false, text: "Salam, is the tomato stock fresh?", at: daysAgo(2) }, { id: "m2", mine: true, text: "Walaikum assalam, picked this morning.", at: daysAgo(2) }, { id: "m3", mine: false, text: "Can you deliver by Friday?", at: daysAgo(1) }] },
    { id: "cv2", with: { name: "Ali Traders", role: "buyer" }, messages: [{ id: "m4", mine: false, text: "Please confirm my rice order.", at: daysAgo(0) }] },
  ],
};
