# FieldToFork: Project Modules Guide

One-file summary of what is built, where it lives, and what is still pending.
Project: *Intelligent Marketplace for Direct Farmer-Buyer Trade* (React + Tailwind frontend, Node/Express + MongoDB backend).

Status legend: DONE = working, MOCK = frontend works with fake data (backend not built yet), TODO = not started.
Built so far: Auth (DONE), Farmer, Buyer, Admin and Shared dashboards (MOCK).

---------------------------------------------------------------------

## 1. Folder structure (frontend, module-based)

    fieldtofork-frontend/src/
      App.jsx                       all routes (public + 3 dashboards)
      config/navigation.js          sidebar items per role
      context/AuthContext.jsx       login state, register, login, logout, updateUser
      services/api.js               apiRequest() wrapper (JWT header, JSON/FormData, 401 handling)
      hooks/useAsync.js             loading / error / data helper used by every page
      utils/format.js, cn.js        Rs / date formatters, class merger
      mocks/store.js                fake database shared by farmer + buyer (MOCK)
      mocks/adminStore.js           seeded platform data for the admin dashboard (MOCK)
      components/
        ui/                         Button, Card, Badge, FormFields, Modal, Loader ...
        layout/                     PublicLayout, DashboardLayout, Sidebar, Navbar, Footer
        auth/ProtectedRoute.jsx     role-based route guard
        dashboard/                  PageHeader, StatCard, StatusBadge, EmptyState,
                                    ConfirmDialog, FilterTabs  (reused by all dashboards)
      pages/                        public pages + auth pages (Home, Login, Register, ...)
      modules/
        farmer/   farmer.routes.jsx, pages/, services/farmer.service.js
        buyer/    buyer.routes.jsx,  pages/, components/, services/buyer.service.js, utils/
        shared/   pages/ (Messages, Notifications, Profile), services/shared.service.js
        admin/    admin.routes.jsx, pages/, components/, services/admin.service.js, utils/, config/

Rule for every module: `pages/` = screens, `services/` = data layer (the only place that talks to
mock store or API), `<module>.routes.jsx` = the routes the module owns.

Backend (`fieldtofork-backend/backend/src/`): `config/`, `middleware/` (auth, validate, rateLimiter,
errorHandler), `modules/<name>/` with routes, controller, service, validation, model.
Only `auth` (+ user model) is implemented; crops, orders, inventory, cart, marketplace, farmers,
chat, notifications are stubs returning "not implemented".

---------------------------------------------------------------------

## 2. Auth module (DONE)

Backend: `modules/auth` (register, login, logout, me, forgot/reset password, change password,
resend/verify email). JWT in `Authorization: Bearer`. Roles: farmer, buyer, admin.
Frontend: Login, Register, ForgotPassword, ResetPassword, ChangePassword pages; `AuthContext`;
`ProtectedRoute allowedRoles`.

Behaviour:
- Administrator: a built-in account (see section 6). It is checked on the login page; admins can never register,
  because the Register page and the backend register API only accept farmer and buyer.
- Register creates the account and sends the user to /login ("Account created, please sign in").
- Login redirects to the dashboard of the user's role (/farmer, /buyer, /admin).
- Logout (sidebar and header icon) clears the token and returns to /login.
- Expired or invalid token: any 401 response logs the user out automatically.
- Email verification is switched OFF for now: users are created with `isEmailVerified: true`,
  the verification mail call is commented in `auth.service.js`. To enable later: remove the flag
  and uncomment the `sendVerification` call (and the banner in DashboardLayout).
- `authLimiter` (rate limit) is applied to register, login, forgot/reset, resend-verification.
- SMTP settings are read from `.env` (SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM).
  Without SMTP, forgot-password returns the dev link in the API response.

---------------------------------------------------------------------

## 3. Shared module (MOCK)  `modules/shared`

| Page | Route (per role) | What it does |
|---|---|---|
| Messages | /farmer/chat, /buyer/chat | conversation list + thread, send message, `?to=Name` opens or creates a chat |
| Notifications | /farmer/notifications, /buyer/notifications | list, mark one / all as read (filtered by role) |
| Profile | /farmer/profile, /buyer/profile | edit name, phone, address; farmers also farm details; link to Change password |

Real-time delivery (Socket.io), read receipts and saving the profile to the server are TODO.

---------------------------------------------------------------------

## 4. Farmer module (MOCK)  `modules/farmer`   (FR-3.1, 3.2, 3.5, 3.6, UC-3.1, UC-3.4)

| Page | Route | Features |
|---|---|---|
| Overview | /farmer | stats (active listings, pending orders, completed revenue, stock alerts), recent orders, quick actions |
| My crops | /farmer/crops | table, search, status tabs, hide/show, edit, delete (blocked if active orders) |
| Add / Edit crop | /farmer/crops/new, /:id/edit | form with validation, up to 4 photos (5 MB each) |
| Orders | /farmer/orders | status tabs with counts |
| Order details | /farmer/orders/:id | items, buyer info, timeline, Accept / Reject (reason) / Dispatch / Complete |
| Inventory | /farmer/inventory | stock table, low / out-of-stock alerts, update stock + history |
| Crop doctor, Mandi prices, Weather | /farmer/disease-detection, /mandi-prices, /weather | existing public pages reused inside the dashboard |

Allowed order changes by farmer: Pending -> Accepted | Rejected; Accepted -> Dispatched; Dispatched -> Completed.

---------------------------------------------------------------------

## 5. Buyer module (MOCK)  `modules/buyer`   (FR-3.3, 3.4, 3.5, 3.6, UC-3.2, 3.3, 3.4, UC-5.2)

| Page | Route | Features |
|---|---|---|
| Overview | /buyer | stats (active / completed orders, total spent, cart items), recent orders, fresh crops, quick actions |
| Marketplace | /buyer/marketplace | search by name, filter by category, price range, location; sort; pagination (9 per page); wishlist heart; add to cart; "x% below / above mandi" tag |
| Crop details | /buyer/marketplace/:id | photo, price vs mandi, stock, quantity stepper (cannot exceed stock), Place order dialog (delivery details, cash on delivery), Add to cart, Save, Message farmer |
| Cart | /buyer/cart | change quantity (capped by stock), remove, totals, blocks checkout if stock changed |
| Checkout | /buyer/checkout | delivery form, payment = cash on delivery, summary grouped by farmer, one order per farmer |
| My orders | /buyer/orders | order history with status tabs and counts |
| Order details | /buyer/orders/:id | items, tracking timeline, farmer info, delivery and payment status, Cancel (Pending or Accepted), Confirm receipt (Dispatched) |
| Wishlist | /buyer/wishlist | saved crops, remove, add to cart |
| Mandi prices | /buyer/mandi-prices | existing public page reused |

Online payment (JazzCash / Easypaisa / card) is outside the current scope and shown as "planned".

---------------------------------------------------------------------

## 6. Admin module (MOCK)  `modules/admin`   (FR-4.1 to FR-4.5, UC-4.1 to UC-4.5)

**Login.** The administrator signs in on the normal Login page with the built-in account defined in
`src/modules/admin/config/adminAccount.js`:

    email:    admin@fieldtofork.pk
    password: Admin@12345
    name:     FieldToFork Admin

Change the values in that file to change the login. The session is kept locally (no server call), so
a refresh keeps the admin signed in and Log out clears it. A password in frontend code can be read by
anyone who opens the browser tools, so when the backend admin module exists, seed this account in MongoDB
(hashed) and delete the config file.

| Page | Route | Features |
|---|---|---|
| Dashboard | /admin | animated "marketplace pulse" (completed order value, orders and new users chart, 14/30/90 day range), key figures, "Needs your attention" queue (listings to review, reported listings, deactivated accounts, old mandi prices), latest activity |
| Farmers, Buyers | /admin/farmers, /admin/buyers | search, status and province filters, sortable table, side panel with details and stats, activate / deactivate / delete with confirmation (UC-4.1) |
| Listings | /admin/listings | tabs (needs review, reported, live, hidden), review panel, approve, hide or remove with a reason, farmer notified (UC-4.2) |
| Orders | /admin/orders | read-only monitor: status tabs, search, date range, totals, order panel with progress |
| Mandi prices | /admin/mandi-prices | add, edit, delete, CSV upload with drag and drop, row-by-row validation (whole file rejected on any error), template download, price change arrows, old-price filter (UC-4.3) |
| Analytics | /admin/analytics | users by role, live listings, orders by status, disease detection requests, trends, 7/30/90 day range, comparison with the previous period, empty notice (UC-4.4) |
| Reports | /admin/reports | choose a date range, animated generation steps, summary and day-by-day table, CSV download, session history, empty-period notice (UC-4.5) |
| Activity logs | /admin/activity-logs | audit trail (who, action, record, IP, time), search and filters, CSV export |
| Notifications, Profile | /admin/notifications, /admin/profile | alerts for admins; account info and sign out |

Rules enforced: every admin action (suspend, activate, delete, approve, hide, remove, price changes, report) is
written to the activity log; hide / remove need a written reason; a listing already removed by the farmer shows an
informational error; price uploads are validated for crop, market, date (not in the future) and a sensible price range.
Admin data is its own seeded dataset (32 users, 28 listings, 90 orders, 60 mandi prices, 120 days of scan counts), so the
charts look the same on every refresh. Changes live in memory and reset when the page is refreshed.

Planned endpoints: GET /admin/users?role=, PATCH /admin/users/:id/status, DELETE /admin/users/:id,
GET /admin/listings, PATCH /admin/listings/:id/moderate, GET /admin/orders, GET/POST/PATCH/DELETE /admin/mandi-prices,
POST /admin/mandi-prices/upload, GET /admin/analytics?days=, POST /admin/reports, GET /admin/activity-logs.

---------------------------------------------------------------------

## 7. How the pieces work together (order life cycle)

    Buyer places order -> status Pending, quantity is reserved (stock reduced), farmer notified
    Farmer Accepts / Rejects        -> buyer notified (Reject gives the stock back)
    Farmer Dispatches               -> buyer notified
    Buyer Confirms receipt (or Farmer marks Completed) -> Completed, COD payment becomes Paid
    Buyer Cancels (Pending/Accepted) -> Cancelled, stock given back, farmer notified

All status changes go through `transitionOrder()` in `mocks/store.js`, so payment status, stock and
notifications always stay consistent. Invalid changes are refused with an error message.
In mock mode the farmer dashboard acts as farmer "Demo Farmer" and the buyer dashboard as buyer
"Ali Traders", so an order placed in the buyer dashboard shows up in the farmer dashboard.
Data lives in memory and resets on page refresh.

---------------------------------------------------------------------

## 8. Replacing mock data with the real backend (per service function)

Pages never change; only the function bodies in the three `*.service.js` files.

| Service function | Planned endpoint |
|---|---|
| farmer: listCrops / saveCrop / deleteCrop / setCropStatus | GET /crops/mine, POST /crops (multipart), PATCH /crops/:id, DELETE /crops/:id |
| farmer: listOrders / getOrder / updateOrderStatus | GET /orders/incoming, GET /orders/:id, PATCH /orders/:id/status |
| farmer: listInventory / updateStock / stockHistory | GET /inventory, PATCH /inventory/:cropId/stock, GET /inventory/:cropId/history |
| buyer: listAvailableCrops / getCropDetails | GET /crops?search&category&minPrice&maxPrice&location, GET /crops/:id |
| buyer: cart functions | GET/POST /cart, PATCH/DELETE /cart/:cropId |
| buyer: wishlist functions | GET /wishlist, POST/DELETE /wishlist/:cropId |
| buyer: placeOrder | POST /orders |
| buyer: listMyOrders / getMyOrder / cancelOrder / confirmReceipt | GET /orders/mine, GET /orders/:id, PATCH /orders/:id/status |
| shared: notifications | GET /notifications, PATCH /notifications/:id/read, PATCH /notifications/read-all |
| shared: conversations / sendMessage | GET /chat/conversations, POST /chat/messages (+ Socket.io events) |
| shared: updateProfile | PATCH /users/me |

Backend rules to keep (from the SRS): stock is checked on order, a listing with active orders cannot
be deleted, only valid status transitions are accepted, farmer and buyer are notified on every change.

---------------------------------------------------------------------

## 9. Pending work

1. Backend modules: crops (with image upload), inventory, orders, cart/wishlist, notifications, chat (Socket.io), users/profile, and the admin endpoints (users, listings, mandi prices, analytics, reports, activity logs).
2. Seed the admin account in MongoDB and remove `adminAccount.js` (see section 6).
3. Real-time chat and notifications, read receipts.
4. Email verification and email delivery (SMTP) when needed.
5. Mandi price alerts, weather alerts inside dashboards, AI disease detection service connection.
6. Online payments, Urdu interface, mobile app (listed as future scope in the SRS).

## 10. Adding a new module (checklist)

1. Create `src/modules/<name>/{pages,services}` and `<name>.routes.jsx`.
2. Put all data access in `services/<name>.service.js` (mock first, API later).
3. Reuse `components/dashboard/*` and `hooks/useAsync`.
4. Add the sidebar items in `config/navigation.js` and mount the routes in `App.jsx`.
