// ensure tests use the root React instance
const rootReact = require('../../../node_modules/react');
jest.doMock('react', () => rootReact);
const React = require('react');
const { render, screen, cleanup } = require('@testing-library/react');
const { fireEvent } = require('@testing-library/react');

import DeleteModal from '../components/DeleteModal';

describe('DeleteModal', () => {
  afterEach(() => { cleanup(); document.body.classList.remove('modal-open'); });

  it('calls onConfirm and onCancel and toggles body class', () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    const { unmount } = render(React.createElement(DeleteModal, { name: 'X', onConfirm, onCancel }));

    // body class added on mount
    expect(document.body.classList.contains('modal-open')).toBe(true);

    const confirmBtn = screen.getByRole('button', { name: /Confirmar/i });
    const cancelBtn = screen.getByRole('button', { name: /Cancelar/i });

    fireEvent.click(confirmBtn);
    expect(onConfirm).toHaveBeenCalled();

    fireEvent.click(cancelBtn);
    expect(onCancel).toHaveBeenCalled();

    unmount();
    // body class removed on unmount
    expect(document.body.classList.contains('modal-open')).toBe(false);
  });

  it('keeps body.modal-open when multiple modals are mounted until last unmount', () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    const { unmount: u1 } = render(React.createElement(DeleteModal, { name: 'A', onConfirm, onCancel }));
    const { unmount: u2 } = render(React.createElement(DeleteModal, { name: 'B', onConfirm, onCancel }));

    expect(document.body.classList.contains('modal-open')).toBe(true);

    // unmount first modal -> class still present
    u1();
    expect(document.body.classList.contains('modal-open')).toBe(true);

    // unmount second modal -> class removed
    u2();
    expect(document.body.classList.contains('modal-open')).toBe(false);
  });
});
