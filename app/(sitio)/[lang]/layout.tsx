import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Inter } from "next/font/google";
import { Cabecera } from "@/components/Cabecera";
import { JsonLd } from "@/components/JsonLd";
import { Metricas } from "@/components/Metricas";
import { ProveedorCarrito } from "@/components/market/Carrito";
import { IDIOMAS, esIdioma, type Lang } from "@/lib/i18n";
import { SITIO, jsonArtista } from "@/lib/seo";
import { dic } from "@/lib/textos";
import "../../globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--fuente-sans",
  display: "swap",
});

export function generateStaticParams() {
  return IDIOMAS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const l: Lang = esIdioma(lang) ? lang : "es";
  const d = await dic(l);

  return {
    metadataBase: new URL(SITIO),
    title: { default: "Santiago Azcuy", template: "%s — Santiago Azcuy" },
    description: d.meta.descripcion,
    // Sin canonical aca: se heredaria y todas las paginas dirian ser la portada.
    // Cada una declara la suya con lib/seo.ts.
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!esIdioma(lang)) notFound();
  const d = await dic(lang);

  return (
    <html lang={lang} className={inter.variable}>
      <body className="min-h-screen antialiased">
        <JsonLd datos={jsonArtista(lang)} />
        <Metricas />
        <ProveedorCarrito>
        <Cabecera lang={lang} nav={d.nav} />
        {children}
        </ProveedorCarrito>
      </body>
    </html>
  );
}
