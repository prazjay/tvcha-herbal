import { type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getCustomerToken } from "../api/client";
import { ROUTES } from "../constants/routes";

interface CustomerRouteProps {
  children: ReactNode;
}

export function CustomerRoute({ children }: CustomerRouteProps) {
  const location = useLocation();
  const token = getCustomerToken();
  if (token == null || token === "") {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`${ROUTES.CUSTOMER_LOGIN}?redirect=${redirect}`} replace />;
  }
  return <>{children}</>;
}
