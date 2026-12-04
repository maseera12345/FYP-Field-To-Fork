import { lazy } from "react";
import { Route } from "react-router-dom";
import ComingSoon from "../../pages/ComingSoon";
import Overview from "./pages/Overview";
import MyCrops from "./pages/MyCrops";
import CropForm from "./pages/CropForm";
import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";
import Inventory from "./pages/Inventory";
import Messages from "../shared/pages/Messages";
import Notifications from "../shared/pages/Notifications";
import Profile from "../shared/pages/Profile";

// Existing public pages reused inside the farmer dashboard (no duplicate code).
const DiseaseDetection = lazy(() => import("../../pages/DiseaseDetection"));
const MandiPrices = lazy(() => import("../../pages/MandiPrices"));
const Weather = lazy(() => import("../../pages/Weather"));

// Used inside <Route path="farmer" element={<DashboardLayout .../>}> in App.jsx
export const farmerRoutes = (
  <>
    <Route index element={<Overview />} />
    <Route path="crops" element={<MyCrops />} />
    <Route path="crops/new" element={<CropForm />} />
    <Route path="crops/:id/edit" element={<CropForm />} />
    <Route path="orders" element={<Orders />} />
    <Route path="orders/:id" element={<OrderDetails />} />
    <Route path="inventory" element={<Inventory />} />
    <Route path="disease-detection" element={<DiseaseDetection />} />
    <Route path="mandi-prices" element={<MandiPrices />} />
    <Route path="weather" element={<Weather />} />
    <Route path="chat" element={<Messages />} />
    <Route path="notifications" element={<Notifications />} />
    <Route path="profile" element={<Profile />} />
    <Route path="*" element={<ComingSoon />} />
  </>
);
