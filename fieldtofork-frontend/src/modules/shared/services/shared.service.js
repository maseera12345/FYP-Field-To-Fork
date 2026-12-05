// Used by BOTH farmer and buyer dashboards. `role` decides whose data is returned.
// Later: GET/PATCH /notifications, /chat/conversations (+ Socket.io), PATCH /users/me
import { db, delay, nextId } from "../../../mocks/store";

export async function listNotifications(role) {
  await delay();
  return db.notifications.filter((n) => n.audience === role).sort((a, b) => new Date(b.at) - new Date(a.at));
}
export async function markNotificationRead(id) { db.notifications.find((n) => n.id === id).read = true; }
export async function markAllNotificationsRead(role) { await delay(150); db.notifications.filter((n) => n.audience === role).forEach((n) => (n.read = true)); }

// `startWith` = name of the person to chat with (opens or creates that conversation)
export async function listConversations(role, startWith) {
  await delay();
  if (startWith && !db.conversations.some((c) => c.audience === role && c.with.name === startWith)) {
    db.conversations.unshift({ id: nextId("cv"), audience: role, with: { name: startWith, role: role === "buyer" ? "farmer" : "buyer" }, messages: [] });
  }
  return db.conversations.filter((c) => c.audience === role);
}
export async function sendMessage(conversationId, text) {
  await delay(120);
  const msg = { id: nextId("m"), mine: true, text, at: new Date().toISOString() };
  db.conversations.find((c) => c.id === conversationId).messages.push(msg);
  return msg;
}

// PATCH /users/me   (backend route is still "notImplemented")
export async function updateProfile(data) { await delay(400); return data; }
