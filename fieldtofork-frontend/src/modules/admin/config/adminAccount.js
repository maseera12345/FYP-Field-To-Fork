// Built-in administrator account (frontend-only phase).
// Admins cannot register: the Register page and the backend register API only accept
// "farmer" and "buyer". To change the login, edit the values below.
// NOTE: a password stored in frontend code is visible to anyone who opens the browser tools,
// so when the backend admin module is built, seed this account in MongoDB (hashed) and delete this file.
export const ADMIN_ACCOUNT = {
  name: "FieldToFork Admin",
  email: "admin@fieldtofork.pk",
  password: "Admin@12345",
};

export const ADMIN_TOKEN = "f2f-local-admin-session";

export const adminUser = () => ({
  id: "admin-root",
  name: ADMIN_ACCOUNT.name,
  email: ADMIN_ACCOUNT.email,
  phone: "",
  role: "admin",
  isEmailVerified: true,
  isActive: true,
  address: {},
});
