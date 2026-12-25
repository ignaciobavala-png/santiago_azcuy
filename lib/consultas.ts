import { supabase } from "./supabase";
import type { Categoria, Obra } from "./tipos";
import type { Lang } from "./i18n";

const CAMPOS =
  "id,slug,titulo,anio,tecnica,ancho_cm,alto_cm,categoria,serie_id,es_encargo,ofrecer_encargo,destacada,en_carrusel,estado,para_venta,precio,moneda,pago_nacional,pago_internacional,descripcion,imagen,imagen_w,imagen_h,blur";

/** Santiago no quiere sus encargos mezclados con la obra personal: van aparte. */
const ENCARGO = "es_encargo.eq.true,ofrecer_encargo.eq.true";
export const esDeEncargo = (o: Pick<Obra, "es_encargo" | "ofrecer_encargo">) => o.es_encargo || o.ofrecer_encargo;

export async function obras(filtros: {
  categoria?: Categoria;
  /** true: solo hechas (u ofrecidas) por encargo; false: solo obra personal. */
  encargo?: boolean;
  enCarrusel?: boolean;
  limite?: number;
} = {}): Promise<Obra[]> {
  // Cronologia cuando el dato existe: primero las obras con año, de la mas
  // nueva a la mas vieja; las que no tienen año quedan al final, en el orden
  // manual que ya traian. `orden` sigue siendo el desempate (y el unico
  // criterio para las obras sin fecha), asi que el panel no pierde el control
  // de esas filas.
  let q = supabase
    .from("obras")
    .select(CAMPOS)
    .order("anio", { ascending: false, nullsFirst: false })
    .order("orden");
  if (filtros.categoria) q = q.eq("categoria", filtros.categoria);
  if (filtros.encargo === true) q = q.or(ENCARGO);
  if (filtros.encargo === false) q = q.eq("es_encargo", false).eq("ofrecer_encargo", false);
  if (filtros.enCarrusel) q = q.eq("en_carrusel", true);
  if (filtros.limite) q = q.limit(filtros.limite);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Obra[];
}

/** El recorrido de la ficha: las obras de su mismo grupo, en el orden de la galeria. */
export async function recorrido(o: Obra): Promise<Pick<Obra, "id" | "slug" | "titulo">[]> {
  let q = supabase
    .from("obras")
    .select("id,slug,titulo")
    .order("anio", { ascending: false, nullsFirst: false })
    .order("orden")
    .order("id");
  q = esDeEncargo(o)
    ? q.or(ENCARGO)
    : q.eq("categoria", o.categoria).eq("es_encargo", false).eq("ofrecer_encargo", false);
  const { data } = await q;
  return (data ?? []) as Pick<Obra, "id" | "slug" | "titulo">[];
}

export async function obra(slug: string): Promise<Obra | null> {
  const { data } = await supabase.from("obras").select(CAMPOS).eq("slug", slug).maybeSingle();
  return (data as Obra) ?? null;
}

export async function conteos() {
  // Lo hecho por encargo cuenta solo en Encargos, igual que en la galeria.
  const { data } = await supabase.from("obras").select("categoria,es_encargo,ofrecer_encargo");
  const c = { total: 0, figurativo: 0, abstracto: 0, dibujo: 0, encargos: 0 } as Record<string, number>;
  for (const r of data ?? []) {
    const fila = r as { categoria: string; es_encargo: boolean; ofrecer_encargo: boolean };
    c.total++;
    if (esDeEncargo(fila)) c.encargos++;
    else c[fila.categoria]++;
  }
  return c;
}

/**
 * Los textos largos (bio, statement, sinopsis) viven en la tabla `textos`, con
 * la version en ingles bajo la misma clave mas ".en". Asi el idioma no obliga a
 * una columna nueva ni a duplicar filas: si la traduccion todavia no se cargo,
 * cae en el castellano en vez de dejar el bloque vacio.
 */
export async function texto(clave: string, lang: Lang = "es"): Promise<string> {
  const claves = lang === "es" ? [clave] : [`${clave}.en`, clave];
  const { data } = await supabase
    .from("textos")
    .select("clave,contenido")
    .in("clave", claves);
  const filas = (data ?? []) as { clave: string; contenido: string }[];
  for (const c of claves) {
    const hit = filas.find((f) => f.clave === c);
    if (hit?.contenido) return hit.contenido;
  }
  return "";
}
