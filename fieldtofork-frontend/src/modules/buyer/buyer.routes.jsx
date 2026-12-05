import { lazy } from "react";
import { Route } from "react-router-dom";
import ComingSoon from "../../pages/ComingSoon";
import Overview from "./pages/Overview";
import Marketplace from "./pages/Marketplace";
import CropDetails from "./pages/CropDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";
import Wishlist from "./pages/Wishlist";
import Messages from "../shared/pages/Messages";
import Notifications from "../shared/pages/Notifications";
import Profile from "../shared/pages/Profile";

// Existing public page reused inside the buyer dashboard (UC-5.2: buyers view mandi prices too).
const MandiPrices = lazy(() => import("../../pages/MandiPrices"));

// Used inside <Route path="buyer" element={<DashboardLayout role="buyer" />}> in App.jsx
export const buyerRoutes = (
  <>
    <Route index element={<Overview />} />
    <Route path="marketplace" element={<Marketplace />} />
    <Route path="marketplace/:id" element={<CropDetails />} />
    <Route path="cart" element={<Cart />} />
    <Route path="checkout" element={<Checkout />} />
    <Route path="orders" element={<Orders />} />
    <Route path="orders/:id" element={<OrderDetails />} />
    <Route path="wishlist" element={<Wishlist />} />
    <Route path="mandi-prices" element={<MandiPrices />} />
    <Route path="chat" element={<Messages />} />
    <Route path="notifications" element={<Notifications />} />
    <Route path="profile" element={<Profile />} />
    <Route path="*" element={<ComingSoon />} />
  </>
);
