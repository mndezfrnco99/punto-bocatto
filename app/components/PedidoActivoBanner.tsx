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
      if (data) {
        setEstado(data.estado);
        // Si ya está entregado, ocultar el banner automáticamente
        if (data.estado === 'entregado') {
          setUltimoPedidoId(null);
        }
      }
    };
    fetchEstado();
    const intervalo = setInterval(fetchEstado, 8000);
    return () => clearInterval(intervalo);
  }, [ultimoPedidoId, setUltimoPedidoId]);

  if (!ultimoPedidoId || cerrado || !estado || estado === 'entregado') return null;

  const labelMap: Record<string, string> = {
    pendiente: 'Pendiente',
    preparando: 'Preparando',
    listo: 'Listo',
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-[80]">
      <div className="bg-[#4A5D23] text-[#FDF6E3] rounded-full shadow-lg px-4 py-3 flex items-center gap-3">
        <Bell size={20} className="text-[#FDF6E3] shrink-0" />
        <Link href={`/pedido/${ultimoPedidoId}`} className="flex-grow text-sm font-bold">
          Pedido #{ultimoPedidoId} — {labelMap[estado] || estado} <span className="underline ml-1">Ver estado</span>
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