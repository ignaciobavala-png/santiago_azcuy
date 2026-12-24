"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { otro, ruta, sinPrefijo, type Lang } from "@/lib/i18n";

/**
 * Conserva la pagina al cambiar de idioma: quien esta en /galeria/pleyades pasa
 * a /en/galeria/pleyades, no a la home. Los slugs no se traducen.
 */
export function BotonIdioma({ lang, etiqueta }: { lang: Lang; etiqueta: string }) {
  const pathname = usePathname() ?? "/";
  const destino = ruta(otro(lang), sinPrefijo(pathname));

  return (
    <Link
      href={destino}
      hrefLang={otro(lang)}
      aria-label={etiqueta}
      className="etiqueta flex items-center gap-2 text-tinta transition-opacity hover:opacity-55"
    >
      <Bandera lang={otro(lang)} />
      {otro(lang).toUpperCase()}
    </Link>
  );
}

/** En SVG y no en emoji: Windows no dibuja los emojis de banderas. */
function Bandera({ lang }: { lang: Lang }) {
  const clase = "h-3 w-[1.125rem] shrink-0 rounded-[2px]";
  if (lang === "es") {
    return (
      <svg viewBox="0 0 60 40" className={clase} aria-hidden>
        <path fill="#aa151b" d="M0 0h60v40H0z" />
        <path fill="#f1bf00" d="M0 10h60v20H0z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" className={clase} aria-hidden>
      <clipPath id="bandera-uk">
        <path d="M30 15h30v15zv15H0zH0V0zV0h30z" />
      </clipPath>
      <path fill="#012169" d="M0 0h60v30H0z" />
      <path stroke="#fff" strokeWidth="6" d="m0 0 60 30m0-30L0 30" />
      <path stroke="#c8102e" strokeWidth="4" clipPath="url(#bandera-uk)" d="m0 0 60 30m0-30L0 30" />
      <path stroke="#fff" strokeWidth="10" d="M30 0v30M0 15h60" />
      <path stroke="#c8102e" strokeWidth="6" d="M30 0v30M0 15h60" />
    </svg>
  );
}
