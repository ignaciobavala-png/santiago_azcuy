import type { Metadata } from "next";
import Link from "next/link";
import { CarruselObras } from "@/components/CarruselObras";
import { obras, conteos, texto } from "@/lib/consultas";
import { fmt, ruta, type Lang } from "@/lib/i18n";
import { metaPagina } from "@/lib/seo";
import { dic } from "@/lib/textos";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  return metaPagina((await params).lang, "inicio", "/");
}

/**
 * La home es una portada, no un indice. Muestra el nombre y una sola obra
 * pasando en el carrusel central: el resto del trabajo se ve entrando a
 * Galeria, adonde llevan el enlace y el menu. Antes habia grillas de obras y
 * bloques de musica, libro y arquitectura; esos ya viven en el navbar, asi que
 * repetirlos aca solo le quitaba peso a lo plastico.
 */
export default async function Home({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const d = await dic(lang);

  const [lista, elegidas, c, statement] = await Promise.all([
    obras({ encargo: false, limite: 17 }),
    obras({ enCarrusel: true, limite: 6 }),
    conteos(),
    texto("statement", lang),
  ]);

  // Las obras marcadas "en el carrusel" mandan el carrusel; hasta que
  // Santiago elija alguna desde el panel, arranca con las primeras del orden
  // general. Asi la home nunca queda vacia por una decision que todavia no
  // se tomo.
  const carrusel = elegidas.length >= 2 ? elegidas : lista.slice(0, 5);

  return (
    <main>
      <CarruselObras obras={carrusel} lang={lang}>
        {/* El nombre en letras se fue al navbar; aca queda la firma, fija. El
            texto sigue en el h1 para lectores de pantalla y buscadores: la
            firma es una mascara, no dice nada. */}
        <h1>
          <span className="sr-only">Santiago Azcuy</span>
          <span className="firma block w-full max-w-[10rem] text-tinta md:max-w-[14rem] lg:max-w-[24rem]" aria-hidden />
        </h1>
        <p className="mt-4 max-w-sm text-balance text-[1.0625rem] leading-relaxed text-tinta/80 lg:mt-10">
          {statement || d.home.statement}
        </p>
        <Link href={ruta(lang, "/galeria")} className="etiqueta mt-4 inline-block underline-offset-8 hover:underline lg:mt-6">
          {fmt(d.home.verObras, { n: c.total })}
        </Link>
      </CarruselObras>
    </main>
  );
}
