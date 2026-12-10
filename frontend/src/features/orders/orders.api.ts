import { ApiUtility } from "../../lib/apiUtility";

import type {
  CreateOrderRequest,
  Order,
  UpdateOrderStatusRequest,
} from "./orders.types";

export const createOrder = (request: CreateOrderRequest) =>
  ApiUtility.post<Order>("/Orders/Create", request);

export const getMyOrders = () =>
  ApiUtility.get<Order[]>("/Orders/MyOrders");

export const getAllOrders = () =>
  ApiUtility.get<Order[]>("/Orders/GetAll");

export const updateOrderStatus = (
  request: UpdateOrderStatusRequest,
) =>
  ApiUtility.post<boolean>("/Orders/UpdateStatus", request);