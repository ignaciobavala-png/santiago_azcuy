import Link from "next/link";
import { conteos } from "@/lib/consultas";
import { proyectos } from "@/lib/proyectos";
import { fmt, ruta, type Diccionario, type Lang } from "@/lib/i18n";

/**
 * "Sobre" mientras no hay biografia cargada: una frase y un indice
 * de lo que hace, armado solo con datos que ya estan en el sitio. En cuanto se
 * carga la biografia o una foto desde el panel, la pagina deja de usarlo.
 */
export async function SobreIndice({ lang, d }: { lang: Lang; d: Diccionario }) {
  const [c, arq] = await Promise.all([conteos(), proyectos()]);
  const filas = [
    { href: "/galeria", nombre: d.nav.obras, dato: fmt(c.total === 1 ? d.obras.cuentaUna : d.obras.cuentaVarias, { n: c.total }) },
    { href: "/musica", nombre: d.nav.musica, dato: `${d.musica.albumes} · ${d.musica.clips}` },
    { href: "/libro", nombre: d.libro.subtitulo, dato: d.libro.etiqueta },
    { href: "/arquitectura", nombre: d.nav.arquitectura, dato: arq.map((p) => p.titulo).join(" · ") },
    { href: "/encargos", nombre: d.nav.encargos, dato: d.encargos.recibe },
  ];

  return (
    <main className="mx-auto max-w-[1600px] px-5 pt-14 pb-32 md:px-10 md:pt-20">
      <h1 className="etiqueta text-tinta-media">{d.sobre.titulo} · Santiago Azcuy</h1>
      <p className="titular mt-6 max-w-[22ch] text-balance md:max-w-[26ch]">{d.sobre.frase}</p>

      <ul className="mt-16 border-b border-linea md:mt-24">
        {filas.map((f) => (
          <li key={f.href} className="border-t border-linea">
            <Link href={ruta(lang, f.href)} className="group grid gap-2 py-6 md:grid-cols-12 md:items-baseline md:gap-8">
              <span className="text-2xl tracking-tight transition-transform duration-300 group-hover:translate-x-2 md:col-span-5">{f.nombre}</span>
              <span className="text-[0.9375rem] leading-relaxed text-tinta-media md:col-span-7">{f.dato}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Link href={ruta(lang, "/contacto")} className="etiqueta mt-12 inline-block border border-tinta bg-tinta px-6 py-3 text-papel transition-opacity hover:opacity-80">
        {d.nav.contacto}
      </Link>
    </main>
  );
}
