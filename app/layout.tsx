import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import WhatsappFloatButton from "./components/WhatsappFloatButton";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://puntobocatto.com.ar"),
  title: {
    default: "Punto Bocatto | Café",
    template: "%s | Punto Bocatto",
  },
  description:
    "Café de especialidad, pastelería artesanal y tragos de autor en San Martín y Urquiza. Hacé tu pedido online, pedí desde tu mesa con QR o reservá tu lugar.",
  keywords: [
    "Punto Bocatto",
    "café",
    "cafetería",
    "resto-bar",
    "pastelería",
    "tragos",
    "delivery",
    "take away",
    "reservas",
    "San Martín y Urquiza",
  ],
  openGraph: {
    title: "Punto Bocatto | Café",
    description:
      "Café de especialidad, pastelería y tragos de autor en San Martín y Urquiza. Pedí online, desde tu mesa con QR o reservá tu lugar.",
    url: "https://puntobocatto.com.ar",
    siteName: "Punto Bocatto",
    locale: "es_AR",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Punto Bocatto — Café & Resto-Bar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Punto Bocatto | Café",
    description:
      "Café de especialidad, pastelería y tragos de autor en San Martín y Urquiza.",
    images: ["/og-image.jpg"],
  },
  icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <WhatsappFloatButton />
      </body>
    </html>
  );
}
