'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCartStore } from '../store/useCartStore';

export default function PedidoActivoBanner() {
  const { ultimoPedidoId, setUltimoPedidoId } = useCartStore();
  const [estado, setEstado] = useState<string | null>(null);
  const [cerrado, setCerrado] = useState(false);

  useEffect(() => {
    if (!ultimoPedidoId) return;

    const fetchEstado = async () => {
      const { data } = await supabase
        .from('pedidos')
        .select('estado')
        .eq('id', ultimoPedidoId)
        .single();

      // Si el pedido fue eliminado de la DB (data null), limpiamos y ocultamos
      if (!data) {
        setEstado(null);
        setUltimoPedidoId(null);
        return;
      }

      setEstado(data.estado);

      // Solo ocultamos automáticamente si ya fue entregado.
      // Si está cancelado, lo dejamos visible para que el cliente pueda entrar a ver el detalle.
      if (data.estado === 'entregado') {
        setUltimoPedidoId(null);
      }
    };

    fetchEstado();
    const intervalo = setInterval(fetchEstado, 60000);
    return () => clearInterval(intervalo);
  }, [ultimoPedidoId, setUltimoPedidoId]);

  if (!ultimoPedidoId || cerrado || !estado || estado === 'entregado') {
    return null;
  }

  const labelMap: Record<string, string> = {
    pendiente: 'Pendiente',
    preparando: 'Preparando',
    listo: 'Listo',
    cancelado: 'Cancelado',
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-[80]">
      <div
        className={`${
          estado === 'cancelado' ? 'bg-red-700' : 'bg-[#4A5D23]'
        } text-[#FDF6E3] rounded-full shadow-lg px-4 py-3 flex items-center gap-3 transition-colors`}
      >
        <Bell size={20} className="text-[#FDF6E3] shrink-0" />
        <Link
          href={`/pedido/${ultimoPedidoId}`}
          className="flex-grow text-sm font-bold"
        >
          Pedido #{ultimoPedidoId} — {labelMap[estado] || estado}{' '}
          <span className="underline ml-1">Ver estado</span>
        </Link>
        <button
          onClick={() => setCerrado(true)}
          className="text-[#FDF6E3]/80 hover:text-white"
          aria-label="Cerrar"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}