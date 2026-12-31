'use client';

import Link from 'next/link';
import { ArrowLeft, Truck, Clock, MapPin, CreditCard, Smartphone } from 'lucide-react';

export default function DeliveryPage() {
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
            <h1 className="text-2xl font-serif font-bold">Delivery</h1>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8">
          {/* Hero */}
          <section className="text-center mb-10 bg-white/70 backdrop-blur-sm rounded-2xl p-6">
            <p className="text-sm font-bold tracking-widest text-[#c2185b] uppercase mb-2">
              Te lo llevamos
            </p>
            <h2 className="text-4xl font-serif font-bold text-[#4A5D23] mb-4">
              Delivery a domicilio
            </h2>
            <div className="w-16 h-1 bg-[#c2185b] mx-auto mb-6"></div>
            <p className="text-gray-800 leading-relaxed max-w-xl mx-auto">
              Hacé tu pedido online y te lo enviamos directo a tu puerta. Rápido, simple
              y con pago online seguro por Mercado Pago.
            </p>
          </section>

          {/* Pasos */}
          <section className="grid gap-4 md:grid-cols-3 mb-10">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <div className="bg-[#FDF6E3] w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-[#4A5D23] text-2xl font-serif font-bold">
                1
              </div>
              <h3 className="font-bold mb-2">Elegí tus productos</h3>
              <p className="text-sm text-gray-600">
                Navegá el menú y agregá lo que quieras al carrito. Los productos con
                chip &quot;No disponible para Delivery&quot; no se pueden enviar.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <div className="bg-[#FDF6E3] w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-[#4A5D23] text-2xl font-serif font-bold">
                2
              </div>
              <h3 className="font-bold mb-2">Completá tus datos</h3>
              <p className="text-sm text-gray-600">
                Tocá &quot;Finalizar Pedido&quot;, elegí Delivery, cargá tu dirección, entre
                calles, barrio y teléfono, y pagá con Mercado Pago.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <div className="bg-[#FDF6E3] w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-[#4A5D23] text-2xl font-serif font-bold">
                3
              </div>
              <h3 className="font-bold mb-2">Recibilo en tu puerta</h3>
              <p className="text-sm text-gray-600">
                Preparamos tu pedido y lo enviamos a la dirección que nos indicaste.
              </p>
            </div>
          </section>

          {/* Info */}
          <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-10">
            <h3 className="text-xl font-serif font-bold text-[#4A5D23] mb-4 text-center">
              Información útil
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 text-sm text-gray-700">
              <div className="flex items-start gap-3">
                <Truck size={20} className="text-[#4A5D23] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Costo de envío</p>
                  <p>Se calcula y suma automáticamente al total del pedido antes de confirmar.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CreditCard size={20} className="text-[#4A5D23] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Medio de pago</p>
                  <p>Solo Mercado Pago (tarjeta, débito o dinero en cuenta).</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock size={20} className="text-[#4A5D23] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Horario</p>
                  <p>Todos los días • 7:30–14h • 17:30–23:30h.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin size={20} className="text-[#4A5D23] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Envíos</p>
                  <p>Consultá disponibilidad por WhatsApp si tenés dudas con tu zona.</p>
                </div>
              </div>
            </div>
            <div className="text-center mt-6">
              <a
                href={`https://wa.me/5493437414309?text=${encodeURIComponent('Hola Punto Bocatto, quería consultar por un envío a domicilio.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] text-white px-6 py-2 rounded-full font-bold text-sm hover:bg-[#1ebe5a] transition-colors"
              >
                <Smartphone size={16} /> Consultar por WhatsApp
              </a>
            </div>
          </section>

          {/* CTA */}
          <section className="bg-[#4A5D23] text-[#FDF6E3] p-8 rounded-2xl text-center mb-6">
            <Truck size={40} className="mx-auto mb-4" />
            <h3 className="text-2xl font-serif font-bold mb-2">¿Listo para pedir?</h3>
            <p className="text-sm text-[#FDF6E3]/80 mb-6">
              Armá tu pedido ahora y lo llevamos a tu casa.
            </p>
            <Link
              href="/menu"
              className="inline-block bg-[#c2185b] text-white px-8 py-3 rounded-full font-bold hover:bg-[#a0144a] transition-colors"
            >
              Ir al Menú
            </Link>
          </section>

          <p className="text-center text-sm text-gray-600">
            ¿Preferís retirar por el local?{' '}
            <Link href="/takeaway" className="text-[#4A5D23] font-bold underline">
              Hacé tu pedido Take Away
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}