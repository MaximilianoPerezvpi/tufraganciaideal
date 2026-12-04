"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ofertaEspecial, ofertaVigente } from "@/data/ofertaEspecial";

// El pop-up (con sus fotos) se descarga recién la primera vez que se abre.
const OfertaModal = dynamic(() => import("./OfertaModal"), { ssr: false });

const oferta = ofertaEspecial;
// La clave lleva el id de la oferta: una oferta nueva vuelve a mostrarse.
const CLAVE_CERRADA = `oferta-cerrada:${oferta.id}`;
const CLAVE_SESION = `oferta-vista:${oferta.id}`;

/** Evento global para abrir el pop-up desde otro lado (ej. el hero). */
export const EVENTO_ABRIR_OFERTA = "tfi:abrir-oferta";

function leer(storage: "local" | "session", clave: string): string | null {
  try {
    return (storage === "local" ? localStorage : sessionStorage).getItem(clave);
  } catch {
    return null; // modo privado / storage bloqueado: se comporta como nuevo
  }
}

function guardar(storage: "local" | "session", clave: string) {
  try {
    (storage === "local" ? localStorage : sessionStorage).setItem(clave, "1");
  } catch {
    /* sin storage: no pasa nada, solo puede volver a aparecer */
  }
}

/**
 * Oferta especial: abre el pop-up solo UNA vez por sesión (a los
 * `retrasoSegundos`, al SEGUNDO scroll del usuario o, en desktop, cuando el
 * mouse sale por arriba de la ventana) y nunca más si el usuario lo cerró. El botón fijo "Ver oferta"
 * lo vuelve a abrir cuando quiera. Datos: `src/data/ofertaEspecial.ts`.
 */
export default function OfertaEspecial() {
  const [vigente, setVigente] = useState(false);
  const [abierto, setAbierto] = useState(false);
  // El modal se monta (y se descarga) solo después de la primera apertura.
  const [montado, setMontado] = useState(false);

  const abrir = useCallback(() => {
    setMontado(true);
    setAbierto(true);
    guardar("session", CLAVE_SESION);
  }, []);

  const cerrar = useCallback(() => {
    setAbierto(false);
    guardar("local", CLAVE_CERRADA);
  }, []);

  useEffect(() => {
    // La fecha se evalúa en el navegador: una página cacheada no muestra
    // una oferta vencida.
    if (!ofertaVigente(oferta)) return;
    setVigente(true);
    if (leer("local", CLAVE_CERRADA) || leer("session", CLAVE_SESION)) return;

    let hecho = false;
    const abrirUnaVez = () => {
      if (hecho) return;
      hecho = true;
      limpiar();
      abrir();
    };
    const temporizador = window.setTimeout(abrirUnaVez, oferta.retrasoSegundos * 1000);

    // Intención de salida: solo con mouse (desktop), cuando el cursor sale
    // por el borde superior hacia la barra de pestañas.
    const conMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const alSalir = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) abrirUnaVez();
    };
    if (conMouse) document.addEventListener("mouseout", alSalir);

    // Segundo scroll: cuenta "tandas" de scroll (una tanda termina tras
    // 400 ms quieto). Al empezar la segunda tanda, se abre.
    let tandas = 0;
    let enTanda = false;
    let finTanda: number | undefined;
    const alScrollear = () => {
      if (!enTanda) {
        enTanda = true;
        tandas += 1;
        if (tandas >= 2) return abrirUnaVez();
      }
      window.clearTimeout(finTanda);
      finTanda = window.setTimeout(() => (enTanda = false), 400);
    };
    window.addEventListener("scroll", alScrollear, { passive: true });

    function limpiar() {
      window.clearTimeout(temporizador);
      window.clearTimeout(finTanda);
      document.removeEventListener("mouseout", alSalir);
      window.removeEventListener("scroll", alScrollear);
    }
    return limpiar;
  }, [abrir]);

  // Apertura a pedido desde otros componentes (no cuenta como "cerrado").
  useEffect(() => {
    if (!vigente) return;
    window.addEventListener(EVENTO_ABRIR_OFERTA, abrir);
    return () => window.removeEventListener(EVENTO_ABRIR_OFERTA, abrir);
  }, [vigente, abrir]);

  if (!vigente) return null;

  return (
    <>
      {/* Botón fijo para reabrir: abajo a la izquierda (el de WhatsApp
          está a la derecha). Misma altura que el flotante en mobile. */}
      <button
        type="button"
        onClick={abrir}
        aria-haspopup="dialog"
        className="fixed bottom-24 left-4 z-40 flex items-center gap-2 rounded-full border border-champan/40 bg-carbon/90 px-4 py-2.5 text-sm text-champan shadow-[0_8px_24px_-6px_rgba(0,0,0,0.5)] transition-colors hover:border-champan hover:text-oro-claro md:bottom-6 md:left-6"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
          <path
            d="M20 12v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7Zm0 0h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Ver oferta
      </button>

      {montado && <OfertaModal oferta={oferta} abierto={abierto} onCerrar={cerrar} />}
    </>
  );
}
