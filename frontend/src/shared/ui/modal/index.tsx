'use client';
import React from 'react';

interface P {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the dialog (read by screen readers). */
  label: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Accessible dialog: role="dialog", closes on Escape or backdrop click,
 * moves focus into the dialog and back to the trigger on close, and stops
 * the page behind it from scrolling.
 */
export const Modal = ({ open, onClose, label, children, className }: P) => {
  const panel = React.useRef<HTMLDivElement>(null);
  const close = React.useRef(onClose);

  React.useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  React.useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      trigger?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/30 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={
          'w-full max-w-[420px] rounded-card bg-white p-6 shadow-card outline-hidden ' +
          (className ?? '')
        }
      >
        {children}
      </div>
    </div>
  );
};
