import { queryOptions } from "@tanstack/react-query";

import {
  getAllOrders,
  getMyOrders,
} from "./orders.api";

import { queryKeys } from "../../lib/queryKeys";

export const myOrdersQueryOptions = () =>
  queryOptions({
    queryKey: [queryKeys.ORDERS, "my-orders"],
    queryFn: getMyOrders,
  });

export const allOrdersQueryOptions = () =>
  queryOptions({
    queryKey: [queryKeys.ORDERS, "all-orders"],
    queryFn: getAllOrders,
  });