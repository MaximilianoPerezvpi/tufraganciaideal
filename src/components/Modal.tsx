"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const ENFOCABLES =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modal genérico: overlay + panel centrado, Escape para cerrar, foco al
 * abrir (atrapado adentro con Tab y devuelto al cerrar), scroll del body
 * bloqueado sin que la página "salte" por la barra de scroll. Mismo patrón
 * que ya usa `CartDrawer` (que es un modal lateral); este es el centrado,
 * para Vista Rápida, el formulario de envío y la oferta especial.
 */
export default function Modal({
  abierto,
  onCerrar,
  etiqueta,
  children,
  anchoMaximo = "max-w-lg",
  altoMaximo = "max-h-[90vh]",
}: {
  abierto: boolean;
  onCerrar: () => void;
  /** aria-label del diálogo, para lectores de pantalla. */
  etiqueta: string;
  children: React.ReactNode;
  /** Clase Tailwind de ancho máximo del panel (ej. "max-w-2xl"). */
  anchoMaximo?: string;
  /** Clase Tailwind de alto máximo del panel (ej. "max-h-[78vh]"). */
  altoMaximo?: string;
}) {
  const botonCerrar = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const sinMovimiento = useReducedMotion();

  useEffect(() => {
    if (!abierto) return;
    const focoPrevio = document.activeElement as HTMLElement | null;
    botonCerrar.current?.focus();
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onCerrar();
      if (e.key !== "Tab" || !panel.current) return;
      // Foco atrapado: Tab en el último vuelve al primero y viceversa.
      const items = panel.current.querySelectorAll<HTMLElement>(ENFOCABLES);
      if (items.length === 0) return;
      const primero = items[0];
      const ultimo = items[items.length - 1];
      const activo = document.activeElement;
      if (e.shiftKey && (activo === primero || !panel.current.contains(activo))) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && (activo === ultimo || !panel.current.contains(activo))) {
        e.preventDefault();
        primero.focus();
      }
    };
    window.addEventListener("keydown", alTeclear);
    // Compensa el ancho de la barra de scroll (desktop) para que el
    // contenido de atrás no se corra al bloquear el scroll.
    const barra = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (barra > 0) document.body.style.paddingRight = `${barra}px`;
    return () => {
      window.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      focoPrevio?.focus?.();
    };
  }, [abierto, onCerrar]);

  // Con "reducir movimiento" solo hay fundido, sin escala ni desplazamiento.
  const oculto = sinMovimiento ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 };

  return (
    <AnimatePresence>
      {abierto && (
        <>
          <motion.div
            key="fondo"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onCerrar}
            className="fixed inset-0 z-[80] bg-brand-navy-deep/45 backdrop-blur-sm"
            aria-hidden
          />

          {/* Este contenedor tapa al fondo: el clic afuera del panel se
              detecta acá (target === currentTarget), no en el overlay. */}
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) onCerrar();
            }}
          >
            <motion.div
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-label={etiqueta}
              initial={oculto}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={oculto}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className={`relative w-full overflow-y-auto overscroll-contain rounded-2xl border border-borde bg-noche shadow-[0_24px_60px_-20px_rgba(14,42,96,0.45)] ${altoMaximo} ${anchoMaximo}`}
            >
              <button
                ref={botonCerrar}
                type="button"
                onClick={onCerrar}
                aria-label="Cerrar"
                // Sticky (no absolute): sigue a la vista aunque se scrollee
                // el contenido del panel. No ocupa alto (mt + h = -mb).
                className="sticky top-3 z-10 -mb-[3.25rem] ml-auto mr-3 mt-3 flex h-10 w-10 items-center justify-center rounded-full border border-borde bg-carbon text-arena shadow-sm transition-colors hover:border-arena hover:text-marfil sm:mr-4 sm:mt-4 sm:-mb-14"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              {children}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
