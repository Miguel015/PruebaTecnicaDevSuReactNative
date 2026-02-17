import { productsService } from '../services/products';

jest.mock('../api/api', () => ({ fetchJson: jest.fn() }));
import { fetchJson } from '../api/api';
const mockedFetch = fetchJson as unknown as jest.Mock;

describe('productsService', () => {
  beforeEach(() => mockedFetch.mockReset());

  test('list returns empty array when data missing', async () => {
    mockedFetch.mockResolvedValueOnce({} as any);
    const res = await productsService.list();
    expect(res).toEqual([]);
  });

  test('get returns product', async () => {
    const p = { id: '1', name: 'X', description: '', logo: '', date_release: '', date_revision: '' };
    mockedFetch.mockResolvedValueOnce({ data: p });
    const res = await productsService.get('1');
    expect(res).toEqual(p);
  });

  test('verifyId returns true/false', async () => {
    mockedFetch.mockResolvedValueOnce(true);
    expect(await productsService.verifyId('x')).toBe(true);
    mockedFetch.mockResolvedValueOnce(false);
    expect(await productsService.verifyId('y')).toBe(false);
  });

  test('create/update/remove call fetchJson with expected args', async () => {
    mockedFetch.mockResolvedValue(undefined);
    const payload = { id: 't', name: 'n', description: '', logo: '', date_release: '', date_revision: '' };
    await productsService.create(payload as any);
    expect(mockedFetch).toHaveBeenCalledWith('/bp/products', expect.objectContaining({ method: 'POST' }));

    await productsService.update('t', { name: 'z' });
    expect(mockedFetch).toHaveBeenCalledWith('/bp/products/t', expect.objectContaining({ method: 'PUT' }));

    await productsService.remove('t');
    expect(mockedFetch).toHaveBeenCalledWith('/bp/products/t', expect.objectContaining({ method: 'DELETE' }));
  });
});
