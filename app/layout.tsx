import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mis Viajes - Tu Agente de Viajes Inteligente",
  description:
    "Encuentra los mejores vuelos, alojamientos y crea itinerarios personalizados con IA. Recibe alertas de precios y promociones.",
  keywords: "vuelos baratos, hoteles, viajes, itinerario, agente de viajes, IA",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>✈️</text></svg>" />
      </head>
      <body className="min-h-screen bg-slate-50">
        {children}
      </body>
    </html>
  );
}
