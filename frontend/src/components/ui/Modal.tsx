import { useEffect, type PropsWithChildren } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps extends PropsWithChildren {
  open: boolean;
  onClose: () => void;
  title?: string;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.classList.add('modal-open');
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, open]);

  if (!open) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-40 grid place-items-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-xl bg-noir-900 rounded-[1.25rem] border border-white/[0.06] shadow-elevated"
        role="dialog"
        aria-modal="true"
        aria-label={title ?? 'Dialog'}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-6 py-5 border-b border-white/[0.05]">
          {title ? <h2 className="font-serif text-xl text-sand-50 font-medium">{title}</h2> : <div />}
          <button className="cursor-pointer text-sand-400 hover:text-sand-50 w-8 h-8 grid place-items-center rounded-lg bg-white/[0.03] text-lg transition-colors duration-200" type="button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
