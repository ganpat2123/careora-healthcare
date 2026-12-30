import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loader from "./Loader.jsx";

export default function ProtectedRoute({ roles, allowedRoles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const effectiveRoles = roles || allowedRoles;

  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  if (effectiveRoles && !effectiveRoles.includes(user.role)) {
    return (
      <Navigate
        to={
          user.role === "admin"
            ? "/admin/dashboard"
            : user.role === "doctor"
              ? "/doctor/dashboard"
              : "/dashboard"
        }
        replace
      />
    );
  }
  return children;
}
