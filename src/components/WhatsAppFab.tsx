import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useTravel } from '../context/TravelContext';
import { buildWhatsAppUrl } from '../lib/utils';

export const WhatsAppFab: React.FC = () => {
  const { settings } = useTravel();
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <a
      href={buildWhatsAppUrl(
        'Hello Shree Vinayak Tour and Travels, I would like assistance planning a tour package.',
        settings.whatsappNumber
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Travel Support"
      className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg shadow-lg transition-transform duration-150 hover:scale-[1.02]"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Us</span>
    </a>
  );
};
