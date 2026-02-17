import { Product } from '../features/products/types';
import { fetchJson } from '../api/api';

export type ListResponse = { data: Product[] };

export const productsService = {
  async list(): Promise<Product[]> {
    const res = await fetchJson<ListResponse>('/bp/products');
    return res.data || [];
  },
  async get(id: string): Promise<Product> {
    const res = await fetchJson<{ data: Product }>(`/bp/products/${id}`);
    return res.data;
  },
  async verifyId(id: string): Promise<boolean> {
    const res = await fetchJson<boolean>(`/bp/products/verification/${id}`);
    return res === true;
  },
  async create(payload: Product): Promise<void> {
    await fetchJson('/bp/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  },
  async update(id: string, payload: Partial<Product>): Promise<void> {
    await fetchJson(`/bp/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  },
  async remove(id: string): Promise<void> {
    await fetchJson(`/bp/products/${id}`, { method: 'DELETE' });
  }
};
