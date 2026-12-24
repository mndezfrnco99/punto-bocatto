import Link from 'next/link';
import { ArrowLeft, QrCode, Smartphone, Utensils } from 'lucide-react';

export default function QrPage() {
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
            <h1 className="text-2xl font-serif font-bold">Pedí desde tu mesa</h1>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8">
          {/* Hero con recuadro semitransparente */}
          <section className="text-center mb-10 bg-white/70 backdrop-blur-sm rounded-2xl p-6">
            <p className="text-sm font-bold tracking-widest text-[#c2185b] uppercase mb-2">
              Rápido y fácil
            </p>
            <h2 className="text-4xl font-serif font-bold text-[#4A5D23] mb-4">
              Escaneá, pedí y disfrutá
            </h2>
            <div className="w-16 h-1 bg-[#c2185b] mx-auto mb-6"></div>
            <p className="text-gray-800 leading-relaxed max-w-xl mx-auto">
              Si estás sentado en una mesa de Punto Bocatto, escaneá el código QR que está
              en tu mesa y hacé tu pedido directo desde el celular. Sin esperas, sin apps.
            </p>
          </section>

          {/* Pasos */}
          <section className="grid gap-4 md:grid-cols-3 mb-10">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <div className="bg-[#FDF6E3] w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-[#4A5D23]">
                <Smartphone size={26} />
              </div>
              <h3 className="font-bold mb-2">1. Escaneá el QR</h3>
              <p className="text-sm text-gray-600">
                Usá la cámara de tu celular para escanear el código que está en tu mesa.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <div className="bg-[#FDF6E3] w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-[#4A5D23]">
                <Utensils size={26} />
              </div>
              <h3 className="font-bold mb-2">2. Elegí tu pedido</h3>
              <p className="text-sm text-gray-600">
                Navegá el menú, agregá lo que quieras y finalizá el pedido.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <div className="bg-[#FDF6E3] w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-[#4A5D23]">
                <QrCode size={26} />
              </div>
              <h3 className="font-bold mb-2">3. Disfrutá</h3>
              <p className="text-sm text-gray-600">
                Te llevamos el pedido directo a tu mesa. Vos solo disfrutá.
              </p>
            </div>
          </section>

          {/* Aclaración */}
          <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-10">
            <h3 className="text-xl font-serif font-bold text-[#4A5D23] mb-3 text-center">
              ¿No tenés el QR a mano?
            </h3>
            <p className="text-sm text-gray-700 text-center mb-4">
              No pasa nada. Podés hacer tu pedido igual desde el menú y elegir "Consumo en Mesa"
              al finalizar. Solo tenés que indicar tu número de mesa.
            </p>
            <div className="text-center">
              <Link
                href="/menu"
                className="inline-block bg-[#4A5D23] text-white px-6 py-2 rounded-full font-bold text-sm hover:bg-[#3a4a1b] transition-colors"
              >
                Ir al Menú
              </Link>
            </div>
          </section>

          {/* CTA */}
          <section className="bg-[#c2185b] text-white p-8 rounded-2xl text-center">
            <QrCode size={40} className="mx-auto mb-4" />
            <h3 className="text-2xl font-serif font-bold mb-2">¿Ya escaneaste?</h3>
            <p className="text-sm text-white/90 mb-6">
              Si ya escaneaste el QR de tu mesa, deberías estar viendo el menú con tu número de mesa.
            </p>
            <Link
              href="/menu"
              className="inline-block bg-white text-[#c2185b] px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition-colors"
            >
              Ver el Menú
            </Link>
          </section>
        </main>

      </div>
    </div>
  );
}