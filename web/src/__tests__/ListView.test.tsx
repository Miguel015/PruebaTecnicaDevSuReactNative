// ensure single React instance
const rootReact = require('../../../node_modules/react');
jest.doMock('react', () => rootReact);
const React = require('react');
const rtl = require('@testing-library/react');
const { render, cleanup, waitFor } = rtl;
const { fireEvent } = rtl;

// mock navigation
let navMock = { navigate: jest.fn() };
jest.mock('../navigation', () => ({ useNav: () => navMock }));

// mock services
jest.mock('../services', () => ({ listProducts: jest.fn() }));
const { listProducts } = require('../services');

const ListView = require('../views/ListView').default;

describe('ListView', () => {
  afterEach(() => { cleanup(); jest.resetAllMocks(); navMock.navigate = jest.fn(); });

  it('shows empty state when no products', async () => {
    (listProducts as jest.Mock).mockResolvedValueOnce([]);
    render(React.createElement(ListView));
    await waitFor(() => expect(listProducts).toHaveBeenCalled());
    expect(rtl.screen.getByText(/No hay productos/i)).toBeTruthy();
  });

  it('shows list and count and navigates on item click', async () => {
    (listProducts as jest.Mock).mockResolvedValueOnce([{ id: 'a1', name: 'A1', description: 'D' }, { id: 'b2', name: 'B2', description: 'D2' }]);
    const { container } = render(React.createElement(ListView));
    await waitFor(() => expect(listProducts).toHaveBeenCalled());
    expect(rtl.screen.getByText(/2 productos/i)).toBeTruthy();
    const cards = container.querySelectorAll('.card');
    expect(cards.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(cards[0]);
    expect(navMock.navigate).toHaveBeenCalledWith({ name: 'detail', id: 'a1' });
  });

  it('filters results by search query', async () => {
    (listProducts as jest.Mock).mockResolvedValueOnce([{ id: 'a1', name: 'Alpha', description: 'D' }, { id: 'b2', name: 'Beta', description: 'D2' }]);
    render(React.createElement(ListView));
    await waitFor(() => expect(listProducts).toHaveBeenCalled());
    const input = rtl.screen.getByPlaceholderText(/Buscar/i);
    fireEvent.change(input, { target: { value: 'alpha' } });
    expect(rtl.screen.getByText(/Alpha/i)).toBeTruthy();
    expect(rtl.screen.queryByText(/Beta/i)).toBeNull();
  });

  it('shows error message when listProducts throws', async () => {
    (listProducts as jest.Mock).mockRejectedValueOnce(new Error('List failed'));
    render(React.createElement(ListView));
    await waitFor(() => expect(listProducts).toHaveBeenCalled());
    expect(rtl.screen.getByText(/List failed/i)).toBeTruthy();
  });
});
