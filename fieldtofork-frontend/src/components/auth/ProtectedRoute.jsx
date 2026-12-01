// import { Navigate, useLocation } from "react-router-dom";
// import { useAuth } from "../../context/AuthContext";
// import { PageLoader } from "../ui/Loader";

// export default function ProtectedRoute({ children, allowedRoles }) {
//   const { user, loading, isAuthenticated } = useAuth();
//   const location = useLocation();

//   if (loading) return <PageLoader />;
//   if (!isAuthenticated) {
//     return <Navigate to="/login" replace state={{ from: location }} />;
//   }
//   if (allowedRoles?.length && !allowedRoles.includes(user.role)) {
//     return <Navigate to={`/${user.role}`} replace />;
//   }

//   return children;
// }


import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { PageLoader } from "../ui/Loader";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  if (allowedRoles?.length && !allowedRoles.includes(user.role)) return <Navigate to={`/${user.role}`} replace />;
  return children || <Outlet />;
}
