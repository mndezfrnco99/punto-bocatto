'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { ShoppingBag, MapPin, Clock, Plus, Flame, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCartStore } from './store/useCartStore';
import PedidoActivoBanner from './components/PedidoActivoBanner';
import { getEstadoLocal } from './lib/horario';
import { supabase } from './lib/supabase';
import {
  type Descuento,
  precioConDescuento,
  esDescuentoActivo,
  formatearTiempoRestante,
} from './lib/descuentos';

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

type Producto = {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  categoria: string;
  imagen: string | null;
  disponible: boolean;
  permite_takeaway: boolean;
  permite_delivery: boolean;
};

export default function Home() {
  const { items, addItem } = useCartStore();
  const totalItems = items.reduce((acc, item) => acc + item.cantidad, 0);

  const [estadoLocal, setEstadoLocal] = useState(getEstadoLocal());
  useEffect(() => {
    const intervalo = setInterval(() => setEstadoLocal(getEstadoLocal()), 60000);
    return () => clearInterval(intervalo);
  }, []);

  const [productos, setProductos] = useState<Producto[]>([]);
  const [descuentos, setDescuentos] = useState<Descuento[]>([]);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    const cargarOfertas = async () => {
      const [{ data: prodData }, { data: descData }] = await Promise.all([
        supabase.from('productos').select('*').eq('disponible', true),
        supabase.from('descuentos').select('*').eq('activo', true),
      ]);
      setProductos(prodData || []);
      setDescuentos(descData || []);
    };
    cargarOfertas();
  }, []);

  const ofertasActivas = useMemo(() => {
    const prodMap: Record<number, Producto> = {};
    productos.forEach((p) => (prodMap[p.id] = p));
    return descuentos
      .filter((d) => esDescuentoActivo(d, now) && prodMap[d.producto_id])
      .map((d) => ({ descuento: d, producto: prodMap[d.producto_id] }));
  }, [descuentos, productos, now]);

  const carruselRef = useRef<HTMLDivElement>(null);
  const [puedeIzq, setPuedeIzq] = useState(false);
  const [puedeDer, setPuedeDer] = useState(false);

  const actualizarFlechas = () => {
    const el = carruselRef.current;
    if (!el) return;
    setPuedeIzq(el.scrollLeft > 2);
    setPuedeDer(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  };

  useEffect(() => {
    actualizarFlechas();
    const el = carruselRef.current;
    if (!el) return;
    el.addEventListener('scroll', actualizarFlechas);
    window.addEventListener('resize', actualizarFlechas);
    return () => {
      el.removeEventListener('scroll', actualizarFlechas);
      window.removeEventListener('resize', actualizarFlechas);
    };
  }, [ofertasActivas.length]);

  const scrollCarrusel = (dir: 'izq' | 'der') => {
    const el = carruselRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const cardWidth = firstCard ? firstCard.offsetWidth : 380;
    const gap = 16;
    const desplazamiento = cardWidth + gap;
    el.scrollBy({ left: dir === 'der' ? desplazamiento : -desplazamiento, behavior: 'smooth' });
  };

  // --- Carrusel del Hero ---
  const HERO_IMAGES = [
    "https://images.unsplash.com/photo-1554118811-1e0d58224f24?q=80&w=2047&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=2047&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=2047&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?q=80&w=2047&auto=format&fit=crop",
  ];

  const [heroIdx, setHeroIdx] = useState(0);
  const [heroAnimando, setHeroAnimando] = useState(true);

  useEffect(() => {
    const i = setInterval(() => {
      setHeroAnimando(true);
      setHeroIdx((prev) => prev + 1);
    }, 6000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    if (heroIdx === HERO_IMAGES.length) {
      const t = setTimeout(() => {
        setHeroAnimando(false);
        setHeroIdx(0);
      }, 900);
      return () => clearTimeout(t);
    }
  }, [heroIdx, HERO_IMAGES.length]);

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
              <a href="https://www.instagram.com/punto.bocatto" target="_blank" rel="noopener noreferrer">
                <InstagramIcon size={14} className="cursor-pointer hover:text-white transition-colors" />
              </a>
              <a href={`https://wa.me/5493437414309?text=${encodeURIComponent('¡Hola Punto Bocatto! quería hacer una consulta:')}`} target="_blank" rel="noopener noreferrer">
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
            <div className="flex-1 flex items-center justify-start">
              <nav className="hidden md:flex items-center space-x-6 lg:space-x-8 text-sm font-bold tracking-wider text-[#4A5D23]">
                <Link href="/" className="hover:text-[#c2185b] transition-colors">INICIO</Link>
                <Link href="/menu" className="hover:text-[#c2185b] transition-colors">NUESTRA CARTA</Link>
                <Link href="/reservas" className="hover:text-[#c2185b] transition-colors">RESERVAS</Link>
              </nav>
            </div>
            <div className="flex-shrink-0 flex items-center justify-center pl-3">
              <Link href="/" className="flex items-center gap-1.5 md:gap-2 text-xl md:text-3xl font-serif font-bold text-[#4A5D23] tracking-tighter leading-none">
                <span className="text-center leading-none">
                  PUNTO<br />BOCATTO
                </span>
                <VaporIcon className="h-7 w-3.5 md:h-10 md:w-5 text-[#4A5D23]" />
              </Link>
            </div>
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
        <section className="relative w-full h-[75vh] min-h-[600px] flex items-center overflow-hidden">
          <div className="absolute inset-0 w-full h-full overflow-hidden">
            <div
              className="flex h-full w-full"
              style={{
                width: `${(HERO_IMAGES.length + 1) * 100}%`,
                transform: `translateX(-${heroIdx * (100 / (HERO_IMAGES.length + 1))}%)`,
                transition: heroAnimando ? 'transform 900ms ease-in-out' : 'none',
              }}
            >
              {[...HERO_IMAGES, HERO_IMAGES[0]].map((url, i) => (
                <div
                  key={i}
                  className="h-full bg-cover bg-center"
                  style={{
                    width: `${100 / (HERO_IMAGES.length + 1)}%`,
                    backgroundImage: `url('${url}')`,
                  }}
                />
              ))}
            </div>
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

        {/* --- SECCIÓN OFERTAS POR TIEMPO LIMITADO --- */}
        {ofertasActivas.length > 0 && (
          <section className="relative py-10 px-4 border-b border-[#4A5D23]/10 overflow-hidden">
            {/* Fondo con pattern + overlay crema */}
            <div className="absolute inset-0 bg-[#FDF6E3]" />
            <div className="absolute inset-0 bg-[url('/pattern-ofertas.jpeg')] bg-repeat bg-[length:420px_420px]" />
            <div className="absolute inset-0 bg-[#FDF6E3]/55" />

            <div className="relative z-10 max-w-7xl mx-auto">
              <div className="flex items-center gap-2 mb-6">
                <Flame size={24} className="text-[#c2185b]" />
                <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#4A5D23]">
                  Ofertas por tiempo limitado
                </h2>
              </div>

              <div className="relative">
                {puedeIzq && (
                  <button
                    onClick={() => scrollCarrusel('izq')}
                    aria-label="Ver ofertas anteriores"
                    className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-[#4A5D23] text-white p-2 rounded-full shadow-lg hover:bg-[#3a4a1b] transition-colors"
                  >
                    <ChevronLeft size={22} />
                  </button>
                )}

                {puedeDer && (
                  <button
                    onClick={() => scrollCarrusel('der')}
                    aria-label="Ver más ofertas"
                    className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-[#4A5D23] text-white p-2 rounded-full shadow-lg hover:bg-[#3a4a1b] transition-colors"
                  >
                    <ChevronRight size={22} />
                  </button>
                )}

                <div
                  ref={carruselRef}
                  className="flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 hide-scrollbar"
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                  {ofertasActivas.map(({ descuento, producto }) => {
                    const precioFinal = precioConDescuento(producto.precio, descuento.porcentaje);
                    return (
                      <div
                        key={`${descuento.id}-${producto.id}`}
                        className="bg-white rounded-xl shadow-sm border border-[#c2185b]/20 p-4 flex gap-4 items-center snap-start min-w-[320px] sm:min-w-[360px] lg:min-w-[380px] flex-shrink-0"
                      >
                        <img
                          src={producto.imagen || ''}
                          alt={producto.nombre}
                          className="w-20 h-20 object-cover rounded-lg shadow-sm shrink-0"
                        />
                        <div className="flex-grow min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h3 className="font-bold text-gray-900 truncate">{producto.nombre}</h3>
                            <span className="text-[10px] font-bold bg-[#c2185b] text-white px-2 py-0.5 rounded-full">
                              -{descuento.porcentaje}%
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs text-gray-400 line-through">${producto.precio}</span>
                            <span className="text-lg font-bold text-[#c2185b]">${precioFinal}</span>
                          </div>
                          <p className="text-[11px] font-bold text-[#c2185b] flex items-center gap-1 mb-2">
                            <Clock size={12} /> Termina en {formatearTiempoRestante(descuento.fecha_fin, now)}
                          </p>
                          <button
                            onClick={() => addItem({
                              id: producto.id,
                              nombre: producto.nombre,
                              descripcion: producto.descripcion || '',
                              precio: precioFinal,
                              categoria: producto.categoria,
                              imagen: producto.imagen || '',
                              disponible: producto.disponible,
                              permite_takeaway: producto.permite_takeaway,
                              permite_delivery: producto.permite_delivery,
                              precio_original: producto.precio,
                              descuento_fin: descuento.fecha_fin,
                            })}
                            className="w-full bg-[#c2185b] text-white px-3 py-2 rounded-full text-sm font-bold hover:bg-[#a0144a] transition-colors flex items-center justify-center gap-1"
                          >
                            <Plus size={16} /> Agregar al carrito
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* --- MOSAICO DE 6 CUADROS --- */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-0">

          <Link href="/menu" className="group relative h-72 md:h-[340px] overflow-hidden block">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: "url('/carta-bg.jpg')" }}
            ></div>
            <div className="absolute inset-0 bg-[#4A5D23]/70 group-hover:bg-[#4A5D23]/80 transition-colors"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
              <span className="text-xs font-bold tracking-widest uppercase mb-2 text-[#FDF6E3]">Descubrí</span>
              <h3 className="text-3xl font-serif font-bold mb-4">Nuestra Carta</h3>
              <span className="border border-white px-6 py-2 text-sm font-bold uppercase tracking-wider group-hover:bg-white group-hover:text-[#4A5D23] transition-colors">Ver Menú</span>
            </div>
          </Link>

          <Link href="/qr" className="group relative h-72 md:h-[340px] overflow-hidden block">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: "url('/qr-bg.jpg')" }}
            ></div>
            <div className="absolute inset-0 bg-[#d8c7a8]/85 group-hover:bg-[#d8c7a8]/90 transition-colors"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-[#3a4a1b] p-6 text-center">
              <span className="text-xs font-bold tracking-widest uppercase mb-2 text-[#c2185b]">Rápido y Fácil</span>
              <h3 className="text-3xl font-serif font-bold mb-4">Pedí desde tu mesa</h3>
              <span className="border border-[#3a4a1b] px-6 py-2 text-sm font-bold uppercase tracking-wider group-hover:bg-[#3a4a1b] group-hover:text-[#FDF6E3] transition-colors">Escanear QR</span>
            </div>
          </Link>

          <Link href="/takeaway" className="group relative h-72 md:h-[340px] overflow-hidden block">
            <div
              className="absolute inset-0 bg-cover bg-[position:center_70%] transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: "url('/publictakeaway-bg.png')" }}
            ></div>
            <div className="absolute inset-0 bg-[#4A5D23]/70 group-hover:bg-[#4A5D23]/80 transition-colors"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
              <span className="text-xs font-bold tracking-widest uppercase mb-2 text-[#FDF6E3]">Para llevar</span>
              <h3 className="text-3xl font-serif font-bold mb-4">Take Away</h3>
              <span className="border border-white px-6 py-2 text-sm font-bold uppercase tracking-wider group-hover:bg-white group-hover:text-[#4A5D23] transition-colors">Pedir y Retirar</span>
            </div>
          </Link>

          <Link href="/reservas" className="group relative h-72 md:h-[340px] overflow-hidden block">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: "url('/reservas-bg.jpg')" }}
            ></div>
            <div className="absolute inset-0 bg-gray-900/70 group-hover:bg-gray-900/80 transition-colors"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
              <span className="text-xs font-bold tracking-widest uppercase mb-2 text-gray-300">Asegurá tu lugar</span>
              <h3 className="text-3xl font-serif font-bold mb-4">Reservas</h3>
              <span className="border border-white px-6 py-2 text-sm font-bold uppercase tracking-wider group-hover:bg-white group-hover:text-gray-900 transition-colors">Reservar Mesa</span>
            </div>
          </Link>

          <Link href="/delivery" className="group relative h-72 md:h-[340px] overflow-hidden block">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: "url('/delivery-bg.jpg')" }}
            ></div>
            <div className="absolute inset-0 bg-[#c2185b]/70 group-hover:bg-[#c2185b]/80 transition-colors"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
              <span className="text-xs font-bold tracking-widest uppercase mb-2 text-white">Te lo llevamos</span>
              <h3 className="text-3xl font-serif font-bold mb-4">Delivery</h3>
              <span className="border border-white px-6 py-2 text-sm font-bold uppercase tracking-wider group-hover:bg-white group-hover:text-[#c2185b] transition-colors">Cómo Funciona</span>
            </div>
          </Link>

          <Link href="/nosotros" className="group relative h-72 md:h-[340px] overflow-hidden block">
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
      <footer className="relative text-gray-300 py-12 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-top"
          style={{ backgroundImage: "url('/footer-bg.jpg')" }}
        />
        <div className="absolute inset-0 bg-[#1a1a1a]/80" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">

            <div className="text-center md:text-left flex flex-col items-center md:items-start">
              <img
                src="/logo-pb.png"
                alt="Punto Bocatto"
                className="h-32 w-auto mb-3 brightness-0 invert opacity-80"
              />
              <p className="text-sm text-gray-300">Un punto de encuentro para disfrutar algo rico</p>
            </div>

            <div className="flex flex-col items-center gap-2 text-sm text-gray-300 text-center">
              <p className="flex items-center gap-2"><MapPin size={16} /> San Martín y Urquiza</p>
              <p className="flex items-center gap-2"><Clock size={16} /> 7:30 a 14hs • 17:30 a 23:30hs</p>
            </div>

            <div className="flex items-center justify-center md:justify-end gap-6">
              <a href="https://www.instagram.com/punto.bocatto" target="_blank" rel="noopener noreferrer" className="bg-[#c2185b] p-3 rounded-full text-white hover:bg-[#a0144a] transition-colors">
                <InstagramIcon size={20} />
              </a>
              <a href={`https://wa.me/5493437414309?text=${encodeURIComponent('¡Hola Punto Bocatto! quería hacer una consulta:')}`} target="_blank" rel="noopener noreferrer" className="bg-[#25D366] p-3 rounded-full text-white hover:bg-[#1ebe5a] transition-colors">
                <WhatsappIcon size={20} />
              </a>
            </div>

          </div>

          <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-gray-700/60 text-center text-xs text-gray-400">
            © {new Date().getFullYear()} Punto Bocatto. Todos los derechos reservados.
          </div>
        </div>
      </footer>

      <PedidoActivoBanner />

    </div>
  );
}