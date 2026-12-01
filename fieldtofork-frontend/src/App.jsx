



// import { lazy, Suspense } from "react";
// import { Route, Routes } from "react-router-dom";
// import PublicLayout from "./components/layout/PublicLayout";
// import DashboardLayout from "./components/layout/DashboardLayout";
// import Home from "./pages/Home";
// const About = lazy(() => import("./pages/About"));
// const HowItWorks = lazy(() => import("./pages/HowItWorks"));
// const Weather = lazy(() => import("./pages/Weather"));
// const DiseaseDetection = lazy(() => import("./pages/DiseaseDetection"));
// const Contact = lazy(() => import("./pages/Contact"));
// const Privacy = lazy(() => import("./pages/Privacy"));
// const Terms = lazy(() => import("./pages/Terms"));
// const DesignSystem = lazy(() => import("./pages/DesignSystem"));
// import ComingSoon from "./pages/ComingSoon";
// import NotFound from "./pages/NotFound";
// import { PageLoader } from "./components/ui/Loader";
// const Marketplace = lazy(() => import("./pages/Marketplace"));
// const MandiPrices = lazy(() => import("./pages/MandiPrices"));

// // Public pages that are planned but not built yet (they render <ComingSoon />).
// const plannedPublicRoutes = ["login", "register", "forgot-password"];

// export default function App() {
//   return (
//     <Suspense fallback={<PageLoader />}>
//     <Routes>
//       <Route element={<PublicLayout />}>
//         <Route index element={<Home />} />
//         <Route path="about" element={<About />} />
//         <Route path="how-it-works" element={<HowItWorks />} />
//         <Route path="marketplace" element={<Marketplace />} />
//         <Route path="mandi-prices" element={<MandiPrices />} />
//         <Route path="weather" element={<Weather />} />
//         <Route path="disease-detection" element={<DiseaseDetection />} />
//         <Route path="contact" element={<Contact />} />
//         <Route path="privacy" element={<Privacy />} />
//         <Route path="terms" element={<Terms />} />
//         <Route path="design-system" element={<DesignSystem />} />
//         {plannedPublicRoutes.map((p) => (
//           <Route key={p} path={p} element={<ComingSoon />} />
//         ))}
//         <Route path="*" element={<NotFound />} />
//       </Route>

//       {["farmer", "buyer", "admin"].map((role) => (
//         <Route key={role} path={role} element={<DashboardLayout role={role} />}>
//           <Route index element={<ComingSoon />} />
//           <Route path="*" element={<ComingSoon />} />
//         </Route>
//       ))}
//     </Routes>
//     </Suspense>
//   );
// }



// import { lazy, Suspense } from "react";
// import { Route, Routes } from "react-router-dom";
// import PublicLayout from "./components/layout/PublicLayout";
// import DashboardLayout from "./components/layout/DashboardLayout";
// import ProtectedRoute from "./components/auth/ProtectedRoute";
// import Home from "./pages/Home";
// import Login from "./pages/Login";
// import Register from "./pages/Register";
// const About = lazy(() => import("./pages/About"));
// const HowItWorks = lazy(() => import("./pages/HowItWorks"));
// const Weather = lazy(() => import("./pages/Weather"));
// const DiseaseDetection = lazy(() => import("./pages/DiseaseDetection"));
// const Contact = lazy(() => import("./pages/Contact"));
// const Privacy = lazy(() => import("./pages/Privacy"));
// const Terms = lazy(() => import("./pages/Terms"));
// const DesignSystem = lazy(() => import("./pages/DesignSystem"));
// import ComingSoon from "./pages/ComingSoon";
// import NotFound from "./pages/NotFound";
// import { PageLoader } from "./components/ui/Loader";
// const Marketplace = lazy(() => import("./pages/Marketplace"));
// const MandiPrices = lazy(() => import("./pages/MandiPrices"));

// const plannedPublicRoutes = ["forgot-password"];

// export default function App() {
//   return (
//     <Suspense fallback={<PageLoader />}>
//       <Routes>
//         <Route element={<PublicLayout />}>
//           <Route index element={<Home />} />
//           <Route path="about" element={<About />} />
//           <Route path="how-it-works" element={<HowItWorks />} />
//           <Route path="marketplace" element={<Marketplace />} />
//           <Route path="mandi-prices" element={<MandiPrices />} />
//           <Route path="weather" element={<Weather />} />
//           <Route path="disease-detection" element={<DiseaseDetection />} />
//           <Route path="contact" element={<Contact />} />
//           <Route path="privacy" element={<Privacy />} />
//           <Route path="terms" element={<Terms />} />
//           <Route path="design-system" element={<DesignSystem />} />
//           <Route path="login" element={<Login />} />
//           <Route path="register" element={<Register />} />
//           {plannedPublicRoutes.map((path) => (
//             <Route key={path} path={path} element={<ComingSoon />} />
//           ))}
//           <Route path="*" element={<NotFound />} />
//         </Route>

//         {["farmer", "buyer", "admin"].map((role) => (
//           <Route
//             key={role}
//             path={role}
//             element={
//               <ProtectedRoute allowedRoles={[role]}>
//                 <DashboardLayout role={role} />
//               </ProtectedRoute>
//             }
//           >
//             <Route index element={<ComingSoon />} />
//             <Route path="*" element={<ComingSoon />} />
//           </Route>
//         ))}
//       </Routes>
//     </Suspense>
//   );
// }

import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import PublicLayout from "./components/layout/PublicLayout";
import DashboardLayout from "./components/layout/DashboardLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyEmail from "./pages/VerifyEmail";
import ResendVerification from "./pages/ResendVerification";
import ChangePassword from "./pages/ChangePassword";
const About = lazy(() => import("./pages/About"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const Weather = lazy(() => import("./pages/Weather"));
const DiseaseDetection = lazy(() => import("./pages/DiseaseDetection"));
const Contact = lazy(() => import("./pages/Contact"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const DesignSystem = lazy(() => import("./pages/DesignSystem"));
const Marketplace = lazy(() => import("./pages/Marketplace"));
const MandiPrices = lazy(() => import("./pages/MandiPrices"));
import ComingSoon from "./pages/ComingSoon";
import NotFound from "./pages/NotFound";
import { PageLoader } from "./components/ui/Loader";

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="how-it-works" element={<HowItWorks />} />
          <Route path="marketplace" element={<Marketplace />} />
          <Route path="mandi-prices" element={<MandiPrices />} />
          <Route path="weather" element={<Weather />} />
          <Route path="disease-detection" element={<DiseaseDetection />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="design-system" element={<DesignSystem />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password/:token" element={<ResetPassword />} />
          <Route path="verify-email/:token" element={<VerifyEmail />} />
          <Route path="resend-verification" element={<ResendVerification />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/account/change-password" element={<ChangePassword />} />
        </Route>
        {["farmer", "buyer", "admin"].map((role) => (
          <Route key={role} path={role} element={<ProtectedRoute allowedRoles={[role]}><DashboardLayout role={role} /></ProtectedRoute>}>
            <Route index element={<ComingSoon />} />
            <Route path="*" element={<ComingSoon />} />
          </Route>
        ))}
      </Routes>
    </Suspense>
  );
}
