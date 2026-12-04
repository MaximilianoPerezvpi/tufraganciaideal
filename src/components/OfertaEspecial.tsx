"use client";

import dynamic from "next/dynamic";
import LanzadorOferta from "./LanzadorOferta";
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
      {/* Botón fijo para (re)abrir el pop-up: abajo a la izquierda (el de
          WhatsApp está a la derecha). Se oculta con el pop-up abierto. */}
      <LanzadorOferta
        visible={!abierto}
        cantidad={oferta.perfumes.length}
        titulo={oferta.titulo}
        onAbrir={abrir}
      />

      {montado && <OfertaModal oferta={oferta} abierto={abierto} onCerrar={cerrar} />}
    </>
  );
}
