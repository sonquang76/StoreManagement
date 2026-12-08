import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';

interface ModalWrapperProps {
  maxWidth?: string;
  children: React.ReactNode;
}

export function ModalWrapper({ maxWidth = 'max-w-lg', children }: ModalWrapperProps) {
  const { closeModal } = useApp();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeModal]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-40 bg-[#2C221E]/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div
        className={`animate-modal-enter bg-white rounded-2xl border border-[#EAE3DA] shadow-2xl w-full ${maxWidth} overflow-hidden my-auto`}
      >
        {children}
      </div>
    </div>
  );
}
