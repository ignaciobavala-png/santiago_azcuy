"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFlechas } from "@/lib/flechas";

type Vecina = { href: string; titulo: string };

/**
 * Volver a la galeria y pasar de obra en obra, con los botones o las flechas del
 * teclado. Pasar reemplaza la entrada del historial: asi el "atras" del
 * navegador vuelve a la galeria de una, sin desandar obra por obra.
 */
export function PasoObras({ volver, anterior, siguiente, cuenta, textos }: {
  volver: Vecina;
  anterior: Vecina | null;
  siguiente: Vecina | null;
  cuenta: string;
  textos: { anterior: string; siguiente: string };
}) {
  const router = useRouter();
  useFlechas((dir) => {
    const destino = dir === 1 ? siguiente : anterior;
    if (destino) router.replace(destino.href);
  });
  const boton = "grid h-11 w-11 place-items-center border border-luz/35 transition-colors hover:bg-luz hover:text-noche";

  return (
    <nav className="relative z-10 mx-auto flex max-w-[1600px] items-center justify-between gap-6 px-5 pt-6 md:px-10">
      <Link href={volver.href} className="etiqueta -my-3 py-3 underline-offset-8 hover:underline">← {volver.titulo}</Link>
      {anterior && siguiente && (
        <div className="flex items-center gap-2">
          <span className="mr-3 text-[0.8125rem] text-luz/75 tabular-nums">{cuenta}</span>
          <Link replace href={anterior.href} aria-label={`${textos.anterior}: ${anterior.titulo}`} title={anterior.titulo} className={boton}>←</Link>
          <Link replace href={siguiente.href} aria-label={`${textos.siguiente}: ${siguiente.titulo}`} title={siguiente.titulo} className={boton}>→</Link>
        </div>
      )}
    </nav>
  );
}
