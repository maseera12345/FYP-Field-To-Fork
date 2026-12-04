// Used by BOTH farmer and buyer dashboards.
// Later: GET/PATCH /notifications, /chat/conversations (+ Socket.io), PATCH /users/me
import { db, delay, nextId } from "../../../mocks/store";

export async function listNotifications() { await delay(); return [...db.notifications]; }
export async function markNotificationRead(id) { db.notifications.find((n) => n.id === id).read = true; }
export async function markAllNotificationsRead() { await delay(150); db.notifications.forEach((n) => (n.read = true)); }

export async function listConversations() { await delay(); return db.conversations; }
export async function sendMessage(conversationId, text) {
  await delay(120);
  const msg = { id: nextId("m"), mine: true, text, at: new Date().toISOString() };
  db.conversations.find((c) => c.id === conversationId).messages.push(msg);
  return msg;
}

// PATCH /users/me   (backend route is still "notImplemented")
export async function updateProfile(data) { await delay(400); return data; }
