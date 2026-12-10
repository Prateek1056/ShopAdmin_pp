import { Navigate, Outlet } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { authQueryOptions } from "../features/auth/auth.queries";

export default function CustomerRoute() {
  const { data: user, isLoading } = useQuery(authQueryOptions());

  if (isLoading) {
    return <div className="p-10 text-center">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "User") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}