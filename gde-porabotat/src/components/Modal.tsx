import { useEffect } from 'react';
import type { ReactNode } from 'react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  blockClose?: boolean;
}

export default function Modal({ title, onClose, children, blockClose = false }: ModalProps) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !blockClose) onClose();
    };
    document.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, blockClose]);

  return (
    <div
      className="overlay"
      onMouseDown={(event) => {
        if (!blockClose && event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <header className="modal__head">
          <h2 className="modal__title">{title}</h2>
          <button
            type="button"
            className="icon-button"
            onClick={() => {
              if (!blockClose) onClose();
            }}
            aria-label="Закрыть"
          >
            ×
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
