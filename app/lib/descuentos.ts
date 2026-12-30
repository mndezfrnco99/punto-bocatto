// app/lib/descuentos.ts

export type Descuento = {
  id: number;
  producto_id: number;
  porcentaje: number;
  fecha_inicio: string;
  fecha_fin: string;
  activo: boolean;
};

export function precioConDescuento(precio: number, porcentaje: number): number {
  return Math.round(precio * (1 - porcentaje / 100));
}

export function esDescuentoActivo(d: Descuento, now: Date = new Date()): boolean {
  if (!d.activo) return false;
  const inicio = new Date(d.fecha_inicio).getTime();
  const fin = new Date(d.fecha_fin).getTime();
  const t = now.getTime();
  return t >= inicio && t <= fin;
}

export function formatearTiempoRestante(fechaFin: string, now: Date = new Date()): string {
  const fin = new Date(fechaFin).getTime();
  const diff = fin - now.getTime();
  if (diff <= 0) return '00:00:00';
  const totalSeg = Math.floor(diff / 1000);
  const h = Math.floor(totalSeg / 3600);
  const m = Math.floor((totalSeg % 3600) / 60);
  const s = totalSeg % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}