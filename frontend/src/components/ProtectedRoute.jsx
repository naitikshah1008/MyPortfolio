import { Navigate } from "react-router-dom";
import { useEffect } from "react";
import useAuthStore from "../store/authStore";

// True when the JWT is missing, unreadable or past its expiry time.
const isTokenExpired = (token) => {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload));
    return typeof exp === "number" && exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, user, token, logout } = useAuthStore();
  const expired = isAuthenticated && isTokenExpired(token);

  useEffect(() => {
    if (expired) logout();
  }, [expired, logout]);

  if (!isAuthenticated || !user || expired) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
