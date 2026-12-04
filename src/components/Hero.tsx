"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { useEffect, useState } from "react";
import { Gift, Headset, MessageCircle, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { linkWhatsApp } from "@/lib/site";
import { ofertaEspecial, ofertaVigente } from "@/data/ofertaEspecial";
import { EVENTO_ABRIR_OFERTA } from "./OfertaEspecial";

/**
 * Hero. Entrada escalonada con Framer Motion: badge, título, subtítulo,
 * botones y puntos de confianza aparecen uno tras otro, no todos de golpe.
 * Solo se desplazan: arrancan visibles (sin opacity 0) para que el texto
 * —el elemento más grande en celular (LCP)— se pinte sin esperar al JS.
 */
const contenedor: Variants = {
  oculto: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const item: Variants = {
  oculto: { y: 16 },
  visible: {
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

const PUNTOS_DE_CONFIANZA = [
  { Icono: ShieldCheck, texto: "100% Originales Sellados" },
  { Icono: Truck, texto: "Envíos a todo Uruguay" },
  { Icono: Headset, texto: "Atención Personalizada" },
] as const;

export default function Hero() {
  // La vigencia de la oferta se evalúa en el navegador (igual que el pop-up):
  // así una página cacheada no muestra una oferta vencida.
  const [hayOferta, setHayOferta] = useState(false);
  useEffect(() => setHayOferta(ofertaVigente(ofertaEspecial)), []);

  return (
    <section
      id="inicio"
      className="relative flex min-h-[88vh] items-center overflow-hidden pt-[104px]"
    >
      {/* Fondo: frasco YSL MYSLF L'Absolu + velo blanco encima para que
          el texto azul siempre tenga contraste. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-cover bg-center">
        <Image
          src="/hero-bg.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-noche via-noche/95 to-noche/75" />
      </div>

      <motion.div
        initial="oculto"
        animate="visible"
        variants={contenedor}
        className="marco relative z-10 py-16 md:py-20"
      >
        <div className="max-w-[36rem]">
          <motion.span
            variants={item}
            className="inline-flex items-center gap-2 rounded-full border border-champan/50 bg-carbon/60 px-4 py-2 text-sm font-medium text-champan"
          >
            <Sparkles className="h-4 w-4" aria-hidden />
            Perfumería Árabe &amp; Diseñador en Uruguay
          </motion.span>

          <motion.h1
            variants={item}
            className="mt-6 font-display text-[length:var(--text-hero)] leading-[0.95] text-marfil"
          >
            Perfumes originales y sellados
          </motion.h1>
          <motion.p
            variants={item}
            className="mt-3 font-display text-[length:var(--text-medio)] leading-tight text-champan sm:text-[1.6rem]"
          >
            Elegancia que deja huella
          </motion.p>

          <motion.p
            variants={item}
            className="mt-7 max-w-[46ch] text-[1.05rem] leading-relaxed text-arena"
          >
            Perfumes árabes y de diseñador 100% originales. Elegís acá, nos
            escribís por WhatsApp y te asesoramos personalmente. Envíos
            sellados a todo el país.
          </motion.p>

          <motion.div
            variants={item}
            className="relative z-10 mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Link
              href="/catalogo"
              className="whitespace-nowrap rounded-full bg-champan px-8 py-4 text-center font-bold text-noche transition-transform duration-200 hover:scale-[1.02] hover:bg-oro-claro active:scale-[0.99]"
            >
              Explorar Catálogo
            </Link>
            <a
              href={linkWhatsApp("Hola! Quiero asesoría para elegir un perfume")}
              target="_blank"
              rel="noopener noreferrer"
              data-wa-origen="hero"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-vetiver bg-carbon/60 px-8 py-4 text-center font-semibold text-marfil transition-colors hover:bg-vetiver hover:text-noche"
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              Asesoría por WhatsApp
            </a>
          </motion.div>

          {/* Oferta vigente (auditoría #05): abre el mismo pop-up de
              src/data/ofertaEspecial.ts, con su texto, sin duplicar datos. */}
          {hayOferta && (
            <motion.div variants={item} className="mt-5">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event(EVENTO_ABRIR_OFERTA))}
                className="inline-flex items-center gap-2 rounded-full bg-champan/10 px-4 py-2 text-sm font-semibold text-champan transition-colors hover:bg-champan hover:text-noche"
              >
                <Gift className="h-4 w-4 shrink-0" aria-hidden />
                {ofertaEspecial.etiqueta}: {ofertaEspecial.titulo}
                <span aria-hidden>→</span>
              </button>
            </motion.div>
          )}

          {/* Puntos de confianza: las objeciones que frenan una compra de
              perfumería online, resueltas de un vistazo. */}
          <motion.ul
            variants={item}
            className="mt-12 flex flex-wrap gap-x-8 gap-y-4"
          >
            {PUNTOS_DE_CONFIANZA.map(({ Icono, texto }) => (
              <li key={texto} className="flex items-center gap-2.5">
                <Icono className="h-5 w-5 shrink-0 text-champan" aria-hidden />
                <span className="text-sm font-medium text-marfil">{texto}</span>
              </li>
            ))}
          </motion.ul>
        </div>
      </motion.div>
    </section>
  );
}
