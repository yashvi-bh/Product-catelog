import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Category, CategoryFormData } from '@/types';
import { showToast } from '@/lib/toast';

const API_BASE = '/api/categories';

export function useCategories() {
  return useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      try {
        const response = await axios.get<Category[]>(API_BASE);
        return response.data;
      } catch (error: any) {
        console.error('Fetch categories query error:', error);
        throw new Error(error.response?.data?.error || 'Failed to fetch categories');
      }
    },
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation<Category, Error, CategoryFormData>({
    mutationFn: async (category) => {
      try {
        const response = await axios.post<Category>(API_BASE, category);
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.error || error.message || 'Failed to create category';
        throw new Error(message);
      }
    },
    onSuccess: (newCat) => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      showToast.success(`Category "${newCat.name}" added!`);
    },
    onError: (error) => {
      showToast.error(error.message || 'Failed to create category');
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation<{ message: string }, Error, string>({
    mutationFn: async (id) => {
      try {
        const response = await axios.delete<{ message: string }>(`${API_BASE}/${id}`);
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.error || error.message || 'Failed to delete category';
        throw new Error(message);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      showToast.success('Category deleted successfully!');
    },
    onError: (error) => {
      showToast.error(error.message || 'Failed to delete category');
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation<Category, Error, { id: string; data: CategoryFormData }>({
    mutationFn: async ({ id, data }) => {
      try {
        const response = await axios.put<Category>(`${API_BASE}/${id}`, data);
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.error || error.message || 'Failed to update category';
        throw new Error(message);
      }
    },
    onSuccess: (updatedCat) => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      showToast.success(`Category "${updatedCat.name}" updated!`);
    },
    onError: (error) => {
      showToast.error(error.message || 'Failed to update category');
    },
  });
}
