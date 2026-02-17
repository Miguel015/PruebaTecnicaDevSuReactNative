export async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const BASE_URL = 'http://localhost:3002';
  const res = await fetch(`${BASE_URL}${path}`, init);
  const text = await res.text();
  let json: unknown = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch (e) {
    json = { raw: text } as unknown;
  }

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

  return json as T;
}
