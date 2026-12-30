'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import {
  RefreshCw,
  Clock,
  CheckCircle,
  ChefHat,
  Package,
  DollarSign,
  XCircle,
  Trash2,
  Truck,
  Share2,
  Copy,
  MapPin,
} from 'lucide-react';

type Pedido = {
  id: number;
  tipo: 'mesa' | 'takeaway' | 'delivery';
  mesa_numero: number | null;
  cliente_nombre: string | null;
  cliente_telefono: string | null;
  metodo_pago: 'efectivo' | 'mercadopago' | string;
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
  producto_id: number | null;
  nombre: string;
  precio: number;
  cantidad: number;
};

const ESTADOS: { valor: Pedido['estado']; label: string; color: string; icon: any }[] = [
  { valor: 'pendiente', label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  { valor: 'preparando', label: 'Preparando', color: 'bg-blue-100 text-blue-800', icon: ChefHat },
  { valor: 'listo', label: 'Listo', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  { valor: 'entregado', label: 'Entregado', color: 'bg-gray-100 text-gray-600', icon: Package },
];

const FILTRO_CANCELADO = {
  valor: 'cancelado' as Pedido['estado'],
  label: 'Cancelado',
  color: 'bg-red-100 text-red-700',
  icon: XCircle,
};

export default function AdminPedidosPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [items, setItems] = useState<PedidoItem[]>([]);
  const [cargando, setCargando] = useState(true);
  const [actualizandoId, setActualizandoId] = useState<number | null>(null);
  const [actualizandoPagoId, setActualizandoPagoId] = useState<number | null>(null);
  const [cancelandoId, setCancelandoId] = useState<number | null>(null);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<'todos' | Pedido['estado']>('todos');
  const [refrescando, setRefrescando] = useState(false);
  const [notificacionesActivas, setNotificacionesActivas] = useState(false);

  const pedidosVistosRef = useRef<Set<number>>(new Set());
  const primeraCargaRef = useRef(true);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        setNotificacionesActivas(true);
      }
    }
  }, []);

  const pedirPermisoNotificaciones = async () => {
    if (!('Notification' in window)) {
      alert('Tu navegador no soporta notificaciones.');
      return;
    }
    const permiso = await Notification.requestPermission();
    if (permiso === 'granted') {
      setNotificacionesActivas(true);
    } else {
      alert('No se otorgó permiso para notificaciones.');
    }
  };

  const reproducirSonido = () => {
    try {
      const audio = new Audio('/sonidos/nuevo-pedido.mp3');
      audio.volume = 0.7;
      audio.play().catch((err) => {
        console.log('No se pudo reproducir el sonido:', err);
      });
    } catch (err) {
      console.log('Error con el audio:', err);
    }
  };

  const mostrarNotificacion = (pedido: Pedido) => {
    if (!notificacionesActivas || Notification.permission !== 'granted') return;

    const titulo = `🔔 Nuevo pedido #${pedido.id}`;
    const cuerpo =
      pedido.tipo === 'mesa'
        ? `Mesa ${pedido.mesa_numero} - Total $${pedido.total}`
        : pedido.tipo === 'delivery'
        ? `Delivery${pedido.cliente_nombre ? ` (${pedido.cliente_nombre})` : ''} - Total $${pedido.total}`
        : `Take Away${pedido.cliente_nombre ? ` (${pedido.cliente_nombre})` : ''} - Total $${pedido.total}`;

    try {
      new Notification(titulo, {
        body: cuerpo,
        icon: '/favicon.ico',
        tag: `pedido-${pedido.id}`,
      });
    } catch (err) {
      console.log('Error con notificación:', err);
    }
  };

  const cargarPedidos = async (esAutoRefresh = false) => {
    if (!esAutoRefresh) setCargando(true);
    setRefrescando(true);

    const { data: pedidosData, error: pedidosError } = await supabase
      .from('pedidos')
      .select('*')
      .order('created_at', { ascending: false });

    if (pedidosError) {
      console.error(pedidosError);
      setCargando(false);
      setRefrescando(false);
      return;
    }

    const { data: itemsData, error: itemsError } = await supabase
      .from('pedido_items')
      .select('*');

    if (itemsError) {
      console.error(itemsError);
    }

    const pedidosNuevos = pedidosData || [];

    if (!primeraCargaRef.current) {
      const nuevos = pedidosNuevos.filter((p) => !pedidosVistosRef.current.has(p.id));
      if (nuevos.length > 0) {
        reproducirSonido();
        nuevos.forEach((p) => mostrarNotificacion(p));
      }
    }

    pedidosVistosRef.current = new Set(pedidosNuevos.map((p) => p.id));

    setPedidos(pedidosNuevos as Pedido[]);
    setItems(itemsData || []);
    setCargando(false);
    setRefrescando(false);
    primeraCargaRef.current = false;
  };

  useEffect(() => {
    cargarPedidos();
  }, []);

  useEffect(() => {
    const intervalo = setInterval(() => {
      cargarPedidos(true);
    }, 10000);

    return () => clearInterval(intervalo);
  }, []);

  const cambiarEstado = async (pedidoId: number, nuevoEstado: Pedido['estado']) => {
    setActualizandoId(pedidoId);
    const { error } = await supabase
      .from('pedidos')
      .update({ estado: nuevoEstado })
      .eq('id', pedidoId);

    if (error) {
      console.error(error);
      alert('Error al actualizar: ' + error.message);
    } else {
      setPedidos((prev) =>
        prev.map((p) => (p.id === pedidoId ? { ...p, estado: nuevoEstado } : p))
      );
    }
    setActualizandoId(null);
  };

  const togglePagado = async (pedidoId: number, pagadoActual: boolean) => {
    setActualizandoPagoId(pedidoId);
    const { error } = await supabase
      .from('pedidos')
      .update({ pagado: !pagadoActual })
      .eq('id', pedidoId);

    if (error) {
      console.error(error);
      alert('Error al actualizar pago: ' + error.message);
    } else {
      setPedidos((prev) =>
        prev.map((p) => (p.id === pedidoId ? { ...p, pagado: !pagadoActual } : p))
      );
    }
    setActualizandoPagoId(null);
  };

  const cancelarPedido = async (pedidoId: number) => {
    if (
      !confirm(
        `¿Seguro querés CANCELAR el pedido #${pedidoId}?\n\nEl pedido va a quedar registrado como "Cancelado" y el cliente lo va a ver así en su seguimiento.`
      )
    ) {
      return;
    }

    setCancelandoId(pedidoId);
    const { error } = await supabase
      .from('pedidos')
      .update({ estado: 'cancelado' })
      .eq('id', pedidoId);

    if (error) {
      console.error(error);
      alert('Error al cancelar: ' + error.message);
    } else {
      setPedidos((prev) =>
        prev.map((p) => (p.id === pedidoId ? { ...p, estado: 'cancelado' } : p))
      );
    }
    setCancelandoId(null);
  };

  const eliminarPedido = async (pedidoId: number) => {
    if (
      !confirm(
        `¿Seguro querés ELIMINAR el pedido #${pedidoId}?\n\nEsta acción es IRREVERSIBLE. Se van a borrar el pedido y todos sus items de la base de datos.`
      )
    ) {
      return;
    }

    setEliminandoId(pedidoId);

    const { error: itemsError } = await supabase
      .from('pedido_items')
      .delete()
      .eq('pedido_id', pedidoId);

    if (itemsError) {
      console.error(itemsError);
      alert('Error al eliminar items: ' + itemsError.message);
      setEliminandoId(null);
      return;
    }

    const { error } = await supabase.from('pedidos').delete().eq('id', pedidoId);

    if (error) {
      console.error(error);
      alert('Error al eliminar pedido: ' + error.message);
    } else {
      setPedidos((prev) => prev.filter((p) => p.id !== pedidoId));
      setItems((prev) => prev.filter((i) => i.pedido_id !== pedidoId));
    }
    setEliminandoId(null);
  };

  const compartirEnvio = async (pedido: Pedido) => {
  const itemsPedido = getItemsDelPedido(pedido.id);
  const detalleItems = itemsPedido
    .map((i) => `• ${i.cantidad}x ${i.nombre}`)
    .join('\n');

  const texto = [
    `🚚 Pedido #${pedido.id} — DELIVERY`,
    `👤 ${pedido.cliente_nombre || 'Sin nombre'}`,
    pedido.cliente_telefono ? `📞 ${pedido.cliente_telefono}` : '',
    `📍 ${pedido.direccion_cliente || ''}${pedido.entre_calles ? ` (entre ${pedido.entre_calles})` : ''}`,
    `🏘️ ${pedido.barrio || ''}`,
    pedido.referencias_envio ? `📝 Ref: ${pedido.referencias_envio}` : '',
    `🍽️ ${detalleItems}`,
    `💵 Total: $${pedido.total} (Envío: $${pedido.costo_envio})`,
    `💳 Pago: ${pedido.pagado ? '✅ Pagado' : '⏳ Sin pagar'} (${pedido.metodo_pago})`,
  ]
    .filter(Boolean)
    .join('\n');

  try {
    if (typeof navigator !== 'undefined' && (navigator as any).share) {
      await (navigator as any).share({ title: `Pedido #${pedido.id}`, text: texto });
    } else {
      await navigator.clipboard.writeText(texto);
      alert('Detalles copiados al portapapeles. Pegalos en WhatsApp del delivery.');
    }
  } catch (err) {
    console.error(err);
    try {
      await navigator.clipboard.writeText(texto);
      alert('Detalles copiados al portapapeles. Pegalos en WhatsApp del delivery.');
    } catch (e2) {
      alert('No se pudo compartir automáticamente. Copiá manualmente:\n\n' + texto);
    }
  }
};

  const pedidosFiltrados =
    filtroEstado === 'todos'
      ? pedidos
      : pedidos.filter((p) => p.estado === filtroEstado);

  const getItemsDelPedido = (pedidoId: number) =>
    items.filter((i) => i.pedido_id === pedidoId);

  const formatearFecha = (iso: string) => {
    const fecha = new Date(iso);
    return fecha.toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const labelMetodoPago = (m: string) => {
    if (m === 'efectivo') return 'Efectivo';
    if (m === 'mercadopago') return 'MercadoPago';
    return m;
  };

  const estadosFiltro = [...ESTADOS, FILTRO_CANCELADO];

  return (
    <div>
      <div className="flex justify-between items-center mb-2 flex-wrap gap-4">
        <h2 className="text-3xl font-serif font-bold text-[#4A5D23]">
          Pedidos ({pedidosFiltrados.length})
        </h2>
        <div className="flex gap-2">
          {!notificacionesActivas && (
            <button
              onClick={pedirPermisoNotificaciones}
              className="bg-yellow-500 text-white px-4 py-2 rounded-full font-bold text-sm hover:bg-yellow-600 transition-colors"
            >
              🔔 Activar notificaciones
            </button>
          )}
          <button
            onClick={() => cargarPedidos()}
            className="bg-white border border-[#4A5D23] text-[#4A5D23] px-4 py-2 rounded-full font-bold hover:bg-[#4A5D23] hover:text-white transition-colors flex items-center gap-2"
          >
            <RefreshCw size={16} className={refrescando ? 'animate-spin' : ''} />
            Actualizar
          </button>
        </div>
      </div>

      <p className="text-xs text-gray-500 mb-4 flex items-center gap-1">
        <RefreshCw size={12} /> Actualizando automáticamente cada 10 segundos
        {notificacionesActivas && ' • 🔔 Notificaciones activas'}
      </p>

      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setFiltroEstado('todos')}
          className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
            filtroEstado === 'todos'
              ? 'bg-[#4A5D23] text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:border-[#4A5D23]'
          }`}
        >
          Todos
        </button>
        {estadosFiltro.map((e) => (
          <button
            key={e.valor}
            onClick={() => setFiltroEstado(e.valor)}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
              filtroEstado === e.valor
                ? 'bg-[#4A5D23] text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-[#4A5D23]'
            }`}
          >
            {e.label}
          </button>
        ))}
      </div>

      {cargando ? (
        <p className="text-center text-gray-500 py-12">Cargando pedidos...</p>
      ) : pedidosFiltrados.length === 0 ? (
        <p className="text-center text-gray-500 py-12">
          No hay pedidos {filtroEstado !== 'todos' && `en estado "${filtroEstado}"`}.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {pedidosFiltrados.map((pedido) => {
            const itemsPedido = getItemsDelPedido(pedido.id);
            const estadoInfo =
              estadosFiltro.find((e) => e.valor === pedido.estado) || ESTADOS[0];
            const Icono = estadoInfo.icon;
            const esCancelado = pedido.estado === 'cancelado';
            const esEntregado = pedido.estado === 'entregado';
            const puedeCancelar = !esCancelado && !esEntregado;
            const esDelivery = pedido.tipo === 'delivery';

            return (
              <div
                key={pedido.id}
                className={`bg-white rounded-xl shadow-sm border p-4 ${
                  esCancelado ? 'border-red-200 opacity-80' : 'border-gray-100'
                }`}
              >
                <div className="flex justify-between items-start flex-wrap gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="text-lg font-bold text-gray-800">
                        Pedido #{pedido.id}
                      </h3>
                      <span
                        className={`text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 ${estadoInfo.color}`}
                      >
                        <Icono size={12} />
                        {estadoInfo.label}
                      </span>
                      {pedido.pagado ? (
                        <span className="text-xs font-bold px-2 py-1 rounded-full bg-green-100 text-green-700">
                          ✅ Pagado
                        </span>
                      ) : (
                        <span className="text-xs font-bold px-2 py-1 rounded-full bg-orange-100 text-orange-700">
                          💰 {labelMetodoPago(pedido.metodo_pago)} - Sin pagar
                        </span>
                      )}
                      {esDelivery && (
                        <span className="text-xs font-bold px-2 py-1 rounded-full bg-purple-100 text-purple-700 flex items-center gap-1">
                          <Truck size={12} /> Delivery
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">
                      {pedido.tipo === 'mesa'
                        ? `Mesa ${pedido.mesa_numero}`
                        : pedido.tipo === 'delivery'
                        ? `Delivery${pedido.cliente_nombre ? ` — ${pedido.cliente_nombre}` : ''}`
                        : `Take Away${pedido.cliente_nombre ? ` — ${pedido.cliente_nombre}` : ''}`}{' '}
                      • {formatearFecha(pedido.created_at)}
                    </p>
                    {pedido.cliente_telefono && (
                      <p className="text-xs text-gray-500 mt-1">
                        📞 {pedido.cliente_telefono}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Total</p>
                    <p className="text-xl font-bold text-[#4A5D23]">
                      ${pedido.total}
                    </p>
                  </div>
                </div>

                {esDelivery && (
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 mb-3 text-sm">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="flex-1 min-w-[200px]">
                        <p className="font-bold text-purple-800 flex items-center gap-1 mb-1">
                          <MapPin size={14} /> Dirección de envío
                        </p>
                        <p className="text-gray-800 font-bold">
                          {pedido.direccion_cliente || '—'}
                        </p>
                        {pedido.entre_calles && (
                          <p className="text-gray-600 text-xs">
                            Entre calles: {pedido.entre_calles}
                          </p>
                        )}
                        {pedido.barrio && (
                          <p className="text-gray-600 text-xs">Barrio: {pedido.barrio}</p>
                        )}
                        {pedido.referencias_envio && (
                          <p className="text-gray-600 text-xs mt-1">
                            📝 {pedido.referencias_envio}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => compartirEnvio(pedido)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                      >
                        <Share2 size={12} /> Compartir envío
                      </button>
                    </div>
                    {pedido.costo_envio > 0 && (
                      <div className="mt-2 pt-2 border-t border-purple-200 flex justify-between text-xs">
                        <span className="text-gray-600">Costo de envío:</span>
                        <span className="font-bold text-purple-800">${pedido.costo_envio}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="bg-[#FDF6E3] rounded-lg p-3 mb-4">
                  {itemsPedido.length === 0 ? (
                    <p className="text-sm text-gray-500 italic">
                      (Sin items registrados)
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-1">
                      {itemsPedido.map((item) => (
                        <li
                          key={item.id}
                          className="flex justify-between text-sm"
                        >
                          <span className="text-[#1a1a1a]">
                            <strong>{item.cantidad}x</strong> {item.nombre}
                          </span>
                          <span className="text-gray-700">
                            ${item.precio * item.cantidad}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {!esCancelado && (
                  <div className="flex gap-2 flex-wrap mb-3">
                    {ESTADOS.map((e) => {
                      const esActual = pedido.estado === e.valor;
                      return (
                        <button
                          key={e.valor}
                          onClick={() => cambiarEstado(pedido.id, e.valor)}
                          disabled={esActual || actualizandoId === pedido.id}
                          className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                            esActual
                              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                              : 'bg-white border border-gray-300 text-gray-700 hover:bg-[#4A5D23] hover:text-white hover:border-[#4A5D23]'
                          }`}
                        >
                          {e.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => togglePagado(pedido.id, pedido.pagado)}
                    disabled={actualizandoPagoId === pedido.id}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-colors disabled:opacity-50 ${
                      pedido.pagado
                        ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                  >
                    <DollarSign size={16} />
                    {pedido.pagado ? 'Marcar como no pagado' : 'Marcar como pagado'}
                  </button>

                  {puedeCancelar && (
                    <button
                      onClick={() => cancelarPedido(pedido.id)}
                      disabled={cancelandoId === pedido.id || eliminandoId === pedido.id}
                      className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-amber-100 text-amber-800 hover:bg-amber-200 transition-colors disabled:opacity-50"
                    >
                      <XCircle size={16} />
                      {cancelandoId === pedido.id ? 'Cancelando...' : 'Cancelar pedido'}
                    </button>
                  )}

                  <button
                    onClick={() => eliminarPedido(pedido.id)}
                    disabled={eliminandoId === pedido.id || cancelandoId === pedido.id}
                    className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-red-100 text-red-700 hover:bg-red-200 transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                    {eliminandoId === pedido.id ? 'Eliminando...' : 'Eliminar'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}