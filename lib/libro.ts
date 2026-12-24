import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";

/**
 * Cliente con service key: SOLO para el server. El texto de la novela no tiene
 * policy de lectura para anon, asi que esta es la unica via de acceso. Si se
 * expusiera por la API publica, el "dejá tu mail" no filtraria nada: bastaria
 * con pegarle directo al endpoint de Supabase.
 */
const admin = () =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );

export type Capitulo = {
  numero: number | null;
  titulo: string;
  contenido: string;
  palabras: number;
  orden: number;
};

export async function capitulos(): Promise<Capitulo[]> {
  const { data } = await admin()
    .from("libro_capitulos")
    .select("numero,titulo,contenido,palabras,orden")
    .order("orden");
  return (data ?? []) as Capitulo[];
}

/**
 * El email llega ya normalizado a minusculas desde la route, que es lo que
 * hace que el unique sobre la columna alcance.
 */
export async function registrarLead(email: string) {
  const { error } = await admin()
    .from("libro_leads")
    .upsert({ email }, { onConflict: "email" });
  if (error) throw error;
}

/**
 * Una frase para tentar por capitulo, hasta donde no adelanta la trama. Salen de
 * la transcripcion automatica del audiolibro, asi que nunca se muestran tal
 * cual: sirven para encontrar la frase en el texto original y citar ese.
 */
const FRASES = [
  "pero quién sería capaz de arriesgarlo todo por el impulso de saber algo más",
  "últimamente todo aquello le parecía rutinario y aburrido",
  "no tenía idea cuánto tiempo le llevaría aquella aventura",
  "rumbo a las montañas del sur donde encontraría quizás grandes secretos",
  "cuando Ángel despertó tardó algunos segundos en comprender donde se encontraba",
  "Ana propuso apagar los teléfonos",
  "desde el interior de la carpa se oían cantar algunos pájaros del bosque",
  "parecía que hablaba sola o que le hablaba a las flores o al agua",
  "el constante sonido que la gran cascada hacía a lo lejos",
  "todavía no había encontrado aquello que buscaba",
  "iluminados por la luz que emitía la luna menguante",
  "cómo podía ser que hayan soñado exactamente lo mismo",
  "con una expresión de triunfo se posó debajo de un cartel que recibía a los visitantes",
  "una brillante luz azul levitaba delante de él",
];

const normal = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

/** La frase como esta escrita en el libro, con su puntuacion; null si no aparece. */
function citar(original: string, buscada: string): string | null {
  let plano = "";
  const origen: number[] = [];
  for (let i = 0; i < original.length; i++) {
    for (const letra of normal(original[i])) {
      plano += letra;
      origen.push(i);
    }
  }
  const aguja = normal(buscada);
  const desde = plano.indexOf(aguja);
  if (desde < 0) return null;
  let a = origen[desde];
  let b = origen[desde + aguja.length - 1] + 1;
  if (original[a - 1] === "¿") a--;
  if (original[b] === "?") b++;
  const cita = original.slice(a, b).trim();
  return cita.replace(/^(¿?)(.)/, (_, signo: string, letra: string) => signo + letra.toUpperCase());
}

const parrafosDe = (html: string) =>
  html
    .split(/<\/p>/i)
    .map((p) => p.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim())
    .filter(Boolean);

const PALABRAS_ADELANTO = 150;

/**
 * Lo que se ve sin dejar el mail: el prologo, el arranque del capitulo 1 y el
 * indice. El recorte se hace aca, en el server: el resto del texto no viaja.
 * Va en cache porque la pagina lee una cookie y se arma en cada visita.
 */
const armarMuestra = unstable_cache(
  async () => {
    const caps = await capitulos();
    const [prologo, primero] = caps;
    if (!prologo || !primero) throw new Error("la novela no tiene capitulos cargados");

    const adelanto: string[] = [];
    let quedan = PALABRAS_ADELANTO;
    for (const p of parrafosDe(primero.contenido)) {
      if (quedan <= 0) break;
      const palabras = p.split(/\s+/);
      adelanto.push(palabras.slice(0, quedan).join(" "));
      quedan -= palabras.length;
    }

    return {
      prologo: { titulo: prologo.titulo, parrafos: parrafosDe(prologo.contenido) },
      primero: { numero: primero.numero, titulo: primero.titulo, parrafos: adelanto },
      indice: caps.map((c, i) => ({
        numero: c.numero,
        titulo: c.titulo,
        frase: FRASES[i] ? citar(parrafosDe(c.contenido).join(" "), FRASES[i]) : null,
      })),
    };
  },
  ["libro-muestra-2"],
  { revalidate: 3600 },
);

export async function muestra() {
  try {
    return await armarMuestra();
  } catch (e) {
    console.error("[libro] no se pudo armar la muestra:", e);
    return null;
  }
}
