import type { Metadata } from "next";
import { EnConstruccion } from "@/components/EnConstruccion";
import Link from "next/link";
import { ruta, type Lang } from "@/lib/i18n";
import { dic } from "@/lib/textos";
import { whatsappLink } from "@/lib/whatsapp";
import { numeroWhatsApp } from "@/lib/whatsapp-sitio";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  return { title: (await dic((await params).lang)).contacto.titulo };
}

export default async function Pagina({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const d = await dic(lang);
  const whatsapp = whatsappLink(await numeroWhatsApp(), d.contacto.mensaje);
  if (whatsapp) {
    return (
      <main className="mx-auto max-w-[1600px] px-5 pt-14 pb-32 md:px-10 md:pt-20">
        <h1 className="display">{d.contacto.titulo}</h1>
        <p className="mt-10 max-w-md text-tinta-media">{d.contacto.intro}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="etiqueta inline-block border border-tinta bg-tinta px-6 py-3 text-papel transition-opacity hover:opacity-80">{d.contacto.escribir}</a>
          <Link href={ruta(lang, "/encargos")} className="etiqueta underline-offset-8 hover:underline">{d.contacto.encargo}</Link>
        </div>
      </main>
    );
  }
  return <EnConstruccion titulo={d.contacto.titulo} nota={d.contacto.nota} mientras={d.err.mientras} lang={lang} />;
}
