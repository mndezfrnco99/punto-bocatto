'use client';

import { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Printer, Minus, Plus } from 'lucide-react';

const MAX_MESAS = 50;

export default function AdminQrPage() {
  const [cantidadMesas, setCantidadMesas] = useState(1);
  const [inputValue, setInputValue] = useState('1');
  const [baseUrl, setBaseUrl] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    return 'http://localhost:3000';
  });

  const aplicarCantidad = (valor: string) => {
    // Si el input queda vacío, no cambiamos cantidadMesas hasta que pierda foco o se apriete +/-.
    if (valor === '') {
      setInputValue('');
      return;
    }
    const num = parseInt(valor, 10);
    if (isNaN(num)) return;
    const clamped = Math.max(1, Math.min(MAX_MESAS, num));
    setCantidadMesas(clamped);
    setInputValue(String(clamped));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Permitir solo dígitos
    const soloDigitos = e.target.value.replace(/\D/g, '');
    setInputValue(soloDigitos);
    if (soloDigitos !== '') {
      const num = parseInt(soloDigitos, 10);
      if (!isNaN(num)) {
        setCantidadMesas(Math.max(1, Math.min(MAX_MESAS, num)));
      }
    }
  };

  const handleBlur = () => {
    if (inputValue === '') {
      setInputValue('1');
      setCantidadMesas(1);
    } else {
      const num = parseInt(inputValue, 10);
      if (isNaN(num) || num < 1) {
        setInputValue('1');
        setCantidadMesas(1);
      } else if (num > MAX_MESAS) {
        setInputValue(String(MAX_MESAS));
        setCantidadMesas(MAX_MESAS);
      }
    }
  };

  const sumar = () => {
    const nueva = Math.min(MAX_MESAS, cantidadMesas + 1);
    setCantidadMesas(nueva);
    setInputValue(String(nueva));
  };

  const restar = () => {
    const nueva = Math.max(1, cantidadMesas - 1);
    setCantidadMesas(nueva);
    setInputValue(String(nueva));
  };

  const mesas = Array.from({ length: cantidadMesas }, (_, i) => i + 1);

  return (
    <div>
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4 print:hidden">
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#4A5D23]">
          Códigos QR por Mesa
        </h2>
        <button
          onClick={() => window.print()}
          className="bg-[#4A5D23] text-white px-5 py-2 rounded-full font-bold hover:bg-[#3a4a1b] transition-colors flex items-center gap-2"
        >
          <Printer size={18} /> Imprimir
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4 print:hidden">
        <div>
          <label
            htmlFor="cantidad-mesas"
            className="block text-sm font-bold text-gray-700 mb-1"
          >
            Cantidad de mesas (máx. {MAX_MESAS})
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={restar}
              className="p-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 active:bg-gray-200"
              aria-label="Restar mesa"
            >
              <Minus size={18} />
            </button>
            <input
              id="cantidad-mesas"
              name="cantidad-mesas"
              type="text"
              inputMode="numeric"
              value={inputValue}
              onChange={handleInputChange}
              onBlur={handleBlur}
              className="p-2 border border-gray-300 rounded-lg w-20 text-center text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
            />
            <button
              type="button"
              onClick={sumar}
              className="p-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 active:bg-gray-200"
              aria-label="Sumar mesa"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>
        <div className="flex-grow min-w-[250px]">
          <label
            htmlFor="url-base"
            className="block text-sm font-bold text-gray-700 mb-1"
          >
            URL base de la web
          </label>
          <input
            id="url-base"
            name="url-base"
            type="text"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
            placeholder="https://tu-dominio.com"
          />
        </div>
      </div>

      {/* Grid de QR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 print:grid-cols-3 print:gap-6">
        {mesas.map((mesa) => {
          const url = `${baseUrl.replace(/\/$/, '')}/menu?mesa=${mesa}`;
          return (
            <div
              key={mesa}
              className="bg-white p-6 rounded-2xl shadow-sm border-2 border-[#4A5D23] flex flex-col items-center text-center break-inside-avoid"
            >
              <p className="text-xs font-bold tracking-widest text-[#4A5D23] uppercase mb-1">
                Punto Bocatto
              </p>
              <h3 className="text-3xl font-serif font-bold text-[#4A5D23] mb-1">
                Mesa {mesa}
              </h3>
              <p className="text-xs text-gray-600 mb-3">
                Escaneá para ver el menú y pedir
              </p>
              <div className="bg-white p-2">
                <QRCodeCanvas
                  value={url}
                  size={160}
                  level="M"
                  includeMargin={false}
                />
              </div>
              <p className="text-[10px] text-gray-600 mt-3 break-all">
                {url}
              </p>
            </div>
          );
        })}
      </div>

      {/* Estilos para impresión */}
      <style jsx global>{`
        @media print {
          @page {
            margin: 1cm;
          }
          body {
            background: white !important;
          }
        }
      `}</style>
    </div>
  );
}