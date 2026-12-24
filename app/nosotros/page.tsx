import Link from 'next/link';
import { ArrowLeft, MapPin, Clock } from 'lucide-react';

const InstagramIcon = ({ size = 24, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

export default function NosotrosPage() {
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
            <h1 className="text-2xl font-serif font-bold">Nosotros</h1>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-8">
          {/* Hero */}
          <section className="mb-10 text-center bg-white/70 backdrop-blur-sm rounded-2xl p-6">
            <p className="text-sm font-bold tracking-widest text-[#c2185b] uppercase mb-2">
              Punto Bocatto
            </p>
            <h2 className="text-4xl font-serif font-bold text-[#4A5D23] mb-4">
              Nuestra historia
            </h2>
            <div className="w-16 h-1 bg-[#c2185b] mx-auto mb-6"></div>
            <p className="text-gray-800 leading-relaxed">
              Nacimos con una idea simple: que cada pausa del día sea una experiencia memorable.
              Combinamos café de especialidad, pastelería artesanal y tragos de autor en un
              espacio pensado para conectar, trabajar o simplemente disfrutar sin apuros.
            </p>
          </section>

          {/* Info: ubicación, horarios, instagram */}
          <section className="grid gap-4 md:grid-cols-3 mb-10">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 text-center">
              <div className="bg-[#FDF6E3] w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-[#4A5D23]">
                <MapPin size={22} />
              </div>
              <h3 className="font-bold mb-1">Ubicación</h3>
              <p className="text-sm text-gray-500">San Martín y Urquiza</p>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 text-center">
              <div className="bg-[#FDF6E3] w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-[#4A5D23]">
                <Clock size={22} />
              </div>
              <h3 className="font-bold mb-1">Horarios</h3>
              <p className="text-sm text-gray-500">Todos los días</p>
              <p className="text-sm text-gray-500">7:30–14h • 17:30–23:30h</p>
            </div>

            <a
              href="https://www.instagram.com/punto.bocatto"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 text-center hover:border-[#c2185b] transition-colors"
            >
              <div className="bg-[#FDF6E3] w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-[#c2185b]">
                <InstagramIcon size={22} />
              </div>
              <h3 className="font-bold mb-1">Instagram</h3>
              <p className="text-sm text-gray-500">@punto.bocatto</p>
            </a>
          </section>

          {/* Mapa embebido (ahora encuadrado) */}
          <section className="mb-10 bg-white/70 backdrop-blur-sm rounded-2xl p-6">
            <h3 className="text-2xl font-serif font-bold text-[#4A5D23] mb-4 text-center">
              Cómo llegar
            </h3>
            <div className="rounded-xl overflow-hidden shadow-sm border border-gray-100">
              <iframe
                src="https://www.google.com/maps?q=San+Martin+y+Urquiza&output=embed"
                width="100%"
                height="350"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Ubicación Punto Bocatto"
              ></iframe>
            </div>
          </section>

          {/* CTA */}
          <section className="bg-[#4A5D23] text-[#FDF6E3] p-8 rounded-2xl text-center">
            <h3 className="text-2xl font-serif font-bold mb-2">¿Te esperamos?</h3>
            <p className="text-sm text-[#FDF6E3]/80 mb-6">
              Hacé tu pedido online y pasá a retirarlo, o pedí desde tu mesa escaneando el QR.
            </p>
            <Link
              href="/menu"
              className="inline-block bg-[#c2185b] text-white px-8 py-3 rounded-full font-bold hover:bg-[#a0144a] transition-colors"
            >
              Ver el Menú
            </Link>
          </section>
        </main>

      </div>
    </div>
  );
}