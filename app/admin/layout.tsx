'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, Package, ClipboardList, LogOut, QrCode, Eye, EyeOff, CalendarDays, Percent } from 'lucide-react';

const UserGlassesIcon = ({ size = 24, className = "" }: { size?: number; className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="8" r="5" />
    <rect x="7.5" y="7" width="3.5" height="2.5" rx="1" />
    <rect x="13" y="7" width="3.5" height="2.5" rx="1" />
    <line x1="11" y1="8.2" x2="13" y2="8.2" />
    <path d="M4 21c0-3.5 3.5-5.5 8-5.5s8 2 8 5.5" />
  </svg>
);

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [autenticado, setAutenticado] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [verificando, setVerificando] = useState(true);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const flag = sessionStorage.getItem('admin_auth');
    if (flag === 'true') setAutenticado(true);
    setVerificando(false);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const adminPass = process.env.NEXT_PUBLIC_ADMIN_PASSWORD;
    if (password === adminPass) {
      sessionStorage.setItem('admin_auth', 'true');
      setAutenticado(true);
      setError('');
    } else {
      setError('Contraseña incorrecta');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_auth');
    setAutenticado(false);
    setPassword('');
  };

  if (verificando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF6E3]">
        <p className="text-gray-500">Cargando...</p>
      </div>
    );
  }

  if (!autenticado) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF6E3] p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm">
          <div className="flex justify-center mb-4">
            <div className="bg-[#4A5D23] p-3 rounded-full">
              <Lock className="text-white" size={24} />
            </div>
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#4A5D23] text-center mb-2">
            Panel de Administración
          </h1>
          <p className="text-sm text-gray-500 text-center mb-6">
            Punto Bocatto
          </p>
          <form onSubmit={handleLogin}>
            <div className="relative mb-4">
              <input
                type={mostrarPassword ? 'text' : 'password'}
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 pr-12 border border-gray-300 rounded-lg text-[#4A5D23] font-medium placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setMostrarPassword((v) => !v)}
                aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-[#4A5D23] transition-colors"
                tabIndex={-1}
              >
                {mostrarPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
            <button
              type="submit"
              className="w-full bg-[#4A5D23] text-white py-3 rounded-full font-bold hover:bg-[#3a4a1b] transition-colors"
            >
              Ingresar
            </button>
          </form>
          <Link
            href="/"
            className="block text-center text-sm text-gray-500 hover:text-[#4A5D23] mt-4"
          >
            ← Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDF6E3]">
      <header className="bg-[#4A5D23] text-[#FDF6E3] py-4 px-4 shadow-md print:hidden">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <UserGlassesIcon size={24} className="text-[#FDF6E3]" />
            <h1 className="text-xl font-serif font-bold">Panel Admin</h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm hover:text-white transition-colors"
          >
            <LogOut size={16} /> Cerrar sesión
          </button>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200 shadow-sm print:hidden">
        <div className="max-w-5xl mx-auto px-4 py-3 flex justify-center gap-2 overflow-x-auto hide-scrollbar">
          <Link
            href="/admin/productos"
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold transition-colors whitespace-nowrap ${
              pathname === '/admin/productos'
                ? 'bg-[#4A5D23] text-[#FDF6E3] shadow-sm'
                : 'bg-transparent text-gray-500 hover:bg-[#4A5D23]/10 hover:text-[#4A5D23]'
            }`}
          >
            <Package size={16} /> Productos
          </Link>
          <Link
            href="/admin/pedidos"
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold transition-colors whitespace-nowrap ${
              pathname === '/admin/pedidos'
                ? 'bg-[#4A5D23] text-[#FDF6E3] shadow-sm'
                : 'bg-transparent text-gray-500 hover:bg-[#4A5D23]/10 hover:text-[#4A5D23]'
            }`}
          >
            <ClipboardList size={16} /> Pedidos
          </Link>
          <Link
            href="/admin/reservas"
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold transition-colors whitespace-nowrap ${
              pathname === '/admin/reservas'
                ? 'bg-[#4A5D23] text-[#FDF6E3] shadow-sm'
                : 'bg-transparent text-gray-500 hover:bg-[#4A5D23]/10 hover:text-[#4A5D23]'
            }`}
          >
            <CalendarDays size={16} /> Reservas
          </Link>
          <Link
            href="/admin/descuentos"
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold transition-colors whitespace-nowrap ${
              pathname === '/admin/descuentos'
                ? 'bg-[#4A5D23] text-[#FDF6E3] shadow-sm'
                : 'bg-transparent text-gray-500 hover:bg-[#4A5D23]/10 hover:text-[#4A5D23]'
            }`}
          >
            <Percent size={16} /> Descuentos
          </Link>
          <Link
            href="/admin/qr"
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold transition-colors whitespace-nowrap ${
              pathname === '/admin/qr'
                ? 'bg-[#4A5D23] text-[#FDF6E3] shadow-sm'
                : 'bg-transparent text-gray-500 hover:bg-[#4A5D23]/10 hover:text-[#4A5D23]'
            }`}
          >
            <QrCode size={16} /> QR
          </Link>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}