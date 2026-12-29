'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, MapPin, Clock } from 'lucide-react';
import { useCartStore } from './store/useCartStore';
import PedidoActivoBanner from './components/PedidoActivoBanner';
import { getEstadoLocal } from './lib/horario';

const InstagramIcon = ({ size = 24, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const WhatsappIcon = ({ size = 24, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
  </svg>
);

const VaporIcon = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 40 80"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M22 2 C30 14, 28 26, 18 38 C10 48, 4 54, 4 64 C4 68, 5 72, 6 76 C2 70, 0 62, 2 54 C4 44, 12 36, 18 26 C22 18, 24 10, 22 2 Z" />
    <path d="M30 22 C34 30, 32 40, 24 50 C18 58, 12 62, 10 70 C10 72, 11 74, 12 76 C9 72, 8 66, 10 60 C12 52, 20 46, 24 38 C28 30, 30 26, 30 22 Z" />
  </svg>
);

export default function Home() {
  const { items } = useCartStore();
  const totalItems = items.reduce((acc, item) => acc + item.cantidad, 0);

  const [estadoLocal, setEstadoLocal] = useState(getEstadoLocal());
  useEffect(() => {
    const intervalo = setInterval(() => setEstadoLocal(getEstadoLocal()), 60000);
    return () => clearInterval(intervalo);
  }, []);

  return (
    <div className="min-h-screen bg-[#FDF6E3] font-sans text-gray-800 flex flex-col">

      {/* --- BARRA SUPERIOR (Top Bar) --- */}
      <div className="bg-[#4A5D23] text-[#FDF6E3] text-[10px] sm:text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:grid md:grid-cols-3 items-center gap-1 md:gap-2">
          <div className="w-full flex items-center justify-between md:contents">
            <div className="flex items-center justify-start gap-2 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <MapPin size={12} className="shrink-0" />
                <span className="truncate">San Martín y Urquiza</span>
              </div>
              <span
                className={`shrink-0 font-bold px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] ${
                  estadoLocal.abierto
                    ? 'bg-green-400/90 text-[#1a1a1a]'
                    : 'bg-red-500/90 text-white'
                }`}
              >
                {estadoLocal.abierto ? 'Abierto' : 'Cerrado'}
              </span>
            </div>
            <div className="hidden md:flex items-center justify-center gap-2">
              <Clock size={14} className="shrink-0" />
              <span className="truncate">Todos los días de 7:30 a 14hs • 17:30 a 23:30hs</span>
            </div>
            <div className="flex items-center justify-end gap-3">
              <span className="cursor-pointer hover:text-white font-semibold">ES</span>
              <a href="https://www.instagram.com/punto.bocatto" target="_blank" rel="noopener noreferrer">
                <InstagramIcon size={14} className="cursor-pointer hover:text-white transition-colors" />
              </a>
              <a href="https://wa.me/5493437414309" target="_blank" rel="noopener noreferrer">
                <WhatsappIcon size={14} className="cursor-pointer hover:text-white transition-colors" />
              </a>
            </div>
          </div>
          <div className="md:hidden w-full flex items-center justify-start gap-1.5">
            <Clock size={12} className="shrink-0" />
            <span className="truncate">Todos los días de 7:30 a 14hs • 17:30 a 23:30hs</span>
          </div>
        </div>
      </div>

      {/* --- HEADER PRINCIPAL --- */}
      <header className="bg-[#FDF6E3] sticky top-0 z-50 shadow-sm border-b border-[#4A5D23]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 md:h-24">

            {/* Izquierda: nav en desktop */}
            <div className="flex-1 flex items-center justify-start">
              <nav className="hidden md:flex items-center space-x-6 lg:space-x-8 text-sm font-bold tracking-wider text-[#4A5D23]">
                <Link href="/" className="hover:text-[#c2185b] transition-colors">INICIO</Link>
                <Link href="/menu" className="hover:text-[#c2185b] transition-colors">NUESTRA CARTA</Link>
                <Link href="/reservas" className="hover:text-[#c2185b] transition-colors">RESERVAS</Link>
              </nav>
            </div>

            {/* Centro: logo */}
            <div className="flex-shrink-0 flex items-center justify-center pl-3">
              <Link href="/" className="flex items-center gap-1.5 md:gap-2 text-xl md:text-3xl font-serif font-bold text-[#4A5D23] tracking-tighter leading-none">
                <span className="text-center leading-none">
                  PUNTO<br />BOCATTO
                </span>
                <VaporIcon className="h-7 w-3.5 md:h-10 md:w-5 text-[#4A5D23]" />
              </Link>
            </div>

            {/* Derecha */}
            <div className="flex-1 flex items-center justify-end gap-3 md:gap-6">
              <Link href="/nosotros" className="hidden lg:block text-sm font-bold tracking-wider text-[#4A5D23] hover:text-[#c2185b] transition-colors">
                NOSOTROS
              </Link>
              <Link href="/menu" className="hidden md:flex bg-[#4A5D23] text-[#FDF6E3] px-6 py-2 rounded-full text-sm font-bold hover:bg-[#3a4a1b] transition-colors items-center gap-2 shadow-md">
                HACER PEDIDO
              </Link>
              <Link href="/carrito" className="text-[#4A5D23] hover:text-[#c2185b] relative">
                <ShoppingBag size={24} />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#c2185b] text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center shadow-sm">
                    {totalItems}
                  </span>
                )}
              </Link>
            </div>

          </div>
        </div>
      </header>

      {/* --- SECCIÓN PORTADA (Hero) --- */}
      <main className="flex-grow">
        <section className="relative w-full h-[75vh] min-h-[600px] flex items-center">
          <div
            className="absolute inset-0 w-full h-full bg-cover bg-center"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=2047&auto=format&fit=crop')",
            }}
          >
            <div className="absolute inset-0 bg-black/50"></div>
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="max-w-2xl text-white">
              <p className="text-[#FDF6E3] text-sm font-bold tracking-widest mb-4 uppercase">
                Bienvenido a Punto Bocatto
              </p>
              <h1 className="text-4xl md:text-6xl font-serif font-bold leading-tight mb-6">
                Nuestra misión
              </h1>
              <div className="w-16 h-1 bg-[#c2185b] mb-8"></div>
              <p className="text-lg md:text-xl text-gray-200 mb-10 max-w-xl leading-relaxed">
                Transformar tu pausa diaria en una experiencia memorable. Combinamos lo mejor del café de especialidad, pastelería y tragos de autor en un espacio pensado para conectar, trabajar o simplemente disfrutar del momento sin apuros.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/menu" className="bg-[#4A5D23] text-[#FDF6E3] px-8 py-4 rounded-full font-bold text-lg hover:bg-[#3a4a1b] transition-colors text-center shadow-lg">
                  Ver el Menú
                </Link>
                <Link href="/reservas" className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white hover:text-[#4A5D23] transition-colors text-center">
                  Reservar Mesa
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* --- MOSAICO DE 5 CUADROS --- */}
        <section className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-0">

          <Link href="/menu" className="group relative h-80 overflow-hidden block">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1000&auto=format&fit=crop')" }}
            ></div>
            <div className="absolute inset-0 bg-[#4A5D23]/70 group-hover:bg-[#4A5D23]/80 transition-colors"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
              <span className="text-xs font-bold tracking-widest uppercase mb-2 text-[#FDF6E3]">Descubrí</span>
              <h3 className="text-3xl font-serif font-bold mb-4">Nuestra Carta</h3>
              <span className="border border-white px-6 py-2 text-sm font-bold uppercase tracking-wider group-hover:bg-white group-hover:text-[#4A5D23] transition-colors">Ver Menú</span>
            </div>
          </Link>

          <Link href="/qr" className="group relative h-80 overflow-hidden block">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?q=80&w=1000&auto=format&fit=crop')" }}
            ></div>
            <div className="absolute inset-0 bg-[#c2185b]/70 group-hover:bg-[#c2185b]/80 transition-colors"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
              <span className="text-xs font-bold tracking-widest uppercase mb-2 text-white">Rápido y Fácil</span>
              <h3 className="text-3xl font-serif font-bold mb-4">Pedí desde tu mesa</h3>
              <span className="border border-white px-6 py-2 text-sm font-bold uppercase tracking-wider group-hover:bg-white group-hover:text-[#c2185b] transition-colors">Escanear QR</span>
            </div>
          </Link>

          <Link href="/takeaway" className="group relative h-80 overflow-hidden block">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=1000&auto=format&fit=crop')" }}
            ></div>
            <div className="absolute inset-0 bg-[#4A5D23]/70 group-hover:bg-[#4A5D23]/80 transition-colors"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
              <span className="text-xs font-bold tracking-widest uppercase mb-2 text-[#FDF6E3]">Para llevar</span>
              <h3 className="text-3xl font-serif font-bold mb-4">Take Away</h3>
              <span className="border border-white px-6 py-2 text-sm font-bold uppercase tracking-wider group-hover:bg-white group-hover:text-[#4A5D23] transition-colors">Pedir y Retirar</span>
            </div>
          </Link>

          <Link href="/reservas" className="group relative h-80 overflow-hidden block">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=1000&auto=format&fit=crop')" }}
            ></div>
            <div className="absolute inset-0 bg-gray-900/70 group-hover:bg-gray-900/80 transition-colors"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
              <span className="text-xs font-bold tracking-widest uppercase mb-2 text-gray-300">Asegurá tu lugar</span>
              <h3 className="text-3xl font-serif font-bold mb-4">Reservas</h3>
              <span className="border border-white px-6 py-2 text-sm font-bold uppercase tracking-wider group-hover:bg-white group-hover:text-gray-900 transition-colors">Reservar Mesa</span>
            </div>
          </Link>

          <Link href="/nosotros" className="group relative h-80 overflow-hidden block">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: "url('https://images.unsplash.com/photo-1559925393-8be0ec4767c8?q=80&w=1000&auto=format&fit=crop')" }}
            ></div>
            <div className="absolute inset-0 bg-gray-900/70 group-hover:bg-gray-900/80 transition-colors"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
              <span className="text-xs font-bold tracking-widest uppercase mb-2 text-gray-300">Visitanos</span>
              <h3 className="text-3xl font-serif font-bold mb-4">Nuestro Local</h3>
              <span className="border border-white px-6 py-2 text-sm font-bold uppercase tracking-wider group-hover:bg-white group-hover:text-gray-900 transition-colors">Cómo Llegar</span>
            </div>
          </Link>

        </section>
      </main>

      {/* --- FOOTER --- */}
      <footer className="bg-[#1a1a1a] text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">

            <div className="text-center md:text-left">
              <h4 className="text-2xl font-serif font-bold text-[#FDF6E3] mb-2">PUNTO BOCATTO</h4>
              <p className="text-sm text-gray-400">Un punto de encuentro para disfrutar algo rico.</p>
            </div>

            <div className="flex flex-col items-center gap-2 text-sm text-gray-400 text-center">
              <p className="flex items-center gap-2"><MapPin size={16} /> San Martín y Urquiza</p>
              <p className="flex items-center gap-2"><Clock size={16} /> 7:30 a 14hs • 17:30 a 23:30hs</p>
            </div>

            <div className="flex items-center justify-center md:justify-end gap-6">
              <a href="https://www.instagram.com/punto.bocatto" target="_blank" rel="noopener noreferrer" className="bg-[#c2185b] p-3 rounded-full text-white hover:bg-[#a0144a] transition-colors">
                <InstagramIcon size={20} />
              </a>
              <a href="https://wa.me/5493437414309" target="_blank" rel="noopener noreferrer" className="bg-[#25D366] p-3 rounded-full text-white hover:bg-[#1ebe5a] transition-colors">
                <WhatsappIcon size={20} />
              </a>
            </div>

          </div>

          <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-gray-800 text-center text-xs text-gray-500">
            © {new Date().getFullYear()} Punto Bocatto. Todos los derechos reservados.
          </div>
        </div>
      </footer>

      <PedidoActivoBanner />

    </div>
  );
}