import React, { useEffect, useRef } from 'react';

export default function DeleteModal({ name, onConfirm, onCancel }: { name?: string; onConfirm: () => void; onCancel: () => void }) {
  useEffect(() => {
    const key = 'modalOpenCount';
    const prev = Number(document.body.dataset[key] || '0');
    const next = prev + 1;
    document.body.dataset[key] = String(next);
    document.body.classList.add('modal-open');
    // focus trap: focus first button and keep focus inside
    const sheet = document.querySelector('.modal .sheet') as HTMLElement | null;
    const firstButton = sheet ? sheet.querySelector('button') as HTMLElement | null : null;
    const focusable = () => sheet ? Array.from(sheet.querySelectorAll('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])')).filter(Boolean) as HTMLElement[] : [];
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const nodes = focusable();
      if (nodes.length === 0) return;
      const idx = nodes.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey) {
        const prevIdx = idx <= 0 ? nodes.length - 1 : idx - 1;
        nodes[prevIdx].focus();
        e.preventDefault();
      } else {
        const nextIdx = idx === nodes.length - 1 ? 0 : idx + 1;
        nodes[nextIdx].focus();
        e.preventDefault();
      }
    };
    if (firstButton) firstButton.focus();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      const now = Number(document.body.dataset[key] || '0') - 1;
      if (now <= 0) {
        delete document.body.dataset[key];
        document.body.classList.remove('modal-open');
      } else {
        document.body.dataset[key] = String(now);
      }
    };
  }, []);

  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="sheet">
        <h4>¿Estás seguro de eliminar el producto {name}?</h4>
        <div className="actions">
          <button className="confirm" onClick={onConfirm}>Confirmar</button>
          <button className="cancel" onClick={onCancel}>Cancelar</button>
        </div>
      </div>
    </div>
  );
}
