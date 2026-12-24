import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { capitulos } from "@/lib/libro";
import { novela } from "@/lib/fuentes";
import { ruta, type Lang } from "@/lib/i18n";
import { dic } from "@/lib/textos";

export async function generateMetadata({
  params,
}: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  return { title: (await dic((await params).lang)).nav.libro, robots: { index: false } };
}

/**
 * El texto se renderiza en el server y solo despues de la cookie. La novela
 * nunca sale por la API publica.
 */
export default async function Leer({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const d = await dic(lang);
  if ((await cookies()).get("libro")?.value !== "1") redirect(ruta(lang, "/libro"));

  const caps = await capitulos();

  return (
    <div className={`${novela.variable} bg-papel-alt pb-16`}>
      <nav className="sticky top-[var(--alto-barra)] z-30 border-b border-linea bg-papel-alt/90 backdrop-blur-md">
        <div className="mx-auto w-fit max-w-full overflow-x-auto px-5 py-1">
          <ul className="flex gap-4">
            {caps.map((c) => (
              <li key={c.orden}>
                <a
                  href={`#cap-${c.orden}`}
                  className="etiqueta block px-1 py-2 whitespace-nowrap text-tinta-media hover:text-tinta"
                >
                  {c.numero ?? "·"}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <main lang="es" className="hoja hoja-lectura mx-auto max-w-[46rem]">
        <header className="mb-20 text-center">
          <h1 className="hoja-titulo !mb-0 !text-5xl">{d.libro.titulo}</h1>
          <p className="mt-3 text-xl">{d.libro.subtitulo}</p>
          <p className="etiqueta mt-6">Santiago Azcuy</p>
        </header>

        {caps.map((c) => (
          <section key={c.orden} id={`cap-${c.orden}`} className="mb-24 scroll-mt-32">
            <h2 className="mb-10 text-center">
              {c.numero !== null && (
                <span className="hoja-numero">{c.numero}</span>
              )}
              <span className="mt-2 block text-[1.75rem] tracking-tight">{c.titulo}</span>
            </h2>
            <div
              className="prosa prosa-novela"
              dangerouslySetInnerHTML={{ __html: c.contenido }}
            />
          </section>
        ))}

        <footer className="border-t border-current/25 pt-10 text-center">
          <p>{d.libro.fin}</p>
          <Link
            href={ruta(lang, "/galeria")}
            className="etiqueta mt-6 inline-block underline-offset-8 hover:underline"
          >
            {d.libro.volverObras}
          </Link>
        </footer>
      </main>
    </div>
  );
}
