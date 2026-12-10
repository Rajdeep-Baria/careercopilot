import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { modalEnter, modalExit } from '../../utils/motion';

export function Modal({ isOpen, onClose, title, children, footer, className = '' }) {
  const [isRendered, setIsRendered] = useState(isOpen);
  const backdropRef = useRef(null);
  const dialogRef = useRef(null);
  const isClosingRef = useRef(false);

  // Sync rendered state with isOpen
  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      isClosingRef.current = false;
      document.body.style.overflow = 'hidden';
    } else if (isRendered && !isClosingRef.current) {
      handleExit();
    }
  }, [isOpen]);

  // Trigger GSAP entrance animation once mounted in DOM
  useEffect(() => {
    if (isRendered && dialogRef.current) {
      modalEnter(dialogRef.current, backdropRef.current);
    }
  }, [isRendered]);

  // Clean exit animation before unmounting
  const handleExit = () => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    modalExit(dialogRef.current, backdropRef.current, () => {
      document.body.style.overflow = '';
      setIsRendered(false);
      isClosingRef.current = false;
      onClose?.();
    });
  };

  // Keyboard Escape listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isRendered) {
        handleExit();
      }
    };
    if (isRendered) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isRendered]);

  if (!isRendered || typeof document === 'undefined') return null;

  const modalJSX = (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      onClick={handleExit}
      className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        data-scroll-ignore="true"
        className={`relative w-full max-w-lg bg-surface-light rounded-3xl p-6 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-border-subtle ${className}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border-subtle">
          <h3 className="font-headline-md text-title-sm font-bold text-text-primary">{title}</h3>
          <button
            onClick={handleExit}
            className="p-1 rounded-full text-text-secondary hover:text-text-primary hover:bg-surface-container-high transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content (100% native scroll, excluded from smoother) */}
        <div
          data-scroll-ignore="true"
          className="py-4 overflow-y-auto flex-1 overscroll-contain"
        >
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="pt-4 border-t border-border-subtle flex justify-end space-x-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalJSX, document.body);
}

export default Modal;
