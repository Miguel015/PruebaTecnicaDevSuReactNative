import { productsService } from '../services/products';

global.fetch = jest.fn();

function mockFetch(json: unknown, ok = true, status = 200) {
  const gf = global as unknown as { fetch: jest.Mock };
  gf.fetch.mockResolvedValueOnce({
    ok,
    status,
    text: async () => JSON.stringify(json)
  });
}

describe('productsService', () => {
  beforeEach(() => { const gf = global as unknown as { fetch: jest.Mock }; gf.fetch.mockClear(); });

  test('list returns data array', async () => {
    mockFetch({ data: [{ id: '1', name: 'X', description: '', logo: '', date_release: '', date_revision: '' }] });
    const res = await productsService.list();
    expect(res.length).toBe(1);
  });

  test('verifyId returns boolean', async () => {
    mockFetch(true);
    const ok = await productsService.verifyId('abc');
    expect(ok).toBe(true);
  });
});
