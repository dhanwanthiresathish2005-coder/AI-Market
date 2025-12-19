import React, { ReactNode } from "react";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const buyerProfile = localStorage.getItem("buyerProfile");
  const guestAccess = localStorage.getItem("guestAccess"); // 👈 check guest flag

  if (!buyerProfile && !guestAccess) {
    // ❌ neither buyer nor guest → send to registration
    return <Navigate to="/buyer-registration" replace />;
  }

  // ✅ buyer or guest → allow access
  return <>{children}</>;
};

export default ProtectedRoute;
