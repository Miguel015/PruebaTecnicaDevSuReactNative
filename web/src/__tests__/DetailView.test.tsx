// ensure tests use the root React instance (avoid duplicate React copies)
const rootReact = require('../../../node_modules/react');
jest.doMock('react', () => rootReact);
const React = require('react');
require('@testing-library/jest-dom');
const rtl = require('@testing-library/react');
const { render, waitFor } = rtl;
const { fireEvent } = require('@testing-library/react');
// will import DetailView dynamically in each test to allow mocking navigation per-test

// mock services
jest.mock('../services', () => ({
  call: jest.fn(),
}));

let navMock = { navigate: jest.fn() };
jest.mock('../navigation', () => ({ useNav: () => navMock }));

const { call } = require('../services');

describe('DetailView', () => {
  beforeEach(() => { jest.resetAllMocks(); });

  it('shows placeholder when image missing', async () => {
    (call as jest.Mock).mockResolvedValueOnce({ data: { id: 'p1', name: 'Producto 1', description: 'Desc', logo: '', date_release: '2024-01-01', date_revision: '2025-01-01' } });
    let Detail: any;
    try {
      Detail = require('../views/DetailView').default;
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('DetailView require error:', err);
      throw err;
    }
    // debug logs
    // eslint-disable-next-line no-console
    console.log('Detail test: before render');
    render(React.createElement(Detail, { id: 'p1' }));
    // eslint-disable-next-line no-console
    console.log('Detail test: after render');
    await waitFor(() => expect(call).toHaveBeenCalled());
    // eslint-disable-next-line no-console
    console.log('Detail test: after call mock');
    const placeholder = rtl.screen.queryByText(/Sin imagen/i);
    // eslint-disable-next-line no-console
    console.log('Detail test: placeholder?', !!placeholder);
    expect(placeholder).toBeTruthy();
  });

  it('back button calls navigate to list', async () => {
    const navigate = jest.fn();
    // set the mock navigate for this test
    navMock.navigate = navigate;
      const Detail = require('../views/DetailView').default;

    (call as jest.Mock).mockResolvedValueOnce({ data: { id: 'p2', name: 'P2', description: '', logo: '', date_release: '2024-01-01', date_revision: '2025-01-01' } });
    const { getByLabelText } = render(React.createElement(Detail, { id: 'p2' }));
    await waitFor(() => expect(call).toHaveBeenCalled());
    const back = getByLabelText(/Volver/i);
    fireEvent.click(back);
    expect(navigate).toHaveBeenCalledWith({ name: 'list' });
  });

  it('opens modal and confirms delete', async () => {
    const navigate = jest.fn();
    navMock.navigate = navigate;
      const Detail = require('../views/DetailView').default;

    // first call: fetch product
    (call as jest.Mock).mockResolvedValueOnce({ data: { id: 'p3', name: 'P3', description: 'D', logo: '', date_release: '2024-01-01', date_revision: '2025-01-01' } });
    // second call: delete
    (call as jest.Mock).mockResolvedValueOnce({});

    render(React.createElement(Detail, { id: 'p3' }));
    await waitFor(() => expect(call).toHaveBeenCalled());

    const eliminar = await rtl.screen.findByRole('button', { name: /Eliminar/i });
    fireEvent.click(eliminar);
    const confirmar = await rtl.screen.findByRole('button', { name: /Confirmar/i });
    fireEvent.click(confirmar);

    await waitFor(() => expect(call).toHaveBeenCalledWith('/bp/products/p3', { method: 'DELETE' }));
    // after delete navigate called
    await waitFor(() => expect(navigate).toHaveBeenCalledWith({ name: 'list' }));
  });

  it('shows load error when initial fetch fails', async () => {
    (call as jest.Mock).mockRejectedValueOnce(Object.assign(new Error('Load failed'), { status: 500 }));
    const Detail = require('../views/DetailView').default;
    render(React.createElement(Detail, { id: 'bad' }));
    expect(await rtl.screen.findByText(/Load failed/i)).toBeTruthy();
  });

  it('shows error when delete fails and does not navigate', async () => {
    const navigate = jest.fn();
    navMock.navigate = navigate;
    const Detail = require('../views/DetailView').default;

    // first call: fetch product
    (call as jest.Mock).mockResolvedValueOnce({ data: { id: 'p4', name: 'P4', description: 'X', logo: '', date_release: '2024-01-01', date_revision: '2025-01-01' } });
    // second call: delete fails
    (call as jest.Mock).mockRejectedValueOnce(Object.assign(new Error('Delete failed'), { status: 500 }));

    render(React.createElement(Detail, { id: 'p4' }));
    await waitFor(() => expect(call).toHaveBeenCalled());

    const eliminar = await rtl.screen.findByRole('button', { name: /Eliminar/i });
    fireEvent.click(eliminar);
    const confirmar = await rtl.screen.findByRole('button', { name: /Confirmar/i });
    fireEvent.click(confirmar);

    await waitFor(() => expect(call).toHaveBeenCalledWith('/bp/products/p4', { method: 'DELETE' }));
    // error message should be displayed and navigate not called
    expect(await rtl.screen.findByText(/Delete failed/i)).toBeTruthy();
    expect(navigate).not.toHaveBeenCalledWith({ name: 'list' });
  });
});
