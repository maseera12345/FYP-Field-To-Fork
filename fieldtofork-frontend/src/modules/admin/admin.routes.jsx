import { Route } from "react-router-dom";
import ComingSoon from "../../pages/ComingSoon";
import { AdminShell } from "./components/Toast";
import Overview from "./pages/Overview";
import Users from "./pages/Users";
import Listings from "./pages/Listings";
import Orders from "./pages/Orders";
import MandiPrices from "./pages/MandiPrices";
import Analytics from "./pages/Analytics";
import Reports from "./pages/Reports";
import ActivityLogs from "./pages/ActivityLogs";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";

// Used inside <Route path="admin" element={<DashboardLayout role="admin" />}> in App.jsx.
// AdminShell adds the toast messages used by every admin page.
export const adminRoutes = (
  <Route element={<AdminShell />}>
    <Route index element={<Overview />} />
    <Route path="farmers" element={<Users key="farmer" role="farmer" />} />
    <Route path="buyers" element={<Users key="buyer" role="buyer" />} />
    <Route path="listings" element={<Listings />} />
    <Route path="orders" element={<Orders />} />
    <Route path="mandi-prices" element={<MandiPrices />} />
    <Route path="analytics" element={<Analytics />} />
    <Route path="reports" element={<Reports />} />
    <Route path="activity-logs" element={<ActivityLogs />} />
    <Route path="notifications" element={<Notifications />} />
    <Route path="profile" element={<Profile />} />
    <Route path="*" element={<ComingSoon />} />
  </Route>
);
