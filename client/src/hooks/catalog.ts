import { api } from '../api/client.ts';
import { useAsync } from './useAsync.ts';
import type { Category } from '../types.ts';

export function useCategories() {
  return useAsync<Category[]>(() => api.listCategories(), []);
}