'use client';

import { supabase } from '../lib/supabase';
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2, Plus, Minus, X, Banknote, CreditCard, Lock, Truck, Clock, Coffee, CupSoda } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { getEstadoLocal } from '../lib/horario';
import {
  type Descuento,
  precioConDescuento,
  esDescuentoActivo,
  formatearTiempoRestante,
} from '../lib/descuentos';

export default function CarritoPage() {
  const { items, removeItem, addItem, decreaseItem, clearCart, mesaQr, setMesaQr, setUltimoPedidoId } = useCartStore();
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tipoPedido, setTipoPedido] = useState<'mesa' | 'takeaway' | 'delivery' | null>(null);
  const [numeroMesa, setNumeroMesa] = useState('');
  const [nombreCliente, setNombreCliente] = useState('');
  const [telefonoCliente, setTelefonoCliente] = useState('');
  const [metodoPago, setMetodoPago] = useState<'efectivo' | 'mercadopago'>('efectivo');

  const [direccion, setDireccion] = useState('');
  const [entreCalles, setEntreCalles] = useState('');
  const [barrio, setBarrio] = useState('');
  const [referenciasEnvio, setReferenciasEnvio] = useState('');

  const [costoEnvio, setCostoEnvio] = useState<number>(2500);
  const [enviando, setEnviando] = useState(false);

  const [estadoLocal, setEstadoLocal] = useState(getEstadoLocal());
  useEffect(() => {
    const intervalo = setInterval(() => setEstadoLocal(getEstadoLocal()), 60000);
    return () => clearInterval(intervalo);
  }, []);

  // Tick local para timers de descuento
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    const cargarCostoEnvio = async () => {
      const { data } = await supabase
        .from('configuracion')
        .select('valor')
        .eq('clave', 'costo_envio')
        .single();
      if (data?.valor) {
        const n = Number(data.valor);
        if (!isNaN(n)) setCostoEnvio(n);
      }
    };
    cargarCostoEnvio();
  }, []);

  useEffect(() => {
    if (mesaQr) {
      setTipoPedido('mesa');
      setNumeroMesa(String(mesaQr));
    }
  }, [mesaQr]);

  const subtotal = useMemo(
    () => items.reduce((acc: number, item: any) => acc + (item.precio * item.cantidad), 0),
    [items]
  );
  const total = tipoPedido === 'delivery' ? subtotal + costoEnvio : subtotal;

  const handleFinalizar = async () => {
    if (enviando) return;

    const estado = getEstadoLocal();
    if (!estado.abierto) {
      alert(estado.mensaje);
      return;
    }

    if (!tipoPedido) {
      alert("Por favor, elegí Consumo en Mesa, Take Away o Delivery.");
      return;
    }

    if (tipoPedido === 'mesa') {
      const mesaNum = parseInt(numeroMesa, 10);
      if (!numeroMesa || isNaN(mesaNum) || mesaNum <= 0) {
        alert("Por favor, ingresá un número de mesa válido (mayor a 0).");
        return;
      }
    }

    if (tipoPedido === 'takeaway') {
      if (!nombreCliente.trim()) {
        alert("Por favor, ingresá tu nombre para el pedido Take Away.");
        return;
      }
      const noPermitidos = items.filter((item) => item.permite_takeaway === false);
      if (noPermitidos.length > 0) {
        const nombres = noPermitidos.map((i) => i.nombre).join(', ');
        alert(`Estos productos no están disponibles para Take Away: ${nombres}. Quitalos del carrito o elegí "Consumo en Mesa".`);
        return;
      }
    }

    if (tipoPedido === 'delivery') {
      if (!nombreCliente.trim()) {
        alert("Por favor, ingresá tu nombre para el pedido Delivery.");
        return;
      }
      const telLimpio = telefonoCliente.replace(/\D/g, '');
      if (telLimpio.length < 8 || telLimpio.length > 15) {
        alert("Por favor, ingresá un teléfono válido (8 a 15 dígitos).");
        return;
      }
      if (!direccion.trim()) {
        alert("Por favor, ingresá la dirección de entrega (calle y número).");
        return;
      }
      if (!entreCalles.trim()) {
        alert("Por favor, ingresá entre qué calles está tu domicilio.");
        return;
      }
      if (!barrio.trim()) {
        alert("Por favor, ingresá tu barrio o localidad.");
        return;
      }
      const noPermitidos = items.filter((item) => item.permite_delivery === false);
      if (noPermitidos.length > 0) {
        const nombres = noPermitidos.map((i) => i.nombre).join(', ');
        alert(`Estos productos no están disponibles para Delivery: ${nombres}. Quitalos del carrito o elegí otra opción.`);
        return;
      }
    }

    setEnviando(true);

    try {
      // ===== Recalcular precios con descuentos vigentes AHORA =====
      const idsProductos = items.map((i) => i.id);
      const [{ data: prodsData }, { data: descsData }] = await Promise.all([
        supabase.from('productos').select('id, precio').in('id', idsProductos),
        supabase.from('descuentos').select('*').in('producto_id', idsProductos).eq('activo', true),
      ]);

      const prodMap: Record<number, { id: number; precio: number }> = {};
      (prodsData || []).forEach((p: any) => (prodMap[p.id] = { id: p.id, precio: Number(p.precio) }));

      const descActivosMap: Record<number, Descuento> = {};
      (descsData || []).forEach((d: Descuento) => {
        if (esDescuentoActivo(d, new Date())) {
          descActivosMap[d.producto_id] = d;
        }
      });

      let huboCambioPrecio = false;
      const itemsRecalculados = items.map((item) => {
        const prod = prodMap[item.id];
        if (!prod) {
          return {
            producto_id: item.id,
            nombre: item.nombre,
            precio: item.precio,
            cantidad: item.cantidad,
          };
        }
        const desc = descActivosMap[item.id];
        const precioActual = desc ? precioConDescuento(prod.precio, desc.porcentaje) : prod.precio;
        if (precioActual !== item.precio) {
          huboCambioPrecio = true;
        }
        return {
          producto_id: item.id,
          nombre: item.nombre,
          precio: precioActual,
          cantidad: item.cantidad,
        };
      });

      if (huboCambioPrecio) {
        const ok = confirm(
          'Algunos descuentos cambiaron o vencieron mientras tenías el carrito abierto. El total se actualizó con los precios vigentes. ¿Querés continuar?'
        );
        if (!ok) {
          setEnviando(false);
          return;
        }
      }

      const subtotalFinal = itemsRecalculados.reduce(
        (acc, it) => acc + it.precio * it.cantidad,
        0
      );

      let costoEnvioFinal = 0;
      if (tipoPedido === 'delivery') {
        const { data } = await supabase
          .from('configuracion')
          .select('valor')
          .eq('clave', 'costo_envio')
          .single();
        if (data?.valor) {
          const n = Number(data.valor);
          if (!isNaN(n)) costoEnvioFinal = n;
        } else {
          costoEnvioFinal = costoEnvio;
        }
      }

      const totalFinal = tipoPedido === 'delivery' ? subtotalFinal + costoEnvioFinal : subtotalFinal;

      const metodoPagoFinal = tipoPedido === 'mesa' ? metodoPago : 'mercadopago';
      const telDelivery = telefonoCliente.replace(/\D/g, '');

      const { data: pedidoData, error: pedidoError } = await supabase
        .from('pedidos')
        .insert({
          tipo: tipoPedido,
          mesa_numero: tipoPedido === 'mesa' ? parseInt(numeroMesa, 10) : null,
          cliente_nombre: tipoPedido === 'mesa' ? null : nombreCliente.trim(),
          cliente_telefono: tipoPedido === 'delivery' ? telDelivery : null,
          metodo_pago: metodoPagoFinal,
          pagado: false,
          total: totalFinal,
          direccion_cliente: tipoPedido === 'delivery' ? direccion.trim() : null,
          entre_calles: tipoPedido === 'delivery' ? entreCalles.trim() : null,
          barrio: tipoPedido === 'delivery' ? barrio.trim() : null,
          referencias_envio: tipoPedido === 'delivery' ? referenciasEnvio.trim() || null : null,
          costo_envio: tipoPedido === 'delivery' ? costoEnvioFinal : 0,
        })
        .select()
        .single();

      if (pedidoError || !pedidoData) {
        console.error(pedidoError);
        alert("Hubo un error al guardar el pedido. Intentá de nuevo.");
        setEnviando(false);
        return;
      }

      const itemsToInsert = itemsRecalculados.map((it) => ({
        pedido_id: pedidoData.id,
        producto_id: it.producto_id,
        nombre: it.nombre,
        precio: it.precio,
        cantidad: it.cantidad,
      }));

      const { error: itemsError } = await supabase
        .from('pedido_items')
        .insert(itemsToInsert);

      if (itemsError) {
        console.error(itemsError);
        alert("El pedido se guardó, pero hubo un error con los items.");
        setEnviando(false);
        return;
      }

      setEnviando(false);
      setUltimoPedidoId(pedidoData.id);
      clearCart();
      setIsModalOpen(false);
      setTipoPedido(null);
      setNumeroMesa('');
      setNombreCliente('');
      setTelefonoCliente('');
      setMesaQr(null);
      setDireccion('');
      setEntreCalles('');
      setBarrio('');
      setReferenciasEnvio('');

      if (metodoPagoFinal === 'mercadopago') {
        const res = await fetch('/api/mercadopago', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pedidoId: pedidoData.id,
            items: [
              ...itemsRecalculados.map((i) => ({
                id: i.producto_id,
                nombre: i.nombre,
                precio: i.precio,
                cantidad: i.cantidad,
              })),
              ...(tipoPedido === 'delivery' && costoEnvioFinal > 0
                ? [{
                    id: 0,
                    nombre: 'Envío a domicilio',
                    precio: costoEnvioFinal,
                    cantidad: 1,
                  }]
                : []),
            ],
            total: totalFinal,
          }),
        });
        const data = await res.json();
        if (data.init_point) {
          window.location.href = data.init_point;
          return;
        } else {
          console.error('No se pudo crear la preferencia:', data);
          setMetodoPago('efectivo');
          router.push(`/pedido/${pedidoData.id}`);
        }
      } else {
        setMetodoPago('efectivo');
        router.push(`/pedido/${pedidoData.id}`);
      }
    } catch (e) {
      console.error(e);
      setEnviando(false);
      alert("Hubo un error inesperado.");
    }
  };

  return (
    <div className="min-h-screen relative font-sans text-gray-800 pb-24">
      <div className="absolute inset-0 bg-[#FDF6E3]" />
      <div className="absolute inset-0 bg-[url('/pattern-fondo.png')] bg-repeat pointer-events-none" />
      <div className="absolute inset-0 bg-[#FDF6E3]/85 pointer-events-none" />

      <div className="relative z-10">
        <header className="bg-[#4A5D23] text-[#FDF6E3] py-4 px-4 sticky top-0 z-50 shadow-md">
          <div className="max-w-3xl mx-auto flex items-center gap-4">
            <Link href="/menu" className="hover:text-white transition-colors">
              <ArrowLeft size={24} />
            </Link>
            <h1 className="text-2xl font-serif font-bold">Tu Pedido</h1>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8">
          {items.length === 0 ? (
            <div className="text-center py-10 bg-white/70 backdrop-blur-sm rounded-3xl px-8 max-w-xs mx-auto">
              <h2 className="text-xl font-bold text-gray-700 mb-4">Tu carrito está vacío</h2>
              <Link href="/menu" className="bg-[#4A5D23] text-white px-6 py-3 rounded-full font-bold hover:bg-[#3a4a1b] transition-colors">
                Ir al Menú
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {items.map((item) => {
                const tieneDescuento = !!item.precio_original && item.precio_original > item.precio;
                const descuentoActivoAhora = item.descuento_fin ? new Date(item.descuento_fin).getTime() > now.getTime() : false;

                return (
                  <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <img src={item.imagen} alt={item.nombre} className="w-20 h-20 object-cover rounded-lg" />
                    <div className="flex-grow">
                      <h3 className="font-bold text-lg">{item.nombre}</h3>
                      {tieneDescuento ? (
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm text-gray-400 line-through">${item.precio_original}</span>
                          <span className="text-[#c2185b] font-bold">${item.precio}</span>
                          {descuentoActivoAhora && item.descuento_fin && (
                            <span className="text-[10px] font-bold text-[#c2185b] flex items-center gap-1">
                              <Clock size={10} /> {formatearTiempoRestante(item.descuento_fin, now)}
                            </span>
                          )}
                          {!descuentoActivoAhora && (
                            <span className="text-[10px] font-bold text-gray-500">
                              (descuento vencido)
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="text-[#4A5D23] font-bold">${item.precio}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 bg-[#FDF6E3] px-3 py-1 rounded-full border border-gray-200">
                      <button onClick={() => decreaseItem(item.id)} className="text-gray-500 hover:text-red-500">
                        <Minus size={16} />
                      </button>
                      <span className="font-bold w-4 text-center">{item.cantidad}</span>
                      <button onClick={() => addItem(item)} className="text-gray-500 hover:text-[#4A5D23]">
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="mt-8 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-2 text-lg font-bold">
                  <span>Subtotal:</span>
                  <span className="text-[#4A5D23]">${subtotal}</span>
                </div>
                {tipoPedido === 'delivery' && (
                  <div className="flex justify-between items-center mb-2 text-sm text-gray-600">
                    <span>Envío:</span>
                    <span>${costoEnvio}</span>
                  </div>
                )}
                <div className="flex justify-between items-center mb-4 text-xl font-bold border-t border-gray-100 pt-3">
                  <span>Total:</span>
                  <span className="text-[#4A5D23]">${total}</span>
                </div>

                <button
                  onClick={() => setIsModalOpen(true)}
                  className="w-full bg-[#c2185b] text-white py-4 rounded-full font-bold text-lg hover:bg-[#a0144a] transition-colors shadow-lg"
                >
                  Finalizar Pedido
                </button>

                <button onClick={clearCart} className="w-full mt-4 flex items-center justify-center gap-2 text-gray-500 hover:text-red-500 transition-colors text-sm">
                  <Trash2 size={16} /> Vaciar Carrito
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700"
            >
              <X size={24} />
            </button>

            <h2 className="text-2xl font-serif font-bold text-[#4A5D23] mb-2">¿Cómo querés tu pedido?</h2>
            <p className="text-gray-500 mb-6">Elegí una opción para continuar.</p>

            {!estadoLocal.abierto && (
              <div className="bg-red-50 border border-red-300 text-red-700 text-sm font-bold p-3 rounded-lg mb-4 flex items-start gap-2">
                <Lock size={18} className="shrink-0 mt-0.5" />
                <span>Estamos cerrados. Horario: 7:30 a 14hs • 17:30 a 23:30hs. No se pueden confirmar pedidos en este momento.</span>
              </div>
            )}

            {mesaQr && (
              <div className="bg-[#c2185b]/10 border border-[#c2185b] text-[#c2185b] text-sm font-bold p-3 rounded-lg mb-4 text-center">
                📍 Pedido para Mesa {mesaQr}
              </div>
            )}

            <div className="flex flex-col gap-4">
              <button
                onClick={() => setTipoPedido('mesa')}
                className={`p-4 rounded-xl border-2 text-left transition-colors ${tipoPedido === 'mesa' ? 'border-[#4A5D23] bg-[#FDF6E3]' : 'border-gray-200 hover:border-gray-300'}`}
              >
                <span className="flex items-center gap-2 font-bold text-lg">
                  <Coffee size={18} className="text-[#4A5D23]" /> Consumo en Mesa
                </span>
                <span className="text-sm text-gray-500">Me quedo a comer en el local</span>
              </button>

              {tipoPedido === 'mesa' && (
                <input
                  type="number"
                  min="1"
                  placeholder="Número de Mesa"
                  value={numeroMesa}
                  onChange={(e) => setNumeroMesa(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                />
              )}

              <button
                onClick={() => setTipoPedido('takeaway')}
                className={`p-4 rounded-xl border-2 text-left transition-colors ${tipoPedido === 'takeaway' ? 'border-[#4A5D23] bg-[#FDF6E3]' : 'border-gray-200 hover:border-gray-300'}`}
              >
                <span className="flex items-center gap-2 font-bold text-lg">
                  <CupSoda size={18} className="text-[#4A5D23]" /> Take Away
                </span>
                <span className="text-sm text-gray-500">Paso a retirar por el local</span>
              </button>

              <button
                onClick={() => setTipoPedido('delivery')}
                className={`p-4 rounded-xl border-2 text-left transition-colors ${tipoPedido === 'delivery' ? 'border-[#4A5D23] bg-[#FDF6E3]' : 'border-gray-200 hover:border-gray-300'}`}
              >
                <span className="flex items-center gap-2 font-bold text-lg">
                  <Truck size={18} className="text-[#4A5D23]" /> Delivery
                </span>
                <span className="text-sm text-gray-500">Te lo enviamos a tu casa</span>
              </button>

              {tipoPedido === 'takeaway' && (
                <input
                  type="text"
                  placeholder="Nombre y apellido *"
                  value={nombreCliente}
                  onChange={(e) => setNombreCliente(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                />
              )}

              {tipoPedido === 'delivery' && (
                <div className="flex flex-col gap-3">
                  <input
                    type="text"
                    placeholder="Nombre y apellido *"
                    value={nombreCliente}
                    onChange={(e) => setNombreCliente(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  />
                  <input
                    type="tel"
                    placeholder="Teléfono / WhatsApp *"
                    value={telefonoCliente}
                    onChange={(e) => setTelefonoCliente(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  />
                  <input
                    type="text"
                    placeholder="Dirección (calle y número) *"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  />
                  <input
                    type="text"
                    placeholder="Entre calles *"
                    value={entreCalles}
                    onChange={(e) => setEntreCalles(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  />
                  <input
                    type="text"
                    placeholder="Barrio / Localidad *"
                    value={barrio}
                    onChange={(e) => setBarrio(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  />
                  <textarea
                    placeholder="Referencias (timbre, piso, color de casa) - opcional"
                    value={referenciasEnvio}
                    onChange={(e) => setReferenciasEnvio(e.target.value)}
                    rows={2}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  />
                  <div className="bg-[#FDF6E3] border border-[#4A5D23]/20 rounded-lg p-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-bold">${subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Envío</span>
                      <span className="font-bold">${costoEnvio}</span>
                    </div>
                    <div className="flex justify-between border-t border-[#4A5D23]/20 mt-2 pt-2">
                      <span className="font-bold text-[#4A5D23]">Total</span>
                      <span className="font-bold text-[#4A5D23]">${total}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {tipoPedido && (
              <div className="mt-6">
                <h3 className="text-sm font-bold text-gray-700 mb-2">¿Cómo vas a pagar?</h3>
                <div className="flex flex-col gap-2">
                  {tipoPedido === 'mesa' && (
                    <button
                      type="button"
                      onClick={() => setMetodoPago('efectivo')}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-colors ${metodoPago === 'efectivo' ? 'border-[#4A5D23] bg-[#FDF6E3]' : 'border-gray-200 hover:border-gray-300'}`}
                    >
                      <Banknote size={20} className="text-[#4A5D23]" />
                      <div>
                        <p className="font-bold text-sm">Pagar en el local (efectivo)</p>
                        <p className="text-xs text-gray-500">Pagás cuando pedís la cuenta</p>
                      </div>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setMetodoPago('mercadopago')}
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-colors ${metodoPago === 'mercadopago' ? 'border-[#4A5D23] bg-[#FDF6E3]' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    <CreditCard size={20} className="text-[#4A5D23]" />
                    <div>
                      <p className="font-bold text-sm">Pagar online (MercadoPago)</p>
                      <p className="text-xs text-gray-500">Tarjeta, débito o dinero en cuenta</p>
                    </div>
                  </button>
                  {(tipoPedido === 'takeaway' || tipoPedido === 'delivery') && (
                    <p className="text-xs text-gray-600 text-center mt-1">
                      {tipoPedido === 'takeaway' ? 'Take Away' : 'Delivery'} requiere pago online por MercadoPago
                    </p>
                  )}
                </div>
              </div>
            )}

            <button
              onClick={handleFinalizar}
              disabled={!tipoPedido || enviando || !estadoLocal.abierto}
              className={`w-full mt-8 py-3 rounded-full font-bold text-lg transition-colors ${
                !tipoPedido || enviando || !estadoLocal.abierto
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-[#4A5D23] text-white hover:bg-[#3a4a1b]'
              }`}
            >
              {!estadoLocal.abierto
                ? 'Cerrado — No se puede pedir'
                : enviando
                ? 'Guardando pedido...'
                : 'Confirmar Pedido'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}