'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Calendar, Clock, Users, Phone, User, MessageSquare, CheckCircle, AlertCircle, ChevronDown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { esHorarioAtencion } from '../lib/horario';

const DURACIONES = [
  { valor: 60, label: '1 hora' },
  { valor: 90, label: '1 hora y media' },
  { valor: 120, label: '2 horas' },
];

// Genera franjas de 30 min dentro del horario de atención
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

// Devuelve true si la hora + duración entra con margen de 15 min antes del cierre
function entraConMargen(horaStr: string, duracionMin: number): boolean {
  const [h, m] = horaStr.split(':').map(Number);
  const inicioMin = h * 60 + m;
  const finMin = inicioMin + duracionMin;

  if (inicioMin >= 7 * 60 + 30 && inicioMin < 14 * 60) {
    // Mañana: cierre 14:00, margen 15 min → límite 13:45
    return finMin <= 13 * 60 + 45;
  }
  if (inicioMin >= 17 * 60 + 30 && inicioMin < 23 * 60 + 30) {
    // Tarde: cierre 23:30, margen 15 min → límite 23:15
    return finMin <= 23 * 60 + 15;
  }
  return false;
}

type ReservaCreada = {
  id: number;
  fecha: string;
  hora: string;
  duracion_minutos: number;
  cantidad_personas: number;
  nombre_cliente: string;
  telefono_cliente: string;
  estado: string;
};

export default function ReservasPage() {
  const [fecha, setFecha] = useState(hoyISO());
  const [hora, setHora] = useState('');
  const [duracion, setDuracion] = useState(60);
  const [personas, setPersonas] = useState(2);
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [comentarios, setComentarios] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reservaCreada, setReservaCreada] = useState<ReservaCreada | null>(null);

  const fechaMinima = hoyISO();

  // Horas válidas: dentro del horario, con margen de 15 min y respetando la duración
  const horasDelDia = useMemo(() => {
    const esHoy = fecha === hoyISO();
    const minFuturo = esHoy ? ahoraMinutosArgentina() + 60 : 0;

    return HORAS_DISPONIBLES.filter((h) => {
      if (!entraConMargen(h, duracion)) return false;
      if (esHoy) {
        const [hh, mm] = h.split(':').map(Number);
        if (hh * 60 + mm < minFuturo) return false;
      }
      return true;
    });
  }, [fecha, duracion]);

  useEffect(() => {
    if (hora && !horasDelDia.includes(hora)) {
      setHora('');
    }
  }, [horasDelDia, hora]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    setError(null);

    if (!fecha || !hora) {
      setError('Elegí fecha y hora para tu reserva.');
      return;
    }
    if (!nombre.trim()) {
      setError('Ingresá tu nombre.');
      return;
    }
    const telLimpio = telefono.replace(/\D/g, '');
    if (telLimpio.length < 8 || telLimpio.length > 15) {
      setError('Ingresá un teléfono válido (8 a 15 dígitos).');
      return;
    }
    if (!esHorarioAtencion(hora)) {
      setError('La hora elegida está fuera del horario de atención (7:30–14h y 17:30–23:30h).');
      return;
    }
    if (!entraConMargen(hora, duracion)) {
      setError('La reserva terminaría muy cerca del cierre. Elegí una hora más temprana o menor duración.');
      return;
    }

    setEnviando(true);

    const { data, error: rpcError } = await supabase.rpc('crear_reserva', {
      p_fecha: fecha,
      p_hora: `${hora}:00`,
      p_duracion: duracion,
      p_personas: personas,
      p_nombre: nombre.trim(),
      p_telefono: telLimpio,
      p_comentarios: comentarios.trim() || null,
    });

    setEnviando(false);

    if (rpcError) {
      console.error(rpcError);
      setError(rpcError.message || 'No se pudo crear la reserva. Intentá de nuevo.');
      return;
    }

    setReservaCreada(data as ReservaCreada);
  };

  const resetFormulario = () => {
    setReservaCreada(null);
    setFecha(hoyISO());
    setHora('');
    setDuracion(60);
    setPersonas(2);
    setNombre('');
    setTelefono('');
    setComentarios('');
    setError(null);
  };

  if (reservaCreada) {
    return (
      <div className="min-h-screen relative font-sans text-gray-800">
        <div className="absolute inset-0 bg-[#FDF6E3]" />
        <div className="absolute inset-0 bg-[url('/pattern-fondo.png')] bg-repeat pointer-events-none" />
        <div className="absolute inset-0 bg-[#FDF6E3]/85 pointer-events-none" />

        <div className="relative z-10">
          <header className="bg-[#4A5D23] text-[#FDF6E3] py-4 px-4 sticky top-0 z-50 shadow-md">
            <div className="max-w-3xl mx-auto flex items-center gap-4">
              <Link href="/" className="hover:text-white transition-colors">
                <ArrowLeft size={24} />
              </Link>
              <h1 className="text-2xl font-serif font-bold">Reserva recibida</h1>
            </div>
          </header>

          <main className="max-w-xl mx-auto px-4 py-12">
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 text-center">
              <div className="bg-green-100 text-green-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={36} />
              </div>
              <h2 className="text-3xl font-serif font-bold text-[#4A5D23] mb-2">
                ¡Reserva recibida!
              </h2>
              <p className="text-gray-500 mb-6">
                Te vamos a confirmar por WhatsApp al número que nos dejaste.
              </p>

              <div className="bg-[#FDF6E3] rounded-xl p-4 text-left flex flex-col gap-2 text-sm mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-500">Reserva #</span>
                  <span className="font-bold">{reservaCreada.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Fecha</span>
                  <span className="font-bold">{reservaCreada.fecha}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Hora</span>
                  <span className="font-bold">{reservaCreada.hora.slice(0, 5)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Personas</span>
                  <span className="font-bold">{reservaCreada.cantidad_personas}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Nombre</span>
                  <span className="font-bold">{reservaCreada.nombre_cliente}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={resetFormulario}
                  className="bg-[#4A5D23] text-white px-6 py-3 rounded-full font-bold hover:bg-[#3a4a1b] transition-colors"
                >
                  Hacer otra reserva
                </button>
                <Link
                  href="/"
                  className="bg-white border-2 border-[#4A5D23] text-[#4A5D23] px-6 py-3 rounded-full font-bold hover:bg-[#FDF6E3] transition-colors"
                >
                  Volver al inicio
                </Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative font-sans text-gray-800 pb-12">
      <div className="absolute inset-0 bg-[#FDF6E3]" />
      <div className="absolute inset-0 bg-[url('/pattern-fondo.png')] bg-repeat pointer-events-none" />
      <div className="absolute inset-0 bg-[#FDF6E3]/85 pointer-events-none" />

      <div className="relative z-10">
        <header className="bg-[#4A5D23] text-[#FDF6E3] py-4 px-4 sticky top-0 z-50 shadow-md">
          <div className="max-w-3xl mx-auto flex items-center gap-4">
            <Link href="/" className="hover:text-white transition-colors">
              <ArrowLeft size={24} />
            </Link>
            <h1 className="text-2xl font-serif font-bold">Reservar Mesa</h1>
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-4 py-8">
          <div className="text-center mb-8 bg-white/70 backdrop-blur-sm rounded-2xl p-6">
            <p className="text-sm font-bold tracking-widest text-[#c2185b] uppercase mb-2">
              Punto Bocatto
            </p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#4A5D23] mb-4">
              Reservá tu mesa
            </h2>
            <div className="w-16 h-1 bg-[#c2185b] mx-auto mb-4"></div>
            <p className="text-gray-700 leading-relaxed max-w-lg mx-auto">
              Completá el formulario y te confirmamos la reserva por WhatsApp.
              Cupo máximo: 6 personas por franja. Reservas desde 1 hora antes.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col gap-5">

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                <Calendar size={14} className="inline mr-1 -mt-0.5" /> Fecha *
              </label>
              <input
                type="date"
                value={fecha}
                min={fechaMinima}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  <Clock size={14} className="inline mr-1 -mt-0.5" /> Hora *
                </label>
                <div className="relative">
                  <select
                    value={hora}
                    onChange={(e) => setHora(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23] appearance-none bg-white pr-10"
                    required
                  >
                    <option value="">
                      {horasDelDia.length === 0 ? 'No hay horarios disponibles' : 'Elegí una hora'}
                    </option>
                    {horasDelDia.filter((h) => h < '14:00').length > 0 && (
                      <optgroup label="Mañana (7:30–14:00)">
                        {horasDelDia.filter((h) => h < '14:00').map((h) => (
                          <option key={h} value={h}>{h}</option>
                        ))}
                      </optgroup>
                    )}
                    {horasDelDia.filter((h) => h >= '17:30').length > 0 && (
                      <optgroup label="Tarde/Noche (17:30–23:30)">
                        {horasDelDia.filter((h) => h >= '17:30').map((h) => (
                          <option key={h} value={h}>{h}</option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                  <ChevronDown size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  <Clock size={14} className="inline mr-1 -mt-0.5" /> Duración *
                </label>
                <div className="relative">
                  <select
                    value={duracion}
                    onChange={(e) => setDuracion(Number(e.target.value))}
                    className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23] appearance-none bg-white pr-10"
                  >
                    {DURACIONES.map((d) => (
                      <option key={d.valor} value={d.valor}>{d.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                <Users size={14} className="inline mr-1 -mt-0.5" /> Cantidad de personas *
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPersonas((p) => Math.max(1, p - 1))}
                  className="w-10 h-10 rounded-full border border-gray-300 text-gray-700 font-bold hover:bg-gray-100"
                >
                  −
                </button>
                <span className="font-bold text-xl w-10 text-center">{personas}</span>
                <button
                  type="button"
                  onClick={() => setPersonas((p) => Math.min(6, p + 1))}
                  className="w-10 h-10 rounded-full border border-gray-300 text-gray-700 font-bold hover:bg-gray-100"
                >
                  +
                </button>
                <span className="text-xs text-gray-500 ml-2">Máximo 6 por reserva</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                <User size={14} className="inline mr-1 -mt-0.5" /> Nombre y apellido *
              </label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Lucas Martínez"
                className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                <Phone size={14} className="inline mr-1 -mt-0.5" /> Teléfono / WhatsApp *
              </label>
              <input
                type="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="Ej: 343 741 4309"
                className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                <MessageSquare size={14} className="inline mr-1 -mt-0.5" /> Comentarios (opcional)
              </label>
              <textarea
                value={comentarios}
                onChange={(e) => setComentarios(e.target.value)}
                rows={2}
                placeholder="Cumpleaños, silla para bebé, alguna alergia..."
                className="w-full p-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-300 text-red-700 text-sm font-bold p-3 rounded-lg flex items-start gap-2">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={enviando || horasDelDia.length === 0}
              className="bg-[#4A5D23] text-white py-4 rounded-full font-bold text-lg hover:bg-[#3a4a1b] transition-colors disabled:opacity-50 shadow-lg"
            >
              {enviando ? 'Enviando reserva...' : 'Confirmar reserva'}
            </button>

            <p className="text-xs text-gray-500 text-center">
              La reserva queda como <strong>pendiente</strong> hasta que la confirmemos desde el local.
            </p>
          </form>
        </main>
      </div>
    </div>
  );
}