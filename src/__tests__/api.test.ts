import { fetchJson } from '../api/api';

describe('fetchJson', () => {
  beforeEach(() => { const gf = global as unknown as { fetch: jest.Mock }; gf.fetch = jest.fn(); });

  test('throws on non-ok with json message', async () => {
    const gf = global as unknown as { fetch: jest.Mock };
    gf.fetch.mockResolvedValueOnce({ ok: false, status: 400, text: async () => JSON.stringify({ message: 'bad' }) });
    try {
      await fetchJson('/test');
      throw new Error('should have thrown');
    } catch (e: unknown) {
      const err = e as { status?: number; message?: string; data?: unknown };
      expect(err.status).toBe(400);
      expect(typeof err.message).toBe('string');
      expect(err.data).toEqual({ message: 'bad' });
    }
  });

  test('parses json on ok', async () => {
    const gf = global as unknown as { fetch: jest.Mock };
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify({ hello: 'world' }) });
    const res = await fetchJson('/ok');
    expect(res).toEqual({ hello: 'world' });
  });

  test('attaches raw text when response body is not JSON', async () => {
    const gf = global as unknown as { fetch: jest.Mock };
    gf.fetch.mockResolvedValueOnce({ ok: false, status: 400, text: async () => 'not-json-body' });
    try {
      await fetchJson('/raw');
      throw new Error('should have thrown');
    } catch (e: unknown) {
      const err = e as { status?: number; data?: unknown };
      expect(err.status).toBe(400);
      expect(err.data).toEqual({ raw: 'not-json-body' });
    }
  });
});
