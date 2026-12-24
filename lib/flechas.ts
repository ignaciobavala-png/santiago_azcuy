"use client";

import { useEffect, useRef } from "react";

/**
 * Flechas izquierda/derecha del teclado en toda la pagina. No se meten si la
 * persona esta escribiendo, si hay una ventana abierta o si es un atajo.
 */
export function useFlechas(alMover: (dir: 1 | -1) => void) {
  const fn = useRef(alMover);
  useEffect(() => {
    fn.current = alMover;
  });
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!dir || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if ((e.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]")) return;
      if (document.querySelector("dialog[open]")) return;
      e.preventDefault();
      fn.current(dir);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);
}
