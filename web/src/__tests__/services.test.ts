import { listProducts, verifyId, createProduct, Product } from '../services';

describe('services', () => {
  const realFetch = global.fetch;

  afterEach(() => {
    global.fetch = realFetch;
    jest.restoreAllMocks();
  });

  test('verifyId returns true when backend returns true', async () => {
    global.fetch = jest.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => 'true',
    } as unknown as Response));

    await expect(verifyId('abc')).resolves.toBe(true);
  });

  test('verifyId throws with 404 message when not found', async () => {
    global.fetch = jest.fn(async () => ({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      text: async () => JSON.stringify({ message: 'Not found' }),
    } as unknown as Response));

    await expect(verifyId('missing')).rejects.toMatchObject({ message: 'Not found', status: 404 });
  });

  test('createProduct throws on 400 with non-json body falling back to statusText', async () => {
    global.fetch = jest.fn(async () => ({
      ok: false,
      status: 400,
      statusText: 'Bad Request',
      text: async () => 'Bad',
    } as unknown as Response));

    const p: Product = { id: '1', name: 'x', description: '', logo: '', date_release: '', date_revision: '' };
    await expect(createProduct(p)).rejects.toMatchObject({ message: 'Bad Request', status: 400 });
  });

  test('listProducts returns [] when response has no data', async () => {
    global.fetch = jest.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({}),
    } as unknown as Response));

    await expect(listProducts()).resolves.toEqual([]);
  });

  test('listProducts returns data array when present', async () => {
    const payload = { data: [{ id: 'a', name: 'A', description: '', logo: '', date_release: '', date_revision: '' }] };
    global.fetch = jest.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(payload),
    } as unknown as Response));

    await expect(listProducts()).resolves.toHaveLength(1);
  });
});
