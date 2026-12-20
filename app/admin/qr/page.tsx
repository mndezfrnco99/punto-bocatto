'use client';

import { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Printer } from 'lucide-react';

export default function AdminQrPage() {
  const [cantidadMesas, setCantidadMesas] = useState(20);
  const [baseUrl, setBaseUrl] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    return 'http://localhost:3000';
  });

  const mesas = Array.from({ length: cantidadMesas }, (_, i) => i + 1);

  return (
    <div>
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4 print:hidden">
        <h2 className="text-3xl font-serif font-bold text-[#4A5D23]">
          Códigos QR por Mesa
        </h2>
        <button
          onClick={() => window.print()}
          className="bg-[#4A5D23] text-white px-5 py-2 rounded-full font-bold hover:bg-[#3a4a1b] transition-colors flex items-center gap-2"
        >
          <Printer size={18} /> Imprimir
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex gap-4 flex-wrap print:hidden">
        <div>
          <label
            htmlFor="cantidad-mesas"
            className="block text-sm font-bold text-gray-700 mb-1"
          >
            Cantidad de mesas
          </label>
          <input
            id="cantidad-mesas"
            name="cantidad-mesas"
            type="number"
            min="1"
            max="100"
            value={cantidadMesas}
            onChange={(e) => setCantidadMesas(Math.max(1, parseInt(e.target.value) || 1))}
            className="p-2 border border-gray-300 rounded-lg w-32 text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
          />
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