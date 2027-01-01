'use client';
import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Toast: React.FC = () => {
  const { toast } = useStore();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#333333] px-4 py-2.5 text-xs font-medium text-white shadow-xl sm:bottom-6 sm:text-sm"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D4955F]" aria-hidden="true" />
      <span className="whitespace-nowrap">{toast.text}</span>
    </div>
  );
};
