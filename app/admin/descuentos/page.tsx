'use client';

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import {
  RefreshCw,
  Plus,
  X,
  Check,
  Trash2,
  Percent,
  Calendar,
  Clock,
  Edit2,
  Power,
  AlertCircle,
} from 'lucide-react';

type Producto = {
  id: number;
  nombre: string;
  precio: number;
  categoria: string;
};

type Descuento = {
  id: number;
  producto_id: number;
  porcentaje: number;
  fecha_inicio: string;
  fecha_fin: string;
  activo: boolean;
  created_at: string;
};

type EstadoCalculado = 'activo' | 'programado' | 'vencido' | 'inactivo';

function calcularEstado(d: Descuento, now: Date): EstadoCalculado {
  if (!d.activo) return 'inactivo';
  const inicio = new Date(d.fecha_inicio).getTime();
  const fin = new Date(d.fecha_fin).getTime();
  const t = now.getTime();
  if (t < inicio) return 'programado';
  if (t > fin) return 'vencido';
  return 'activo';
}

const ESTADOS_INFO: Record<EstadoCalculado, { label: string; color: string }> = {
  activo: { label: 'Activo ahora', color: 'bg-green-100 text-green-800' },
  programado: { label: 'Programado', color: 'bg-blue-100 text-blue-800' },
  vencido: { label: 'Vencido', color: 'bg-gray-100 text-gray-600' },
  inactivo: { label: 'Inactivo', color: 'bg-red-100 text-red-700' },
};

function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalInput(local: string): string {
  // "2026-12-30T14:30" -> ISO con offset local
  return new Date(local).toISOString();
}

function ahoraLocalInput(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() + 5);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatearFechaHora(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminDescuentosPage() {
  const [descuentos, setDescuentos] = useState<Descuento[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [filtro, setFiltro] = useState<'todos' | EstadoCalculado>('todos');
  const [now, setNow] = useState(new Date());

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<Descuento | null>(null);
  const [form, setForm] = useState({
    producto_id: '',
    porcentaje: '',
    fecha_inicio: ahoraLocalInput(),
    fecha_fin: ahoraLocalInput(),
    activo: true,
  });
  const [guardando, setGuardando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const [eliminandoId, setEliminandoId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  // Tick local cada 30s para recalcular estado (sin consultar DB)
  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(i);
  }, []);

  const cargarDatos = async (esAutoRefresh = false) => {
    if (!esAutoRefresh) setCargando(true);
    setRefrescando(true);

    const [{ data: descData, error: descErr }, { data: prodData, error: prodErr }] =
      await Promise.all([
        supabase.from('descuentos').select('*').order('fecha_inicio', { ascending: false }),
        supabase.from('productos').select('id, nombre, precio, categoria').order('id'),
      ]);

    if (descErr) console.error(descErr);
    if (prodErr) console.error(prodErr);

    setDescuentos(descData || []);
    setProductos(prodData || []);
    setCargando(false);
    setRefrescando(false);
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    const i = setInterval(() => cargarDatos(true), 20000);
    return () => clearInterval(i);
  }, []);

  const productoMap = useMemo(() => {
    const m: Record<number, Producto> = {};
    productos.forEach((p) => (m[p.id] = p));
    return m;
  }, [productos]);

  const abrirModalNuevo = () => {
    setEditando(null);
    const inicio = ahoraLocalInput();
    const finDate = new Date();
    finDate.setHours(finDate.getHours() + 2);
    const pad = (n: number) => String(n).padStart(2, '0');
    const fin = `${finDate.getFullYear()}-${pad(finDate.getMonth() + 1)}-${pad(finDate.getDate())}T${pad(finDate.getHours())}:${pad(finDate.getMinutes())}`;

    setForm({
      producto_id: '',
      porcentaje: '',
      fecha_inicio: inicio,
      fecha_fin: fin,
      activo: true,
    });
    setErrorModal(null);
    setModalAbierto(true);
  };

  const abrirModalEditar = (d: Descuento) => {
    setEditando(d);
    setForm({
      producto_id: String(d.producto_id),
      porcentaje: String(d.porcentaje),
      fecha_inicio: toLocalInput(d.fecha_inicio),
      fecha_fin: toLocalInput(d.fecha_fin),
      activo: d.activo,
    });
    setErrorModal(null);
    setModalAbierto(true);
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guardando) return;
    setErrorModal(null);

    const porcentajeNum = parseInt(form.porcentaje, 10);
    if (!editando && !form.producto_id) {
      setErrorModal('Elegí un producto.');
      return;
    }
    if (isNaN(porcentajeNum) || porcentajeNum <= 0 || porcentajeNum > 100) {
      setErrorModal('El porcentaje debe estar entre 1 y 100.');
      return;
    }
    if (!form.fecha_inicio || !form.fecha_fin) {
      setErrorModal('Completá fecha de inicio y fin.');
      return;
    }

    const inicioISO = fromLocalInput(form.fecha_inicio);
    const finISO = fromLocalInput(form.fecha_fin);
    if (new Date(finISO) <= new Date(inicioISO)) {
      setErrorModal('La fecha de fin debe ser posterior a la de inicio.');
      return;
    }

    setGuardando(true);

    if (editando) {
      const { error } = await supabase.rpc('actualizar_descuento', {
        p_id: editando.id,
        p_porcentaje: porcentajeNum,
        p_fecha_inicio: inicioISO,
        p_fecha_fin: finISO,
        p_activo: form.activo,
      });
      setGuardando(false);
      if (error) {
        setErrorModal(error.message || 'No se pudo actualizar el descuento.');
        return;
      }
    } else {
      const { error } = await supabase.rpc('crear_descuento', {
        p_producto_id: Number(form.producto_id),
        p_porcentaje: porcentajeNum,
        p_fecha_inicio: inicioISO,
        p_fecha_fin: finISO,
      });
      setGuardando(false);
      if (error) {
        setErrorModal(error.message || 'No se pudo crear el descuento.');
        return;
      }
    }

    setModalAbierto(false);
    cargarDatos();
  };

  const eliminarDescuento = async (id: number) => {
    if (!confirm(`¿Seguro querés ELIMINAR el descuento #${id}?`)) return;
    setEliminandoId(id);
    const { error } = await supabase.from('descuentos').delete().eq('id', id);
    if (error) {
      console.error(error);
      alert('Error al eliminar: ' + error.message);
    } else {
      setDescuentos((prev) => prev.filter((d) => d.id !== id));
    }
    setEliminandoId(null);
  };

  const toggleActivo = async (d: Descuento) => {
    setTogglingId(d.id);
    const { error } = await supabase
      .from('descuentos')
      .update({ activo: !d.activo })
      .eq('id', d.id);
    if (error) {
      console.error(error);
      alert('Error: ' + error.message);
    } else {
      setDescuentos((prev) =>
        prev.map((x) => (x.id === d.id ? { ...x, activo: !x.activo } : x))
      );
    }
    setTogglingId(null);
  };

  const filtrados = useMemo(() => {
    return descuentos.filter((d) => {
      if (filtro === 'todos') return true;
      return calcularEstado(d, now) === filtro;
    });
  }, [descuentos, filtro, now]);

  return (
    <div>
      <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
        <h2 className="text-3xl font-serif font-bold text-[#4A5D23]">
          Descuentos ({filtrados.length})
        </h2>
        <div className="flex gap-2">
          <button
            onClick={abrirModalNuevo}
            className="bg-[#4A5D23] text-white px-4 py-2 rounded-full font-bold text-sm hover:bg-[#3a4a1b] transition-colors flex items-center gap-2"
          >
            <Plus size={16} /> Nuevo descuento
          </button>
          <button
            onClick={() => cargarDatos()}
            className="bg-white border border-[#4A5D23] text-[#4A5D23] px-4 py-2 rounded-full font-bold hover:bg-[#4A5D23] hover:text-white transition-colors flex items-center gap-2"
          >
            <RefreshCw size={16} className={refrescando ? 'animate-spin' : ''} />
            Actualizar
          </button>
        </div>
      </div>

      <p className="text-xs text-gray-500 mb-4 flex items-center gap-1">
        <RefreshCw size={12} /> Actualizando automáticamente cada 20 segundos
      </p>

      <div className="flex gap-2 mb-4 flex-wrap">
        {(['todos', 'activo', 'programado', 'vencido', 'inactivo'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFiltro(f)}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
              filtro === f
                ? 'bg-[#4A5D23] text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-[#4A5D23]'
            }`}
          >
            {f === 'todos' ? 'Todos' : ESTADOS_INFO[f].label}
          </button>
        ))}
      </div>

      {cargando ? (
        <p className="text-center text-gray-500 py-12">Cargando descuentos...</p>
      ) : filtrados.length === 0 ? (
        <p className="text-center text-gray-500 py-12">
          No hay descuentos {filtro !== 'todos' && `en estado "${ESTADOS_INFO[filtro].label}"`}.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {filtrados.map((d) => {
            const estado = calcularEstado(d, now);
            const info = ESTADOS_INFO[estado];
            const prod = productoMap[d.producto_id];
            const precioFinal = prod ? Math.round(prod.precio * (1 - d.porcentaje / 100)) : 0;

            return (
              <div
                key={d.id}
                className={`bg-white rounded-xl shadow-sm border p-4 ${
                  estado === 'inactivo' || estado === 'vencido'
                    ? 'border-gray-200 opacity-80'
                    : estado === 'activo'
                    ? 'border-green-200'
                    : 'border-gray-100'
                }`}
              >
                <div className="flex justify-between items-start flex-wrap gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="text-lg font-bold text-gray-800">
                        Descuento #{d.id}
                      </h3>
                      <span className={`text-xs font-bold px-2 py-1 rounded-full ${info.color}`}>
                        {info.label}
                      </span>
                      <span className="text-xs font-bold px-2 py-1 rounded-full bg-magenta-100 bg-[#c2185b]/10 text-[#c2185b] flex items-center gap-1">
                        <Percent size={12} /> {d.porcentaje}% OFF
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">
                      <strong>{prod ? prod.nombre : `Producto #${d.producto_id}`}</strong>
                      {prod && (
                        <span className="text-gray-500">
                          {' '}— ${prod.precio} → <span className="font-bold text-[#c2185b]">${precioFinal}</span>
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-2 flex-wrap">
                      <Calendar size={12} /> Inicio: {formatearFechaHora(d.fecha_inicio)}
                      <Clock size={12} className="ml-2" /> Fin: {formatearFechaHora(d.fecha_fin)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => toggleActivo(d)}
                    disabled={togglingId === d.id}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-colors disabled:opacity-50 ${
                      d.activo
                        ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                  >
                    <Power size={16} />
                    {d.activo ? 'Desactivar' : 'Activar'}
                  </button>

                  <button
                    onClick={() => abrirModalEditar(d)}
                    className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors"
                  >
                    <Edit2 size={16} />
                    Editar
                  </button>

                  <button
                    onClick={() => eliminarDescuento(d.id)}
                    disabled={eliminandoId === d.id}
                    className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-red-100 text-red-700 hover:bg-red-200 transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                    {eliminandoId === d.id ? 'Eliminando...' : 'Eliminar'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalAbierto && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalAbierto(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700"
            >
              <X size={24} />
            </button>

            <h3 className="text-2xl font-serif font-bold text-[#4A5D23] mb-4">
              {editando ? 'Editar descuento' : 'Nuevo descuento'}
            </h3>

            <form onSubmit={handleGuardar} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  Producto *
                </label>
                <select
                  value={form.producto_id}
                  onChange={(e) => setForm({ ...form, producto_id: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  disabled={!!editando}
                  required
                >
                  <option value="">Elegí un producto</option>
                  {productos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} (${p.precio})
                    </option>
                  ))}
                </select>
                {editando && (
                  <p className="text-xs text-gray-500 mt-1">
                    El producto no se puede cambiar en un descuento existente.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  Porcentaje de descuento (%) *
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={form.porcentaje}
                  onChange={(e) => setForm({ ...form, porcentaje: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  Fecha y hora de inicio *
                </label>
                <input
                  type="datetime-local"
                  value={form.fecha_inicio}
                  onChange={(e) => setForm({ ...form, fecha_inicio: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  Fecha y hora de fin *
                </label>
                <input
                  type="datetime-local"
                  value={form.fecha_fin}
                  onChange={(e) => setForm({ ...form, fecha_fin: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  required
                />
              </div>

              {editando && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.activo}
                    onChange={(e) => setForm({ ...form, activo: e.target.checked })}
                    className="w-4 h-4 accent-[#4A5D23]"
                  />
                  <span className="text-sm font-bold text-gray-700">
                    Descuento activo
                  </span>
                </label>
              )}

              {errorModal && (
                <div className="bg-red-50 border border-red-300 text-red-700 text-sm font-bold p-3 rounded-lg flex items-start gap-2">
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                  <span>{errorModal}</span>
                </div>
              )}

              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-full font-bold hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="flex-1 bg-[#4A5D23] text-white py-3 rounded-full font-bold hover:bg-[#3a4a1b] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {guardando ? 'Guardando...' : (<><Check size={18} /> Guardar</>)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}