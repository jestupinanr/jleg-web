import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

const archivo = localFont({
  src: "./archivo.woff2",
  weight: "100 900",
  variable: "--archivo",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

const descripcion = "Drop 001 de JLEG: ropa de gimnasio para hombre y mujer, hecha en Bogotá. Gira la camiseta de compresión en 3D y aparta la tuya.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITIO ?? "http://localhost:3000"),
  title: "JLEG, Drop 001",
  description: descripcion,
  openGraph: { title: "JLEG, Drop 001", description: descripcion, locale: "es_CO", type: "website" },
};
export const viewport: Viewport = { themeColor: "#6b1222" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CO" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
