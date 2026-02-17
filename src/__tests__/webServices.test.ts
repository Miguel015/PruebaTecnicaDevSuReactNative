import * as ws from '../../web/src/services';

describe('web services', () => {
  const gf = global as unknown as { fetch: jest.Mock };

  beforeEach(() => { gf.fetch = jest.fn(); });

  test('listProducts returns array when data present', async () => {
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify({ data: [{ id: 'a', name: 'A', description: '', logo: '', date_release: '', date_revision: '' }] }) });
    const res = await ws.listProducts();
    expect(Array.isArray(res)).toBe(true);
    expect(res[0].id).toBe('a');
  });

  test('verifyId true/false', async () => {
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify(true) });
    expect(await ws.verifyId('x')).toBe(true);
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 200, text: async () => JSON.stringify(false) });
    expect(await ws.verifyId('y')).toBe(false);
  });

  test('createProduct forwards response', async () => {
    const payload = { id: 't', name: 'n', description: '', logo: '', date_release: '', date_revision: '' };
    gf.fetch.mockResolvedValueOnce({ ok: true, status: 201, text: async () => JSON.stringify({ data: payload }) });
    const r = await ws.createProduct(payload as any);
    expect(r).toBeTruthy();
  });
  
  test('call handles non-JSON error body and uses statusText', async () => {
    gf.fetch.mockResolvedValueOnce({ ok: false, status: 500, statusText: 'Bad', text: async () => 'oops' });
    try {
      await ws.call('/bp/x');
      throw new Error('expected to throw');
    } catch (e) {
      const err = e as Error & { status?: number; data?: unknown };
      expect(err.message).toBe('Bad');
      expect(err.status).toBe(500);
      expect(err.data).toEqual({ raw: 'oops' });
    }
  });
});
