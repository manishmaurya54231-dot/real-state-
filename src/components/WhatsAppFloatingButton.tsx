import { MessageCircle, Scale } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

export function WhatsAppFloatingButton() {
  const { settings, compareIds, navigate, currentPath } = useApp();
  const phone = (settings?.whatsappNumber || '12125550184').replace(/[^\d]/g, '');
  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(
    `Hello ${settings?.agencyName || 'Aurelia Estates'}, I would like to inquire about available properties.`
  )}`;

  if (currentPath.startsWith('/admin')) return null;

  return (
    <div className="fixed bottom-4 right-4 z-30 flex items-center gap-2">
      {compareIds.length > 0 && currentPath !== '/saved' && (
        <button
          type="button"
          onClick={() => navigate('/saved')}
          className="inline-flex items-center gap-2 px-4 py-3 text-xs font-medium bg-[#142B45] text-white border border-[#C5A46D]/60 shadow-lg hover:bg-[#1D3B5E] transition-colors cursor-pointer"
        >
          <Scale className="w-4 h-4 text-[#C5A46D]" />
          <span>Compare ({compareIds.length}/3)</span>
        </button>
      )}

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Direct Enquiry"
        className="inline-flex items-center gap-2 px-4 py-3 text-xs font-medium bg-[#142B45] text-[#C5A46D] border border-[#C5A46D]/50 shadow-lg hover:bg-[#1D3B5E] transition-colors"
      >
        <MessageCircle className="w-4 h-4" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}
