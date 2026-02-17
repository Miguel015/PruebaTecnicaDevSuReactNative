const BASE = 'http://localhost:3002';

export async function call(path: string, init?: RequestInit) {
  const res = await fetch(BASE + path, init);
  const text = await res.text();
  let json: unknown = {};
  try { json = text ? JSON.parse(text) : {}; } catch (e) { json = { raw: text } as unknown; }

  function extractMessage(j: unknown): string | undefined {
    if (j && typeof j === 'object' && 'message' in (j as Record<string, unknown>)) {
      const m = (j as Record<string, unknown>).message;
      return m === undefined ? undefined : String(m);
    }
    return undefined;
  }

  if (!res.ok) {
    const message = extractMessage(json) || res.statusText;
    const err = new Error(message) as Error & { status?: number; data?: unknown };
    err.status = res.status;
    err.data = json;
    throw err;
  }
  return json as unknown;
}

export type Product = { id: string; name: string; description: string; logo: string; date_release: string; date_revision: string };

export async function listProducts(): Promise<Product[]> {
  const r = await call('/bp/products');
  return (r && typeof r === 'object' && 'data' in (r as Record<string, unknown>)) ? ((r as Record<string, unknown>).data as Product[]) : [];
}
export async function verifyId(id: string): Promise<boolean> {
  const r = await call('/bp/products/verification/' + encodeURIComponent(id));
  return r === true;
}
export async function createProduct(payload: Product) {
  const r = await call('/bp/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  return r;
}
