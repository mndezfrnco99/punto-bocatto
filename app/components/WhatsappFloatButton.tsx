'use client';

import { usePathname } from 'next/navigation';

const WhatsappIcon = ({ size = 24, className = "" }: { size?: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
  </svg>
);

export default function WhatsappFloatButton() {
  const pathname = usePathname();

  // No mostrar en el panel de admin
  if (pathname.startsWith('/admin')) return null;

  const url = 'https://wa.me/5493437414309?text=' + encodeURIComponent('¡Hola Punto Bocatto! quería hacer una consulta:');

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar por WhatsApp"
      className="fixed bottom-[4.5rem] right-6 z-[90] bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:bg-[#1ebe5a] transition-all hover:scale-110"
    >
      <WhatsappIcon size={28} />
    </a>
  );
}