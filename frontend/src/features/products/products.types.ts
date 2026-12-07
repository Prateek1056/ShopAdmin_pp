export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stockQuantity: number;
  isActive: boolean;
  imageUrl: string;
  imagePublicId: string;
}

export interface CloudinaryImageResult {
  url: string;
  publicId: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: {
    message: string;
  }[];
}

export interface SaveProductRequestDto {
  id?: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stockQuantity: number;
  imageUrl?: string;
  isActive?: boolean;
  imagePublicId?: string;
}

export interface DeleteProductRequestDto {
  id: string;
} 