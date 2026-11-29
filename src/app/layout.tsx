import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "CertiChain AI — Credenciales académicas verificables en Solana",
    template: "%s · CertiChain AI",
  },
  description:
    "Plataforma de verificación de credenciales académicas con hash SHA-256, anclaje en Solana y un agente de IA. Verifica cualquier certificado en segundos.",
  keywords: [
    "certificados académicos",
    "verificación de credenciales",
    "Solana",
    "blockchain",
    "SHA-256",
    "inteligencia artificial",
  ],
  authors: [{ name: "CertiChain AI" }],
  openGraph: {
    title: "CertiChain AI — Credenciales académicas verificables",
    description:
      "Verifica la autenticidad de certificados académicos con SHA-256 y Solana. Emisión, verificación pública y agente IA.",
    type: "website",
    locale: "es_ES",
    siteName: "CertiChain AI",
  },
  twitter: {
    card: "summary_large_image",
    title: "CertiChain AI",
    description: "Credenciales académicas verificables en Solana con IA.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f7f5ef",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${instrument.variable}`}>
      <body className="min-h-screen bg-paper text-ink">{children}</body>
    </html>
  );
}
