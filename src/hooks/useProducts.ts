import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Product, ProductFilters, ProductsResponse, ProductFormData } from '@/types';
import { showToast } from '@/lib/toast';

const API_BASE = '/api/products';

export function useProducts(filters: ProductFilters = {}) {
  return useQuery<ProductsResponse>({
    queryKey: ['products', filters],
    queryFn: async () => {
      try {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            params.append(key, String(value));
          }
        });
        const response = await axios.get<ProductsResponse>(`${API_BASE}?${params}`);
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.error || error.message || 'Failed to fetch products';
        console.error('Fetch products query error:', error);
        throw new Error(message);
      }
    },
  });
}

export function useProduct(id: string) {
  return useQuery<Product>({
    queryKey: ['product', id],
    queryFn: async () => {
      try {
        if (!id) throw new Error('Product ID is required');
        const response = await axios.get<Product>(`${API_BASE}/${id}`);
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.error || error.message || 'Failed to fetch product';
        console.error('Fetch product query error:', error);
        throw new Error(message);
      }
    },
    enabled: !!id,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation<Product, Error, ProductFormData>({
    mutationFn: async (product) => {
      try {
        const response = await axios.post<Product>(API_BASE, product);
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.error || error.message || 'Failed to create product';
        throw new Error(message);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      showToast.success('Product created successfully!');
    },
    onError: (error) => {
      showToast.error(error.message || 'Failed to create product');
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation<Product, Error, { id: string; data: Partial<ProductFormData> }>({
    mutationFn: async ({ id, data }) => {
      try {
        const response = await axios.put<Product>(`${API_BASE}/${id}`, data);
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.error || error.message || 'Failed to update product';
        throw new Error(message);
      }
    },
    onSuccess: (updatedProduct) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product', updatedProduct.id] });
      showToast.success('Product updated successfully!');
    },
    onError: (error) => {
      showToast.error(error.message || 'Failed to update product');
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation<{ message: string }, Error, string>({
    mutationFn: async (id) => {
      try {
        const response = await axios.delete<{ message: string }>(`${API_BASE}/${id}`);
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.error || error.message || 'Failed to delete product';
        throw new Error(message);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      showToast.success('Product deleted successfully!');
    },
    onError: (error) => {
      showToast.error(error.message || 'Failed to delete product');
    },
  });
}
