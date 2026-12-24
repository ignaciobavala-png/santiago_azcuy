"use client";

import { useState } from "react";
import { ruta, type Diccionario, type Lang } from "@/lib/i18n";

export function PuertaLibro({ lang, d }: { lang: Lang; d: Diccionario["libro"] }) {
  const [email, setEmail] = useState("");
  const [estado, setEstado] = useState<"listo" | "enviando" | "error">("listo");
  const [mensaje, setMensaje] = useState("");

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEstado("enviando");
    const r = await fetch("/api/libro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, lang }),
    });
    if (r.ok) {
      // Navegacion dura, a proposito. Antes iba un router.push seguido de un
      // router.refresh en el mismo tick: el refresh vuelve a renderizar la ruta
      // actual y puede pisar el push pendiente. Resultado observado: el mail se
      // guardaba, la cookie se emitia, y el visitante se quedaba en la misma
      // pagina sin ningun aviso de que algo hubiera pasado.
      //
      // Una carga completa aplica la cookie sin depender del cache del router
      // del cliente. Es una sola vez por visitante; no vale la pena ahorrarse
      // una navegacion a cambio de que a veces no pase nada.
      window.location.assign(ruta(lang, "/libro/leer"));
      // Sin volver a "listo": el boton queda deshabilitado hasta que carga la
      // pagina nueva, en vez de parecer que no hizo nada.
      return;
    } else {
      const { error } = await r.json().catch(() => ({ error: "No se pudo enviar." }));
      setMensaje(error);
      setEstado("error");
    }
  }

  return (
    <form onSubmit={enviar}>
      <label htmlFor="email" className="block">
        <span className="block text-2xl tracking-tight">{d.puertaLabel}</span>
        <span className="mt-1.5 block leading-relaxed">{d.puertaTexto}</span>
      </label>
      <div className="mt-4 flex border border-current">
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setEstado("listo"); }}
          placeholder={d.puertaEjemplo}
          className="w-full min-w-0 bg-white/45 px-4 py-3 text-base outline-none placeholder:text-current/65 focus:bg-white/80"
        />
        <button
          type="submit"
          disabled={estado === "enviando"}
          className="shrink-0 bg-[#2a2119] px-6 font-medium text-luz transition-opacity hover:opacity-85 disabled:opacity-50"
        >
          {estado === "enviando" ? "…" : d.puertaBoton}
        </button>
      </div>
      {estado === "error" && <p role="alert" className="mt-2 text-sm font-medium">{mensaje}</p>}
      <p className="mt-3 text-sm leading-relaxed opacity-80">{d.puertaNota}</p>
    </form>
  );
}
