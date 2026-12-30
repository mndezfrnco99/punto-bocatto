// app/lib/horario.ts

export type EstadoLocal = {
  abierto: boolean;
  mensaje: string;
};

// Horarios: 7:30 a 14:00 y 17:30 a 23:30
// Margen de tolerancia: 0 minutos (corte exacto en el cierre)
const MARGEN_MINUTOS = 0;

function estaEnRango(minutosActuales: number, inicio: number, fin: number, margen: number): boolean {
  return minutosActuales >= inicio && minutosActuales <= fin + margen;
}

export function getEstadoLocal(now: Date = new Date()): EstadoLocal {
  // Forzar abierto en desarrollo (opcional, se controla con .env.local)
  if (process.env.NEXT_PUBLIC_FORZAR_ABIERTO === 'true') {
    return { abierto: true, mensaje: 'Forzado abierto (dev)' };
  }

  const partes = new Intl.DateTimeFormat('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const hora = Number(partes.find((p) => p.type === 'hour')?.value ?? '0');
  const minuto = Number(partes.find((p) => p.type === 'minute')?.value ?? '0');
  const minutosActuales = hora * 60 + minuto;

  const inicioManana = 7 * 60 + 30;   // 07:30
  const finManana = 14 * 60;          // 14:00
  const inicioTarde = 17 * 60 + 30;   // 17:30
  const finTarde = 23 * 60 + 30;      // 23:30

  const abiertoManana = estaEnRango(minutosActuales, inicioManana, finManana, MARGEN_MINUTOS);
  const abiertoTarde = estaEnRango(minutosActuales, inicioTarde, finTarde, MARGEN_MINUTOS);

  const abierto = abiertoManana || abiertoTarde;

  return {
    abierto,
    mensaje: abierto
      ? 'Estamos abiertos. ¡Hacé tu pedido!'
      : 'Estamos cerrados. Horario: 7:30 a 14hs y 17:30 a 23:30hs.',
  };
}

/**
 * Valida que una hora (HH:MM) esté dentro del horario de atención.
 * Acepta tanto "HH:MM" como "HH:MM:SS".
 * Devuelve true si cae en 07:30–14:00 o 17:30–23:30 (sin margen de tolerancia).
 */
export function esHorarioAtencion(horaStr: string): boolean {
  const partes = horaStr.split(':');
  const h = Number(partes[0] ?? '0');
  const m = Number(partes[1] ?? '0');
  if (isNaN(h) || isNaN(m)) return false;

  const minutos = h * 60 + m;
  const inicioManana = 7 * 60 + 30;
  const finManana = 14 * 60;
  const inicioTarde = 17 * 60 + 30;
  const finTarde = 23 * 60 + 30;

  return (
    (minutos >= inicioManana && minutos <= finManana) ||
    (minutos >= inicioTarde && minutos <= finTarde)
  );
}