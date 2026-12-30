'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Clock, ChefHat, CheckCircle, Package, RefreshCw, XCircle, Truck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useCartStore } from '../../store/useCartStore';

type Pedido = {
  id: number;
  tipo: 'mesa' | 'takeaway' | 'delivery';
  mesa_numero: number | null;
  cliente_nombre: string | null;
  cliente_telefono: string | null;
  metodo_pago: string;
  pagado: boolean;
  total: number;
  costo_envio: number;
  direccion_cliente: string | null;
  entre_calles: string | null;
  barrio: string | null;
  referencias_envio: string | null;
  estado: 'pendiente' | 'preparando' | 'listo' | 'entregado' | 'cancelado';
  created_at: string;
};

type PedidoItem = {
  id: number;
  pedido_id: number;
  nombre: string;
  precio: number;
  cantidad: number;
};

const ESTADOS = [
  { valor: 'pendiente', label: 'Pendiente', desc: 'Recibimos tu pedido', color: 'text-yellow-700', bg: 'bg-yellow-100', icon: Clock },
  { valor: 'preparando', label: 'Preparando', desc: 'Estamos preparando tu pedido', color: 'text-blue-700', bg: 'bg-blue-100', icon: ChefHat },
  { valor: 'listo', label: 'Listo', desc: 'Tu pedido está listo', color: 'text-green-700', bg: 'bg-green-100', icon: CheckCircle },
  { valor: 'entregado', label: 'Entregado', desc: '¡Que lo disfrutes!', color: 'text-gray-600', bg: 'bg-gray-100', icon: Package },
] as const;

export default function PedidoPage() {
  const params = useParams();
  const pedidoId = Number(params.id);
  const router = useRouter();
  const { setUltimoPedidoId } = useCartStore();

  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [items, setItems] = useState<PedidoItem[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refrescando, setRefrescando] = useState(false);

  const cargarPedido = useCallback(async (esAutoRefresh = false) => {
    if (!esAutoRefresh) setCargando(true);
    setRefrescando(true);

    const { data: pedidoData, error: pedidoError } = await supabase
      .from('pedidos')
      .select('*')
      .eq('id', pedidoId)
      .single();

    if (pedidoError || !pedidoData) {
      setError('No pudimos encontrar tu pedido.');
      setPedido(null);
      setCargando(false);
      setRefrescando(false);
      return;
    }

    const { data: itemsData } = await supabase
      .from('pedido_items')
      .select('*')
      .eq('pedido_id', pedidoId);

    setPedido(pedidoData);
    setItems(itemsData || []);
    setError(null);
    setCargando(false);
    setRefrescando(false);
  }, [pedidoId]);

  useEffect(() => {
    if (!isNaN(pedidoId)) cargarPedido();
  }, [pedidoId, cargarPedido]);

  useEffect(() => {
    if (isNaN(pedidoId)) return;
    const debePollear = pedido && pedido.estado !== 'cancelado' && pedido.estado !== 'entregado';
    if (!debePollear) return;

    const intervalo = setInterval(() => {
      cargarPedido(true);
    }, 5000);

    return () => clearInterval(intervalo);
  }, [pedidoId, pedido, cargarPedido]);

  if (cargando) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-[#FDF6E3]" />
        <div className="absolute inset-0 bg-[url('/pattern-fondo.png')] bg-repeat pointer-events-none" />
        <div className="absolute inset-0 bg-[#FDF6E3]/85 pointer-events-none" />
        <p className="relative z-10 text-gray-500">Cargando tu pedido...</p>
      </div>
    );
  }

  if (error || !pedido) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-[#FDF6E3]" />
        <div className="absolute inset-0 bg-[url('/pattern-fondo.png')] bg-repeat pointer-events-none" />
        <div className="absolute inset-0 bg-[#FDF6E3]/85 pointer-events-none" />
        <div className="relative z-10 bg-white p-8 rounded-2xl shadow-xl max-w-sm text-center">
          <h1 className="text-2xl font-serif font-bold text-[#4A5D23] mb-2">Pedido no encontrado</h1>
          <p className="text-gray-500 mb-6">{error}</p>
          <Link
            href="/menu"
            className="inline-block bg-[#4A5D23] text-white px-6 py-3 rounded-full font-bold hover:bg-[#3a4a1b] transition-colors"
          >
            Volver al menú
          </Link>
        </div>
      </div>
    );
  }

  const esCancelado = pedido.estado === 'cancelado';
  const estadoActual = ESTADOS.find((e) => e.valor === pedido.estado) || ESTADOS[0];
  const IconoEstado = estadoActual.icon;

  const formatearFecha = (iso: string) => {
    const fecha = new Date(iso);
    return fecha.toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen relative font-sans text-gray-800 pb-12">
      <div className="absolute inset-0 bg-[#FDF6E3]" />
      <div className="absolute inset-0 bg-[url('/pattern-fondo.png')] bg-repeat pointer-events-none" />
      <div className="absolute inset-0 bg-[#FDF6E3]/85 pointer-events-none" />

      <div className="relative z-10">

        <header className="bg-[#4A5D23] text-[#FDF6E3] py-4 px-4 sticky top-0 z-50 shadow-md">
          <div className="max-w-3xl mx-auto flex items-center gap-4">
            <Link href="/menu" className="hover:text-white transition-colors">
              <ArrowLeft size={24} />
            </Link>
            <h1 className="text-2xl font-serif font-bold">Tu Pedido #{pedido.id}</h1>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8">
          {esCancelado ? (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-red-200 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-red-100 text-red-700">
                  <XCircle size={24} />
                </div>
                <div className="flex-grow">
                  <h2 className="text-2xl font-serif font-bold text-red-700">
                    Pedido cancelado
                  </h2>
                  <p className="text-sm text-gray-500">
                    Este pedido fue cancelado. Si tenés dudas, consultanos en el local.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
              <div className="flex items-center gap-3 mb-2">
                <div className={`p-2 rounded-full ${estadoActual.bg} ${estadoActual.color}`}>
                  <IconoEstado size={24} />
                </div>
                <div className="flex-grow">
                  <h2 className={`text-2xl font-serif font-bold ${estadoActual.color}`}>
                    {estadoActual.label}
                  </h2>
                  <p className="text-sm text-gray-500">{estadoActual.desc}</p>
                </div>
                <RefreshCw size={18} className={`text-gray-400 ${refrescando ? 'animate-spin' : ''}`} />
              </div>

              <div className="mt-4 flex items-center gap-1">
                {ESTADOS.map((e, idx) => {
                  const actualIdx = ESTADOS.findIndex((x) => x.valor === pedido.estado);
                  const completado = idx <= actualIdx;
                  return (
                    <div key={e.valor} className="flex-grow">
                      <div className={`h-1.5 rounded-full ${completado ? 'bg-[#4A5D23]' : 'bg-gray-200'}`} />
                      <p className={`text-[10px] mt-1 text-center font-bold ${completado ? 'text-[#4A5D23]' : 'text-gray-400'}`}>
                        {e.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
            <h3 className="font-bold text-gray-700 mb-3">Detalles</h3>
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Tipo</span>
                <span className="font-bold flex items-center gap-1">
                  {pedido.tipo === 'mesa'
                    ? `Mesa ${pedido.mesa_numero}`
                    : pedido.tipo === 'delivery'
                    ? (<><Truck size={14} /> Delivery{pedido.cliente_nombre ? ` — ${pedido.cliente_nombre}` : ''}</>)
                    : `Take Away${pedido.cliente_nombre ? ` — ${pedido.cliente_nombre}` : ''}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Fecha</span>
                <span>{formatearFecha(pedido.created_at)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Pago</span>
                <span className="font-bold">
                  {pedido.pagado ? (
                    <span className="text-green-700">✅ Pagado</span>
                  ) : (
                    <span className="text-orange-700">💰 {pedido.metodo_pago === 'efectivo' ? 'Efectivo en el local' : pedido.metodo_pago}</span>
                  )}
                </span>
              </div>
              {pedido.tipo === 'delivery' && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Dirección</span>
                    <span className="font-bold text-right">{pedido.direccion_cliente}</span>
                  </div>
                  {pedido.entre_calles && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Entre calles</span>
                      <span className="text-right">{pedido.entre_calles}</span>
                    </div>
                  )}
                  {pedido.barrio && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Barrio</span>
                      <span className="text-right">{pedido.barrio}</span>
                    </div>
                  )}
                  {pedido.referencias_envio && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Referencias</span>
                      <span className="text-right">{pedido.referencias_envio}</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
            <h3 className="font-bold text-gray-700 mb-3">Tu pedido</h3>
            <ul className="flex flex-col gap-2">
              {items.map((item) => (
                <li key={item.id} className="flex justify-between text-sm">
                  <span>
                    <strong>{item.cantidad}x</strong> {item.nombre}
                  </span>
                  <span className="text-gray-600">${item.precio * item.cantidad}</span>
                </li>
              ))}
            </ul>
            {pedido.tipo === 'delivery' && (
              <div className="border-t border-gray-100 mt-4 pt-3 flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span>${pedido.total - pedido.costo_envio}</span>
              </div>
            )}
            {pedido.tipo === 'delivery' && (
              <div className="flex justify-between text-sm text-gray-600 mt-1">
                <span>Envío</span>
                <span>${pedido.costo_envio}</span>
              </div>
            )}
            <div className="border-t border-gray-100 mt-4 pt-4 flex justify-between items-center">
              <span className="font-bold text-gray-700">Total</span>
              <span className="text-2xl font-bold text-[#4A5D23]">${pedido.total}</span>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/menu"
              className="inline-block bg-[#4A5D23] text-white px-6 py-3 rounded-full font-bold hover:bg-[#3a4a1b] transition-colors"
            >
              Volver al menú
            </Link>
          </div>

          {!esCancelado && (
            <p className="text-xs text-gray-800 text-center mt-6">
              Esta página se actualiza automáticamente cada 5 segundos.
              {pedido.estado === 'entregado' && (
                <>
                  <br />
                  <button
                    onClick={() => {
                      setUltimoPedidoId(null);
                      router.push('/menu');
                    }}
                    className="mt-2 text-[#4A5D23] font-bold underline"
                  >
                    Ya lo recibí, cerrar seguimiento
                  </button>
                </>
              )}
            </p>
          )}

          {esCancelado && (
            <p className="text-xs text-gray-800 text-center mt-6">
              <button
                onClick={() => {
                  setUltimoPedidoId(null);
                  router.push('/menu');
                }}
                className="mt-2 text-[#4A5D23] font-bold underline"
              >
                Cerrar y volver al menú
              </button>
            </p>
          )}
        </main>

      </div>
    </div>
  );
}