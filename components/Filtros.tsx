import Link from "next/link";
import { ruta, type Diccionario, type Lang } from "@/lib/i18n";
import type { Categoria } from "@/lib/tipos";

/**
 * Ya adentro de una seccion: volver al indice de Galeria y, solo en Encargos,
 * acotar por categoria. Las categorias no enlazan a encargos porque son obra
 * personal; a los encargos se entra por su propia card.
 */
export function Filtros({
  lang,
  d,
  tipos = [],
  tipo,
  claro = false,
}: {
  lang: Lang;
  d: Diccionario["obras"];
  tipos?: Categoria[];
  tipo?: Categoria;
  /** Sobre la pared de la sala, los grises del sitio no se leen. */
  claro?: boolean;
}) {
  const chip = (activo: boolean) =>
    `etiqueta rounded-full border px-3.5 py-1.5 transition-colors ${
      activo ? "border-tinta bg-tinta text-papel" : "border-linea text-tinta-media hover:border-tinta-suave hover:text-tinta"
    }`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={ruta(lang, "/galeria")}
        className={`etiqueta transition-colors ${claro ? "text-luz hover:opacity-70" : "text-tinta-media hover:text-tinta"}`}
      >
        ‹ {d.titulo}
      </Link>

      {tipos.length > 1 && (
        <>
          <span className="mx-1 h-4 w-px bg-linea" aria-hidden />
          <Link href={ruta(lang, "/galeria?categoria=encargos")} aria-current={tipo ? undefined : "page"} className={chip(!tipo)}>
            {d.todo}
          </Link>
          {tipos.map((t) => (
            <Link key={t} href={ruta(lang, `/galeria?categoria=${t}&encargo=1`)} aria-current={t === tipo ? "page" : undefined} className={chip(t === tipo)}>
              {d.categorias[t]}
            </Link>
          ))}
        </>
      )}
    </div>
  );
}
