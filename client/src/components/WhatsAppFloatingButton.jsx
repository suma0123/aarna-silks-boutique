import React from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { buildWhatsAppUrl } from '../utils/api.js';
import { WhatsAppIcon } from './Ornaments.jsx';

export function WhatsAppFloatingButton() {
  const { config, activeProductForWhatsApp } = useStore();

  const href = buildWhatsAppUrl(config.whatsappNumber, {
    product: activeProductForWhatsApp?.product || null,
    selectedColor: activeProductForWhatsApp?.selectedColor || '',
    productUrl: typeof window !== 'undefined' ? window.location.href : ''
  });

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order or enquire via WhatsApp"
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-white shadow-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1FB858] focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2 sm:bottom-6 sm:right-6"
    >
      <WhatsAppIcon className="h-6 w-6 shrink-0" />
      <span className="hidden text-xs font-semibold tracking-wide sm:inline">
        {activeProductForWhatsApp?.product ? 'Enquire on WhatsApp' : 'WhatsApp Us'}
      </span>
    </a>
  );
}
