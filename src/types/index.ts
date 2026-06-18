// Product types
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: Category;
  collections: Collection[];
  image?: string;
  sku: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductFormData {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId: string;
  collections: string[];
  sku: string;
  image: string;
}

// User types
export interface User {
  id: string;
  email: string;
  role: 'admin' | 'user';
}

// API response types
export interface ProductsResponse {
  products: Product[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

// Filter types
export interface ProductFilters {
  search?: string;
  category?: string;
  collection?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface CategoryFormData {
  name: string;
  slug?: string;
  description?: string;
  icon?: string;
}

export interface CollectionFormData {
  name: string;
  slug?: string;
  description?: string;
  icon?: string;
}
