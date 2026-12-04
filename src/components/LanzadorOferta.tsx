"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";

/** sessionStorage: el usuario ocultó el botón con su X (solo esta sesión). */
const CLAVE_OCULTO = "oferta-lanzador-oculto";
/** Segundos hasta que aparece si no hubo scroll antes. */
const APARECER_EN_S = 3;
/** "Latido" de atención: uno cada ~9 s, como mucho 6 por visita. */
const LATIDO_CADA_MS = 9000;
const LATIDOS_MAX = 6;

/**
 * Botón fijo para (re)abrir el pop-up de la oferta especial.
 *
 * - Abajo a la izquierda (el WhatsApp flotante está a la derecha, a la misma
 *   altura). En celular queda por encima de la barra fija de compra de la
 *   ficha; respeta el safe-area del iPhone.
 * - Aparece con un deslizamiento suave a los 3 s o al primer scroll.
 * - Se oculta mientras el pop-up está abierto (`visible=false`) y mientras
 *   el footer está a la vista, para no taparlo.
 * - Latido sutil cada ~9 s (máx. 6), pausado con la pestaña oculta y
 *   apagado con prefers-reduced-motion.
 * - La X lo oculta por el resto de la sesión (sessionStorage).
 * - El texto sale de los datos de la oferta: nunca queda desactualizado.
 */
export default function LanzadorOferta({
  visible,
  cantidad,
  titulo,
  onAbrir,
}: {
  /** false mientras el pop-up está abierto. */
  visible: boolean;
  /** Cantidad de perfumes de la oferta (de src/data/ofertaEspecial.ts). */
  cantidad: number;
  /** Título de la oferta, para el nombre accesible. */
  titulo: string;
  onAbrir: () => void;
}) {
  const sinMovimiento = useReducedMotion();
  const latido = useAnimationControls();
  const [listo, setListo] = useState(false);
  const [oculto, setOculto] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  // Entrada: a los pocos segundos o al primer scroll (lo que pase antes).
  useEffect(() => {
    try {
      if (sessionStorage.getItem(CLAVE_OCULTO)) {
        setOculto(true);
        return;
      }
    } catch {
      /* storage bloqueado: se comporta como nuevo */
    }
    const mostrar = () => setListo(true);
    const t = window.setTimeout(mostrar, APARECER_EN_S * 1000);
    window.addEventListener("scroll", mostrar, { once: true, passive: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", mostrar);
    };
  }, []);

  // No tapar el footer: se esconde mientras el footer está en pantalla.
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const obs = new IntersectionObserver(([e]) => setFooterVisible(e.isIntersecting));
    obs.observe(footer);
    return () => obs.disconnect();
  }, []);

  const mostrar = listo && visible && !oculto && !footerVisible;

  // Latido de atención: no continuo, pausado con la pestaña oculta.
  useEffect(() => {
    if (!mostrar || sinMovimiento) return;
    let latidos = 0;
    const id = window.setInterval(() => {
      if (document.hidden || latidos >= LATIDOS_MAX) return;
      latidos += 1;
      void latido.start({
        scale: [1, 1.06, 1, 1.04, 1],
        transition: { duration: 1.1, ease: "easeInOut" },
      });
    }, LATIDO_CADA_MS);
    return () => window.clearInterval(id);
  }, [mostrar, sinMovimiento, latido]);

  function ocultar() {
    setOculto(true);
    try {
      sessionStorage.setItem(CLAVE_OCULTO, "1");
    } catch {
      /* sin storage: solo se oculta en esta página */
    }
  }

  const texto = `Ofertas · ${cantidad} perfumes`;

  return (
    <AnimatePresence>
      {mostrar && (
        <motion.div
          key="lanzador-oferta"
          initial={sinMovimiento ? { opacity: 0 } : { opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={sinMovimiento ? { opacity: 0 } : { opacity: 0, x: -24 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="fixed left-4 z-40 bottom-[calc(6rem+env(safe-area-inset-bottom))] md:left-6 md:bottom-[calc(1.5rem+env(safe-area-inset-bottom))]"
        >
          <motion.div animate={latido} className="relative">
            <button
              type="button"
              onClick={onAbrir}
              aria-haspopup="dialog"
              aria-label={`Ver oferta especial: ${titulo}`}
              className="franjas group flex min-h-12 max-w-[calc(100vw-8rem)] items-center gap-2.5 rounded-full border-2 border-brand-sky bg-brand-navy py-1.5 pl-1.5 pr-5 text-brand-white shadow-[0_10px_24px_-10px_rgba(20,51,116,0.7)] transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-brand-stripe active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-navy md:max-w-none"
            >
              {/* Ícono: etiqueta de oferta, sobre círculo celeste. */}
              <span
                aria-hidden
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-sky text-brand-navy"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                  <path
                    d="M3 12.6V4.5A1.5 1.5 0 0 1 4.5 3h8.1a1.5 1.5 0 0 1 1.06.44l7.4 7.4a1.5 1.5 0 0 1 0 2.12l-8.1 8.1a1.5 1.5 0 0 1-2.12 0l-7.4-7.4A1.5 1.5 0 0 1 3 12.6Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <circle cx="7.75" cy="7.75" r="1.6" fill="currentColor" />
                </svg>
              </span>
              <span className="truncate font-display text-[0.95rem] leading-none tracking-[0.04em] md:text-base">
                {texto}
              </span>
            </button>

            {/* Ocultar por esta sesión. */}
            <button
              type="button"
              onClick={ocultar}
              aria-label="Ocultar el botón de ofertas por esta sesión"
              className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-borde bg-brand-white text-brand-navy shadow-sm transition-colors hover:bg-brand-sky-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
            >
              <svg viewBox="0 0 24 24" className="h-3 w-3" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
