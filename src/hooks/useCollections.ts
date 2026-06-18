import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Collection, CollectionFormData } from '@/types';
import { showToast } from '@/lib/toast';

const API_BASE = '/api/collections';

export function useCollections() {
  return useQuery<Collection[]>({
    queryKey: ['collections'],
    queryFn: async () => {
      try {
        const response = await axios.get<Collection[]>(API_BASE);
        return response.data;
      } catch (error: any) {
        console.error('Fetch collections query error:', error);
        throw new Error(error.response?.data?.error || 'Failed to fetch collections');
      }
    },
  });
}

export function useCreateCollection() {
  const queryClient = useQueryClient();
  return useMutation<Collection, Error, CollectionFormData>({
    mutationFn: async (collection) => {
      try {
        const response = await axios.post<Collection>(API_BASE, collection);
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.error || error.message || 'Failed to create collection';
        throw new Error(message);
      }
    },
    onSuccess: (newCat) => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      showToast.success(`Collection "${newCat.name}" added!`);
    },
    onError: (error) => {
      showToast.error(error.message || 'Failed to create collection');
    },
  });
}

export function useDeleteCollection() {
  const queryClient = useQueryClient();
  return useMutation<{ message: string }, Error, string>({
    mutationFn: async (id) => {
      try {
        const response = await axios.delete<{ message: string }>(`${API_BASE}/${id}`);
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.error || error.message || 'Failed to delete collection';
        throw new Error(message);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      showToast.success('Collection deleted successfully!');
    },
    onError: (error) => {
      showToast.error(error.message || 'Failed to delete collection');
    },
  });
}

export function useUpdateCollection() {
  const queryClient = useQueryClient();
  return useMutation<Collection, Error, { id: string; data: CollectionFormData }>({
    mutationFn: async ({ id, data }) => {
      try {
        const response = await axios.put<Collection>(`${API_BASE}/${id}`, data);
        return response.data;
      } catch (error: any) {
        const message = error.response?.data?.error || error.message || 'Failed to update collection';
        throw new Error(message);
      }
    },
    onSuccess: (updatedCol) => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      showToast.success(`Collection "${updatedCol.name}" updated!`);
    },
    onError: (error) => {
      showToast.error(error.message || 'Failed to update collection');
    },
  });
}
