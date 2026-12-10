import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createOrder,
  updateOrderStatus,
} from "./orders.api";

import {
  allOrdersQueryOptions,
  myOrdersQueryOptions,
} from "./orders.queries";

import { queryKeys } from "../../lib/queryKeys";

import type {
  CreateOrderRequest,
  UpdateOrderStatusRequest,
} from "./orders.types";

export function useMyOrders() {
  return useQuery(myOrdersQueryOptions());
}

export function useAllOrders() {
  return useQuery(allOrdersQueryOptions());
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateOrderRequest) =>
      createOrder(request),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [queryKeys.ORDERS],
        }),
        queryClient.invalidateQueries({
          queryKey: [queryKeys.PRODUCTS],
        }),
      ]);
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateOrderStatusRequest) =>
      updateOrderStatus(request),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [queryKeys.ORDERS],
      });
    },
  });
}