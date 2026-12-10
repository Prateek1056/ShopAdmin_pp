import {Spin } from "antd";

import { useAuth } from "../../features/auth/useAuth";

import AdminProducts from "./AdminProducts";

import UserProducts from "./UserProducts";

function Products() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <Spin fullscreen />;
  }

  if (user?.role === "Admin") {
    return <AdminProducts />;
  }

  return <UserProducts />;
}

export default Products;