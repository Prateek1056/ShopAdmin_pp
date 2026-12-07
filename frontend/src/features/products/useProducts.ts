import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  productsQueryOptions,
  productByIdQueryOptions,
} from "./products.queries";

import { saveProduct, deleteProduct, uploadProductImage } from "./products.api";

import type {
  SaveProductRequestDto,
  DeleteProductRequestDto,
} from "./products.types";

import { queryKeys } from "../../lib/queryKeys";

// GET: All Products
export function useProducts() {
  return useQuery(productsQueryOptions());
}

// GET: Product By ID
export function useProductById(id: string) {
  return useQuery(productByIdQueryOptions(id));
}

// POST: Create or Update Product
export function useSaveProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: SaveProductRequestDto) => saveProduct(request),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [queryKeys.PRODUCTS],
      });
    },
  });
}

// POST: Delete Product

// POST: Delete Product
export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: DeleteProductRequestDto) => deleteProduct(request),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [queryKeys.PRODUCTS],
      });
    },
  });
}

// POST: Upload Product Image
export function useUploadProductImage() {
  return useMutation({
    mutationFn: (file: File) => uploadProductImage(file),
  });
}
