import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

export function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  const isError = toast.type === 'error';
  const Icon = isError ? AlertCircle : toast.type === 'success' ? CheckCircle2 : Info;

  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 px-4 sm:bottom-8">
      <div
        className={`flex items-center gap-2.5 rounded-full border px-5 py-3 text-sm font-medium shadow-xl backdrop-blur-md transition-all ${
          isError
            ? 'border-[#72001F] bg-[#72001F] text-[#FFF8EF]'
            : 'border-[#A66A27]/50 bg-[#26180F]/95 text-[#FFF8EF]'
        }`}
      >
        <Icon className="h-4 w-4 shrink-0 text-[#E9D3B0]" />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
