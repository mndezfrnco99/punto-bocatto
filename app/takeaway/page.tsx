import Link from 'next/link';
import { ArrowLeft, ShoppingBag, Clock, MapPin } from 'lucide-react';

export default function TakeawayPage() {
  return (
    <div className="min-h-screen relative font-sans text-gray-800">
      {/* Fondo con pattern + overlay crema */}
      <div className="absolute inset-0 bg-[#FDF6E3]" />
      <div className="absolute inset-0 bg-[url('/pattern-fondo.png')] bg-repeat pointer-events-none" />
      <div className="absolute inset-0 bg-[#FDF6E3]/85 pointer-events-none" />

      {/* Contenido */}
      <div className="relative z-10">

        {/* Header */}
        <header className="bg-[#4A5D23] text-[#FDF6E3] py-4 px-4 sticky top-0 z-50 shadow-md">
          <div className="max-w-3xl mx-auto flex items-center gap-4">
            <Link href="/" className="hover:text-white transition-colors">
              <ArrowLeft size={24} />
            </Link>
            <h1 className="text-2xl font-serif font-bold">Take Away</h1>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8">
          {/* Hero con recuadro semitransparente */}
          <section className="text-center mb-10 bg-white/70 backdrop-blur-sm rounded-2xl p-6">
            <p className="text-sm font-bold tracking-widest text-[#c2185b] uppercase mb-2">
              Para llevar
            </p>
            <h2 className="text-4xl font-serif font-bold text-[#4A5D23] mb-4">
              Pedí y retirá sin esperar
            </h2>
            <div className="w-16 h-1 bg-[#c2185b] mx-auto mb-6"></div>
            <p className="text-gray-800 leading-relaxed max-w-xl mx-auto">
              Elegí lo que más te gusta, hacé tu pedido online y pasá a buscarlo por el local.
              Simple, rápido y sin filas.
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
                Navegá el menú y agregá lo que quieras al carrito.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <div className="bg-[#FDF6E3] w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-[#4A5D23] text-2xl font-serif font-bold">
                2
              </div>
              <h3 className="font-bold mb-2">Finalizá como Take Away</h3>
              <p className="text-sm text-gray-600">
                En el carrito, tocá "Finalizar Pedido", elegí Take Away y pagá online con Mercado Pago.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <div className="bg-[#FDF6E3] w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-[#4A5D23] text-2xl font-serif font-bold">
                3
              </div>
              <h3 className="font-bold mb-2">Pasá a retirar</h3>
              <p className="text-sm text-gray-600">
                Acercate al local y pedí por el nombre con el que hiciste el pedido.
              </p>
            </div>
          </section>

          {/* Info del local */}
          <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-10">
            <h3 className="text-xl font-serif font-bold text-[#4A5D23] mb-4 text-center">
              Dónde retirar
            </h3>
            <div className="flex flex-col sm:flex-row justify-center gap-6 text-sm text-gray-700">
              <div className="flex items-center gap-2 justify-center">
                <MapPin size={18} className="text-[#4A5D23]" />
                <span>San Martín y Urquiza</span>
              </div>
              <div className="flex items-center gap-2 justify-center">
                <Clock size={18} className="text-[#4A5D23]" />
                <span>Todos los días • 7:30–14h • 17:30–23:30h</span>
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="bg-[#4A5D23] text-[#FDF6E3] p-8 rounded-2xl text-center">
            <ShoppingBag size={40} className="mx-auto mb-4" />
            <h3 className="text-2xl font-serif font-bold mb-2">¿Listo para pedir?</h3>
            <p className="text-sm text-[#FDF6E3]/80 mb-6">
              Empezá a armar tu pedido ahora mismo.
            </p>
            <Link
              href="/menu"
              className="inline-block bg-[#c2185b] text-white px-8 py-3 rounded-full font-bold hover:bg-[#a0144a] transition-colors"
            >
              Ir al Menú
            </Link>
          </section>
        </main>

      </div>
    </div>
  );
}