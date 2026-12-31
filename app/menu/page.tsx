'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ShoppingBag, ArrowLeft, Plus, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCartStore } from '../store/useCartStore';
import PedidoActivoBanner from '../components/PedidoActivoBanner';
import { getEstadoLocal } from '../lib/horario';
import {
  type Descuento,
  precioConDescuento,
  esDescuentoActivo,
  formatearTiempoRestante,
} from '../lib/descuentos';

type ProductoDB = {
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

function MenuPageInner() {
  const [categoriaActiva, setCategoriaActiva] = useState("Cafetería");
  const [productos, setProductos] = useState<ProductoDB[]>([]);
  const [descuentos, setDescuentos] = useState<Descuento[]>([]);
  const [cargando, setCargando] = useState(true);

  const { items, addItem, mesaQr, setMesaQr } = useCartStore();
  const searchParams = useSearchParams();

  const categorias = ["Cafetería", "Pastelería", "Tragos"];
  const productosFiltrados = productos.filter(p => p.categoria === categoriaActiva);
  const totalItems = items.reduce((acc, item) => acc + item.cantidad, 0);

  const [estadoLocal, setEstadoLocal] = useState(getEstadoLocal());
  useEffect(() => {
    const intervalo = setInterval(() => setEstadoLocal(getEstadoLocal()), 60000);
    return () => clearInterval(intervalo);
  }, []);

  // Tick local cada 1s para actualizar timers de descuentos (0 requests)
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    const mesaParam = searchParams.get('mesa');
    if (mesaParam) {
      const mesaNum = parseInt(mesaParam, 10);
      if (!isNaN(mesaNum) && mesaNum > 0) {
        setMesaQr(mesaNum);
      }
    }
  }, [searchParams, setMesaQr]);

  useEffect(() => {
    const fetchDatos = async () => {
      const [{ data: prodData, error: prodErr }, { data: descData, error: descErr }] =
        await Promise.all([
          supabase.from('productos').select('*').eq('disponible', true).order('id'),
          supabase.from('descuentos').select('*').eq('activo', true),
        ]);

      if (prodErr) console.error('Error cargando productos:', prodErr);
      if (descErr) console.error('Error cargando descuentos:', descErr);

      setProductos(prodData || []);
      setDescuentos(descData || []);
      setCargando(false);
    };

    fetchDatos();
  }, []);

  // Mapa producto_id -> descuento activo ahora
  const descuentosActivos = useMemo(() => {
    const map: Record<number, Descuento> = {};
    descuentos.forEach((d) => {
      if (esDescuentoActivo(d, now)) {
        map[d.producto_id] = d;
      }
    });
    return map;
  }, [descuentos, now]);

  return (
    <div className="min-h-screen relative font-sans text-gray-800 pb-24">
      <div className="absolute inset-0 bg-[#FDF6E3]" />
      <div className="absolute inset-0 bg-[url('/pattern-fondo.png')] bg-repeat pointer-events-none" />
      <div className="absolute inset-0 bg-[#FDF6E3]/85 pointer-events-none" />

      <div className="relative z-10">
        {/* Header + carteles + categorías juntos en un solo sticky */}
        <div className="sticky top-0 z-50">
          <header className="bg-[#4A5D23] text-[#FDF6E3] py-3 md:py-4 px-4 shadow-md">
            <div className="max-w-7xl mx-auto grid grid-cols-3 items-center">
              <Link href="/" className="flex items-center gap-2 hover:text-white transition-colors justify-start">
                <ArrowLeft size={20} />
                <span className="font-bold text-xs md:text-sm tracking-wider hidden md:block">VOLVER AL INICIO</span>
              </Link>

              <Link
                href="/"
                className="flex items-center justify-center gap-1.5 md:gap-2 text-base md:text-xl font-serif font-bold text-center leading-none hover:text-white transition-colors"
              >
                <span className="text-center leading-none">
                  PUNTO<br />BOCATTO
                </span>
                <VaporIcon className="h-8 w-4 md:h-10 md:w-5 text-[#FDF6E3]" />
              </Link>

              <div className="flex justify-end">
                <Link href="/carrito" className="relative hover:text-white transition-colors">
                  <ShoppingBag size={24} />
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-2 bg-[#c2185b] text-white text-xs font-bold h-5 w-5 rounded-full flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </Link>
              </div>
            </div>
          </header>

          {mesaQr && (
            <div className="bg-[#c2185b] text-white text-center py-2 px-4 text-sm font-bold">
              📍 Estás pidiendo desde Mesa {mesaQr}
            </div>
          )}

          {!estadoLocal.abierto && (
            <div className="bg-red-600 text-white text-center py-3 px-4 text-sm font-bold">
              🔒 Estamos cerrados. Podés ver el menú, pero los pedidos se habilitan en horario de atención (7:30 a 14hs • 17:30 a 23:30hs).
            </div>
          )}

          <div className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 flex overflow-x-auto hide-scrollbar">
              {categorias.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoriaActiva(cat)}
                  className={`px-6 py-4 text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
                    categoriaActiva === cat
                      ? 'text-[#4A5D23] border-b-2 border-[#4A5D23]'
                      : 'text-gray-500 hover:text-[#4A5D23]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <main className="max-w-3xl mx-auto px-4 py-8">
          <h2 className="text-3xl font-serif font-bold text-[#4A5D23] mb-6 border-b-[5px] border-[#4A5D23] pb-2">
            {categoriaActiva}
          </h2>

          {cargando ? (
            <p className="text-center text-gray-500 py-12">Cargando productos...</p>
          ) : productosFiltrados.length === 0 ? (
            <p className="text-center text-gray-500 py-12">No hay productos disponibles en esta categoría.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {productosFiltrados.map((producto) => {
                const sinTakeaway = !producto.permite_takeaway;
                const sinDelivery = !producto.permite_delivery;
                const soloLocal = sinTakeaway && sinDelivery;

                const descuento = descuentosActivos[producto.id];
                const precioFinal = descuento
                  ? precioConDescuento(producto.precio, descuento.porcentaje)
                  : producto.precio;

                return (
                  <div key={producto.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4 items-center">
                    <img
                      src={producto.imagen || ''}
                      alt={producto.nombre}
                      className="w-24 h-24 object-cover rounded-lg shadow-sm"
                    />
                    <div className="flex-grow">
                      <h3 className="text-lg font-bold text-gray-900">{producto.nombre}</h3>
                      <p className="text-sm text-gray-500 mb-2">{producto.descripcion}</p>

                      <div className="flex justify-between items-center gap-2 flex-wrap">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            {descuento ? (
                              <>
                                <span className="text-sm text-gray-400 line-through">
                                  ${producto.precio}
                                </span>
                                <span className="text-xl font-bold text-[#c2185b]">
                                  ${precioFinal}
                                </span>
                                <span className="text-[10px] font-bold bg-[#c2185b] text-white px-2 py-0.5 rounded-full">
                                  -{descuento.porcentaje}%
                                </span>
                              </>
                            ) : (
                              <span className="text-xl font-bold text-[#4A5D23]">
                                ${producto.precio}
                              </span>
                            )}
                          </div>

                          {descuento && (
                            <span className="text-[11px] font-bold text-[#c2185b] flex items-center gap-1">
                              <Clock size={12} /> Termina en {formatearTiempoRestante(descuento.fecha_fin, now)}
                            </span>
                          )}

                          <div className="flex items-center gap-2 flex-wrap">
                            {soloLocal && (
                              <span className="text-[10px] font-bold bg-red-100 text-red-700 px-2 py-1 rounded-full">
                                Solo consumo en el local
                              </span>
                            )}
                            {!soloLocal && sinTakeaway && (
                              <span className="text-[10px] font-bold bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                                No disponible para Take Away
                              </span>
                            )}
                            {!soloLocal && sinDelivery && (
                              <span className="text-[10px] font-bold bg-orange-100 text-orange-700 px-2 py-1 rounded-full">
                                No disponible para Delivery
                              </span>
                            )}
                          </div>
                        </div>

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
                            precio_original: descuento ? producto.precio : undefined,
                            descuento_fin: descuento ? descuento.fecha_fin : undefined,
                          })}
                          className="bg-[#FDF6E3] text-[#4A5D23] border border-[#4A5D23] p-2 rounded-full hover:bg-[#4A5D23] hover:text-white transition-colors"
                        >
                          <Plus size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        {totalItems > 0 && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-50">
            <div className="max-w-3xl mx-auto">
              <Link href="/carrito" className="w-full bg-[#4A5D23] text-[#FDF6E3] py-4 rounded-full font-bold text-lg hover:bg-[#3a4a1b] transition-colors flex justify-center items-center gap-2 shadow-lg">
                <ShoppingBag size={20} />
                Ver Carrito ({totalItems})
              </Link>
            </div>
          </div>
        )}

        <PedidoActivoBanner />
      </div>
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen relative flex items-center justify-center">
          <div className="absolute inset-0 bg-[#FDF6E3]" />
          <div className="absolute inset-0 bg-[url('/pattern-fondo.png')] bg-repeat pointer-events-none" />
          <div className="absolute inset-0 bg-[#FDF6E3]/85 pointer-events-none" />
          <p className="relative z-10 text-gray-500">Cargando menú...</p>
        </div>
      }
    >
      <MenuPageInner />
    </Suspense>
  );
}