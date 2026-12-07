import { ApiUtility } from "../../lib/apiUtility";

import type {
  Product,
  SaveProductRequestDto,
  DeleteProductRequestDto,
  CloudinaryImageResult,
} from "./products.types";

// GET ALL PRODUCTS
export const getProducts = async (): Promise<Product[]> => {
  return ApiUtility.get<Product[]>("/Product/GetAll");
};

// GET PRODUCT BY ID
export const getProductById = async (id: string): Promise<Product> => {
  return ApiUtility.get<Product>(`/Product/GetById/${id}`);
};

// CREATE OR UPDATE PRODUCT
export const saveProduct = async (
  request: SaveProductRequestDto,
): Promise<boolean> => {
  return ApiUtility.post<boolean>("/Product/Save", request);
};

// DELETE PRODUCT
export const deleteProduct = async (
  request: DeleteProductRequestDto,
): Promise<boolean> => {
  return ApiUtility.post<boolean>("/Product/Delete", request);
};

// UPLOAD PRODUCT IMAGE
export const uploadProductImage = async (
  file: File,
): Promise<CloudinaryImageResult> => {
  const formData = new FormData();

  formData.append("file", file);

    return ApiUtility.post<CloudinaryImageResult>(
      "/Product/UploadImage",
      formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
};
