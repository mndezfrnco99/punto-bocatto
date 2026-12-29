'use client';

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import {
  RefreshCw,
  Plus,
  X,
  Check,
  XCircle,
  Trash2,
  Calendar,
  Clock,
  Users,
  Phone,
  MessageSquare,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

type Reserva = {
  id: number;
  fecha: string;
  hora: string;
  duracion_minutos: number;
  cantidad_personas: number;
  nombre_cliente: string;
  telefono_cliente: string;
  comentarios: string | null;
  estado: 'pendiente' | 'confirmada' | 'cancelada';
  created_at: string;
};

const DURACIONES = [
  { valor: 60, label: '1 hora' },
  { valor: 90, label: '1 hora y media' },
  { valor: 120, label: '2 horas' },
];

function generarHoras(): string[] {
  const horas: string[] = [];
  const agregarRango = (inicioH: number, inicioM: number, finH: number, finM: number) => {
    let h = inicioH;
    let m = inicioM;
    while (h < finH || (h === finH && m <= finM)) {
      horas.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
      m += 30;
      if (m >= 60) {
        m = 0;
        h++;
      }
    }
  };
  agregarRango(7, 30, 13, 30);
  agregarRango(17, 30, 23, 0);
  return horas;
}
const HORAS_DISPONIBLES = generarHoras();

function hoyISO(): string {
  const ahora = new Date();
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(ahora);
  const y = partes.find((p) => p.type === 'year')?.value ?? '2026';
  const m = partes.find((p) => p.type === 'month')?.value ?? '01';
  const d = partes.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

function ahoraMinutosArgentina(): number {
  const ahora = new Date();
  const partes = new Intl.DateTimeFormat('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(ahora);
  const h = Number(partes.find((p) => p.type === 'hour')?.value ?? '0');
  const m = Number(partes.find((p) => p.type === 'minute')?.value ?? '0');
  return h * 60 + m;
}

function entraConMargen(horaStr: string, duracionMin: number): boolean {
  const [h, m] = horaStr.split(':').map(Number);
  const inicioMin = h * 60 + m;
  const finMin = inicioMin + duracionMin;

  if (inicioMin >= 7 * 60 + 30 && inicioMin < 14 * 60) {
    return finMin <= 13 * 60 + 45;
  }
  if (inicioMin >= 17 * 60 + 30 && inicioMin < 23 * 60 + 30) {
    return finMin <= 23 * 60 + 15;
  }
  return false;
}

const ESTADOS_INFO: Record<string, { label: string; color: string }> = {
  pendiente: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
  confirmada: { label: 'Confirmada', color: 'bg-green-100 text-green-800' },
  cancelada: { label: 'Cancelada', color: 'bg-red-100 text-red-700' },
};

export default function AdminReservasPage() {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState<'todas' | Reserva['estado']>('todas');
  const [filtroFecha, setFiltroFecha] = useState('');

  const [actualizandoId, setActualizandoId] = useState<number | null>(null);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState({
    fecha: hoyISO(),
    hora: '',
    duracion: 60,
    personas: 2,
    nombre: '',
    telefono: '',
    comentarios: '',
  });
  const [guardando, setGuardando] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const horasDelDia = useMemo(() => {
    const esHoy = form.fecha === hoyISO();
    const minFuturo = esHoy ? ahoraMinutosArgentina() + 60 : 0;

    return HORAS_DISPONIBLES.filter((h) => {
      if (!entraConMargen(h, form.duracion)) return false;
      if (esHoy) {
        const [hh, mm] = h.split(':').map(Number);
        if (hh * 60 + mm < minFuturo) return false;
      }
      return true;
    });
  }, [form.fecha, form.duracion]);

  useEffect(() => {
    if (form.hora && !horasDelDia.includes(form.hora)) {
      setForm((f) => ({ ...f, hora: '' }));
    }
  }, [horasDelDia, form.hora]);

  const cargarReservas = async (esAutoRefresh = false) => {
    if (!esAutoRefresh) setCargando(true);
    setRefrescando(true);

    const { data, error } = await supabase
      .from('reservas')
      .select('*')
      .order('fecha', { ascending: true })
      .order('hora', { ascending: true });

    if (error) {
      console.error(error);
    } else {
      setReservas(data || []);
    }
    setCargando(false);
    setRefrescando(false);
  };

  useEffect(() => {
    cargarReservas();
  }, []);

  useEffect(() => {
    const intervalo = setInterval(() => cargarReservas(true), 15000);
    return () => clearInterval(intervalo);
  }, []);

  const cambiarEstado = async (id: number, nuevo: Reserva['estado']) => {
    setActualizandoId(id);
    const { error } = await supabase
      .from('reservas')
      .update({ estado: nuevo })
      .eq('id', id);

    if (error) {
      console.error(error);
      alert('Error al actualizar: ' + error.message);
    } else {
      setReservas((prev) =>
        prev.map((r) => (r.id === id ? { ...r, estado: nuevo } : r))
      );
    }
    setActualizandoId(null);
  };

  const cancelarReserva = async (id: number) => {
    if (!confirm(`¿Seguro querés CANCELAR la reserva #${id}?`)) return;
    await cambiarEstado(id, 'cancelada');
  };

  const eliminarReserva = async (id: number) => {
    if (!confirm(`¿Seguro querés ELIMINAR la reserva #${id}? Esta acción es irreversible.`)) return;
    setEliminandoId(id);
    const { error } = await supabase.from('reservas').delete().eq('id', id);
    if (error) {
      console.error(error);
      alert('Error al eliminar: ' + error.message);
    } else {
      setReservas((prev) => prev.filter((r) => r.id !== id));
    }
    setEliminandoId(null);
  };

  const abrirModalNueva = () => {
    setForm({
      fecha: hoyISO(),
      hora: '',
      duracion: 60,
      personas: 2,
      nombre: '',
      telefono: '',
      comentarios: '',
    });
    setErrorModal(null);
    setModalAbierto(true);
  };

  const handleCrearManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guardando) return;
    setErrorModal(null);

    if (!form.fecha || !form.hora || !form.nombre.trim()) {
      setErrorModal('Completá fecha, hora y nombre.');
      return;
    }
    const telLimpio = form.telefono.replace(/\D/g, '');
    if (telLimpio.length < 8 || telLimpio.length > 15) {
      setErrorModal('Teléfono inválido (8 a 15 dígitos).');
      return;
    }

    setGuardando(true);
    const { data, error } = await supabase.rpc('crear_reserva', {
      p_fecha: form.fecha,
      p_hora: `${form.hora}:00`,
      p_duracion: form.duracion,
      p_personas: form.personas,
      p_nombre: form.nombre.trim(),
      p_telefono: telLimpio,
      p_comentarios: form.comentarios.trim() || null,
    });
    setGuardando(false);

    if (error) {
      console.error(error);
      setErrorModal(error.message || 'No se pudo crear la reserva.');
      return;
    }

    setModalAbierto(false);
    cargarReservas();
    const nueva = data as Reserva;
    if (nueva?.id) {
      await supabase.from('reservas').update({ estado: 'confirmada' }).eq('id', nueva.id);
      cargarReservas();
    }
  };

  const reservasFiltradas = reservas.filter((r) => {
    if (filtroEstado !== 'todas' && r.estado !== filtroEstado) return false;
    if (filtroFecha && r.fecha !== filtroFecha) return false;
    return true;
  });

  const formatearHora = (h: string) => h.slice(0, 5);
  const formatearFecha = (f: string) => {
    const [y, m, d] = f.split('-');
    return `${d}/${m}/${y}`;
  };
  const linkWhatsapp = (tel: string) => {
    const limpio = tel.replace(/\D/g, '');
    return `https://wa.me/${limpio}`;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
        <h2 className="text-3xl font-serif font-bold text-[#4A5D23]">
          Reservas ({reservasFiltradas.length})
        </h2>
        <div className="flex gap-2">
          <button
            onClick={abrirModalNueva}
            className="bg-[#4A5D23] text-white px-4 py-2 rounded-full font-bold text-sm hover:bg-[#3a4a1b] transition-colors flex items-center gap-2"
          >
            <Plus size={16} /> Nueva reserva
          </button>
          <button
            onClick={() => cargarReservas()}
            className="bg-white border border-[#4A5D23] text-[#4A5D23] px-4 py-2 rounded-full font-bold hover:bg-[#4A5D23] hover:text-white transition-colors flex items-center gap-2"
          >
            <RefreshCw size={16} className={refrescando ? 'animate-spin' : ''} />
            Actualizar
          </button>
        </div>
      </div>

      <p className="text-xs text-gray-500 mb-4 flex items-center gap-1">
        <RefreshCw size={12} /> Actualizando automáticamente cada 15 segundos
      </p>

      <div className="flex gap-2 mb-4 flex-wrap items-center">
        <button
          onClick={() => setFiltroEstado('todas')}
          className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
            filtroEstado === 'todas'
              ? 'bg-[#4A5D23] text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:border-[#4A5D23]'
          }`}
        >
          Todas
        </button>
        {(['pendiente', 'confirmada', 'cancelada'] as Reserva['estado'][]).map((e) => (
          <button
            key={e}
            onClick={() => setFiltroEstado(e)}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
              filtroEstado === e
                ? 'bg-[#4A5D23] text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-[#4A5D23]'
            }`}
          >
            {ESTADOS_INFO[e].label}
          </button>
        ))}

        <div className="ml-auto flex items-center gap-2">
          <Calendar size={14} className="text-gray-500" />
          <input
            type="date"
            value={filtroFecha}
            onChange={(e) => setFiltroFecha(e.target.value)}
            className="p-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
          />
          {filtroFecha && (
            <button
              onClick={() => setFiltroFecha('')}
              className="text-xs text-gray-500 underline"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {cargando ? (
        <p className="text-center text-gray-500 py-12">Cargando reservas...</p>
      ) : reservasFiltradas.length === 0 ? (
        <p className="text-center text-gray-500 py-12">
          No hay reservas {filtroEstado !== 'todas' && `en estado "${filtroEstado}"`}
          {filtroFecha && ` para el ${formatearFecha(filtroFecha)}`}.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {reservasFiltradas.map((reserva) => {
            const info = ESTADOS_INFO[reserva.estado] || ESTADOS_INFO.pendiente;
            const esPendiente = reserva.estado === 'pendiente';
            const esCancelada = reserva.estado === 'cancelada';

            return (
              <div
                key={reserva.id}
                className={`bg-white rounded-xl shadow-sm border p-4 ${
                  esCancelada ? 'border-red-200 opacity-80' : 'border-gray-100'
                }`}
              >
                <div className="flex justify-between items-start flex-wrap gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="text-lg font-bold text-gray-800">
                        Reserva #{reserva.id}
                      </h3>
                      <span className={`text-xs font-bold px-2 py-1 rounded-full ${info.color}`}>
                        {info.label}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 flex items-center gap-2 flex-wrap">
                      <Calendar size={14} /> {formatearFecha(reserva.fecha)}
                      <Clock size={14} className="ml-2" /> {formatearHora(reserva.hora)}
                      <span className="text-xs">({reserva.duracion_minutos} min)</span>
                      <Users size={14} className="ml-2" /> {reserva.cantidad_personas} pers.
                    </p>
                    <p className="text-sm text-gray-700 mt-1">
                      <strong>{reserva.nombre_cliente}</strong>
                    </p>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <Phone size={12} />
                      <a
                        href={linkWhatsapp(reserva.telefono_cliente)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-[#4A5D23]"
                      >
                        {reserva.telefono_cliente}
                      </a>
                    </p>
                    {reserva.comentarios && (
                      <p className="text-xs text-gray-600 mt-2 flex items-start gap-1">
                        <MessageSquare size={12} className="mt-0.5 shrink-0" />
                        <span>{reserva.comentarios}</span>
                      </p>
                    )}
                  </div>
                  <div className="text-right text-xs text-gray-400">
                    <p>Creada:</p>
                    <p>{new Date(reserva.created_at).toLocaleString('es-AR', {
                      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
                    })}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {esPendiente && (
                    <button
                      onClick={() => cambiarEstado(reserva.id, 'confirmada')}
                      disabled={actualizandoId === reserva.id}
                      className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-green-600 text-white hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      <CheckCircle size={16} />
                      {actualizandoId === reserva.id ? 'Confirmando...' : 'Confirmar'}
                    </button>
                  )}

                  {!esCancelada && (
                    <button
                      onClick={() => cancelarReserva(reserva.id)}
                      disabled={actualizandoId === reserva.id || eliminandoId === reserva.id}
                      className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-amber-100 text-amber-800 hover:bg-amber-200 transition-colors disabled:opacity-50"
                    >
                      <XCircle size={16} />
                      Cancelar
                    </button>
                  )}

                  <button
                    onClick={() => eliminarReserva(reserva.id)}
                    disabled={eliminandoId === reserva.id || actualizandoId === reserva.id}
                    className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-red-100 text-red-700 hover:bg-red-200 transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                    {eliminandoId === reserva.id ? 'Eliminando...' : 'Eliminar'}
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
              Nueva reserva
            </h3>

            <form onSubmit={handleCrearManual} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Fecha *</label>
                <input
                  type="date"
                  value={form.fecha}
                  onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Hora *</label>
                  <select
                    value={form.hora}
                    onChange={(e) => setForm({ ...form, hora: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                    required
                  >
                    <option value="">
                      {horasDelDia.length === 0 ? 'Sin horarios' : 'Elegí'}
                    </option>
                    {horasDelDia.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Duración</label>
                  <select
                    value={form.duracion}
                    onChange={(e) => setForm({ ...form, duracion: Number(e.target.value) })}
                    className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  >
                    {DURACIONES.map((d) => (
                      <option key={d.valor} value={d.valor}>{d.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Personas *</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={form.personas}
                  onChange={(e) => setForm({ ...form, personas: Number(e.target.value) })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nombre *</label>
                <input
                  type="text"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Teléfono *</label>
                <input
                  type="tel"
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Comentarios</label>
                <textarea
                  value={form.comentarios}
                  onChange={(e) => setForm({ ...form, comentarios: e.target.value })}
                  rows={2}
                  className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                />
              </div>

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
                  disabled={guardando || horasDelDia.length === 0}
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