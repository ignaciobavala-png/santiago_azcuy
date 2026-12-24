"use client";

import { useEffect, useRef, useState } from "react";
import {
  procesarAdjunto,
  subirAdjuntoFirmado,
  type AdjuntoListo,
} from "@/lib/imagen-navegador";
import { MAX_ADJUNTOS, TIPOS_ENCARGO, DESTINOS_ENCARGO } from "@/lib/tipos";
import { fmt, type Diccionario, type Lang } from "@/lib/i18n";

const entrada =
  "w-full border border-tinta/30 bg-papel/45 px-4 py-3 text-base text-tinta outline-none transition-colors placeholder:text-tinta/55 focus:border-tinta";
const label = "etiqueta mb-2 block text-tinta/80";
const PASOS = 3;

type Estado = "editando" | "enviando" | "ok";

/**
 * Encargo en tres pasos: que, como y quien. Se pide lo minimo para que Santiago
 * pueda responder; medidas, plazos y precio se hablan despues, por WhatsApp.
 *
 * Los adjuntos se comprimen en el navegador y suben directo a Supabase con una
 * URL firmada que pide al server, asi que el archivo nunca pasa por Vercel ni
 * gasta su limite de 4,5 MB por request. Recien despues de que las imagenes
 * estan arriba se crea la solicitud, y si esa escritura falla el server borra
 * los archivos que ya se habian subido.
 */
export function FormularioEncargo({ lang, d, directo }: { lang: Lang; d: Diccionario["encargos"]; directo: string | null }) {
  const [nombre, setNombre] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [tipoProyecto, setTipoProyecto] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [destino, setDestino] = useState("");
  const [archivos, setArchivos] = useState<File[]>([]);
  const [website, setWebsite] = useState("");

  const [etapa, setEtapa] = useState(1);
  const titulo = useRef<HTMLHeadingElement>(null);
  const [estado, setEstado] = useState<Estado>("editando");
  const [avisoEmail, setAvisoEmail] = useState(false);
  const [enlaceWhatsapp, setEnlaceWhatsapp] = useState<string | null>(null);
  const [paso, setPaso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Al cambiar de paso el foco va a la pregunta nueva, para teclado y lectores.
  const previa = useRef(1);
  useEffect(() => {
    if (previa.current !== etapa) titulo.current?.focus();
    previa.current = etapa;
  }, [etapa]);

  function ir(n: number) {
    setError(null);
    setEtapa(n);
  }

  function sumarArchivos(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    const nuevos: File[] = [];
    for (const f of Array.from(files)) {
      if (!f.type.startsWith("image/")) {
        setError(`${f.name}: solo se aceptan imágenes.`);
        continue;
      }
      nuevos.push(f);
    }
    const total = [...archivos, ...nuevos];
    if (total.length > MAX_ADJUNTOS) {
      setError(d.campos.adjuntosAyuda);
      setArchivos(total.slice(0, MAX_ADJUNTOS));
      return;
    }
    setArchivos(total);
  }

  const quitarArchivo = (i: number) =>
    setArchivos((prev) => prev.filter((_, j) => j !== i));

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (etapa === 1) return;
    if (descripcion.trim().length < 10) {
      setEtapa(2);
      return setError(d.errorCorto);
    }
    if (etapa === 2) return ir(3);
    if (!nombre.trim()) return setError(d.errorNombre);
    if (whatsapp.replace(/\D/g, "").length < 6) return setError(d.errorWhatsapp);

    setEstado("enviando");
    try {
      // 1. Comprimir en el navegador (una por una para no llenar la memoria).
      const listos: AdjuntoListo[] = [];
      for (let i = 0; i < archivos.length; i++) {
        setPaso(`${d.campos.adjuntos} ${i + 1}/${archivos.length}…`);
        listos.push(await procesarAdjunto(archivos[i]));
      }

      // 2. Pedir las URLs firmadas de subida.
      let subidas: { path: string; token: string }[] = [];
      if (listos.length > 0) {
        setPaso("Preparando la subida…");
        const res = await fetch("/api/encargos/firma", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            archivos: listos.map((a) => ({ nombre: a.nombre, tipo: a.tipo, bytes: a.bytes })),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? d.errorEnvio);
        subidas = data.subidas ?? [];
      }

      // 3. Subir directo a Supabase.
      for (let i = 0; i < listos.length; i++) {
        setPaso(`Subiendo ${i + 1}/${listos.length}…`);
        await subirAdjuntoFirmado(subidas[i].path, subidas[i].token, listos[i].blob);
      }

      // 4. Crear la solicitud.
      setPaso(d.enviando);
      const res = await fetch("/api/encargos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          nombre,
          whatsapp,
          tipoProyecto,
          descripcion,
          destino,
          website,
          archivos: subidas.map((s, i) => ({
            path: s.path,
            nombre: listos[i].nombre,
            bytes: listos[i].bytes,
            tipo: listos[i].tipo,
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? d.errorEnvio);

      setAvisoEmail(Boolean(data.avisoEmail));
      setEnlaceWhatsapp(data.whatsapp ?? null);
      setEstado("ok");
      setPaso(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : d.errorEnvio);
      setEstado("editando");
      setPaso(null);
    }
  }

  if (estado === "ok") {
    return (
      <div role="status">
        <h2 className="titular">{d.exitoTitulo}</h2>
        <p className="mt-4 max-w-md leading-relaxed text-tinta/80">{d.exitoTexto}</p>
        {enlaceWhatsapp && (
          <a href={enlaceWhatsapp} target="_blank" rel="noopener noreferrer" className="etiqueta mt-8 inline-block bg-tinta px-6 py-4 text-papel transition-opacity hover:opacity-80">
            {lang === "es" ? "Continuar por WhatsApp" : "Continue on WhatsApp"}
          </a>
        )}
        {avisoEmail && !enlaceWhatsapp && <p className="mt-4 max-w-md text-sm text-amber-200">{lang === "es" ? "La solicitud quedó registrada, pero el aviso automático por email tuvo un problema. No hace falta enviarla de nuevo." : "Your request was saved, but the automatic email alert could not be sent. You do not need to send it again."}</p>}
      </div>
    );
  }

  const enviando = estado === "enviando";

  return (
    <form onSubmit={enviar} noValidate>
      {/* Honeypot: invisible para una persona, tentador para un bot. */}
      <div className="hidden" aria-hidden>
        <label>
          No completar
          <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      <div className="flex items-center gap-3">
        <span className="flex gap-1.5" aria-hidden>
          {Array.from({ length: PASOS }, (_, i) => (
            <span key={i} className={`h-0.5 w-8 transition-colors duration-500 ${i < etapa ? "bg-tinta" : "bg-tinta/25"}`} />
          ))}
        </span>
        <span className="etiqueta text-tinta/80">{fmt(d.pasoDe, { n: etapa, total: PASOS })}</span>
      </div>

      <h2 ref={titulo} tabIndex={-1} className="mt-5 text-2xl tracking-tight outline-none md:text-[1.75rem]">
        {etapa === 1 ? d.paso1 : etapa === 2 ? d.paso2 : d.paso3}
      </h2>

      <div key={etapa} className="paso-entra mt-6">
        {etapa === 1 && (
          <div className="grid grid-cols-2 gap-2.5">
            {TIPOS_ENCARGO.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={tipoProyecto === k}
                onClick={() => {
                  setTipoProyecto(k);
                  ir(2);
                }}
                className={`border px-4 py-4 text-left text-lg tracking-tight transition-colors hover:bg-tinta hover:text-papel md:py-5 ${
                  tipoProyecto === k ? "border-tinta bg-tinta/15" : "border-tinta/30 bg-papel/35"
                }`}
              >
                {d.opciones.tipos[k]}
              </button>
            ))}
          </div>
        )}

        {etapa === 2 && (
          <div className="grid gap-6">
            <textarea
              rows={4}
              maxLength={8000}
              aria-label={d.paso2}
              placeholder={d.paso2Ejemplo}
              className={`${entrada} resize-y leading-relaxed`}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
            />
            <fieldset>
              <legend className={label}>{d.destinoOpcional}</legend>
              <div className="flex flex-wrap gap-2">
                {DESTINOS_ENCARGO.map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={destino === k}
                    onClick={() => setDestino(destino === k ? "" : k)}
                    className={`rounded-full border px-3.5 py-2 text-sm transition-colors ${
                      destino === k ? "border-tinta bg-tinta text-papel" : "border-tinta/30 hover:border-tinta"
                    }`}
                  >
                    {d.opciones.destinos[k]}
                  </button>
                ))}
              </div>
            </fieldset>
            <div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm underline-offset-4 focus-within:underline hover:underline">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    sumarArchivos(e.target.files);
                    e.target.value = "";
                  }}
                />
                + {d.campos.sumar}
              </label>
              {archivos.length > 0 && (
                <ul className="mt-3 flex flex-col gap-1.5">
                  {archivos.map((f, i) => (
                    <li key={`${f.name}-${i}`} className="flex items-center gap-3 text-sm text-tinta/80">
                      <span className="truncate">{f.name}</span>
                      <button type="button" onClick={() => quitarArchivo(i)} className="etiqueta ml-auto shrink-0 hover:text-tinta">
                        {d.campos.quitar}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {etapa === 3 && (
          <div className="grid gap-5">
            <label className="block">
              <span className={label}>{d.campos.nombre}</span>
              <input required maxLength={120} className={entrada} value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" />
            </label>
            <label className="block">
              <span className={label}>{d.campos.whatsapp}</span>
              <input required type="tel" maxLength={40} className={entrada} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} autoComplete="tel" />
            </label>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-5 border-l-2 border-amber-200 pl-3 text-sm text-amber-200">
          {error}
        </p>
      )}

      {etapa > 1 && (
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="submit" disabled={enviando} className="etiqueta bg-tinta px-7 py-4 text-papel transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50">
            {etapa === 2 ? d.seguir : enviando ? d.enviando : d.enviar}
          </button>
          <button type="button" disabled={enviando} onClick={() => ir(etapa - 1)} className="etiqueta py-3 underline-offset-8 hover:underline">
            {d.atras}
          </button>
          {paso && <span className="text-sm text-tinta/80">{paso}</span>}
        </div>
      )}

      {directo && etapa === 1 && (
        <a href={directo} target="_blank" rel="noopener noreferrer" className="etiqueta mt-8 inline-block underline-offset-8 hover:underline">
          {d.directo}
        </a>
      )}
    </form>
  );
}
