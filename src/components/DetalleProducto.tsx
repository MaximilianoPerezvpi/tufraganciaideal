"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Producto } from "@/data/productos";
import { precio } from "@/lib/format";
import { calificacionDe } from "@/lib/resenas";
import { linkConsultaNotas, linkPedidoProducto } from "@/lib/pedidoWhatsApp";
import { trackVistaProducto } from "@/lib/analytics";
import {
  ocasionesDe,
  textoLongevidad,
  textoProyeccion,
} from "@/lib/perfume";
import TarjetaProducto from "./TarjetaProducto";
import GaleriaProducto from "./GaleriaProducto";
import { tienda } from "@/data/tienda";
import BarraIntensidad from "./BarraIntensidad";
import Estrellas from "./Estrellas";
import ResenasProducto from "./ResenasProducto";
import BotonPedidoWhatsApp from "./BotonPedidoWhatsApp";
import BotonAgregarCarrito from "./BotonAgregarCarrito";
import { presentacion } from "@/lib/presentacion";

const CONFIANZA = [
  "100% Original Sellado",
  "Atención Personalizada",
  "Envío a todo Uruguay",
] as const;

/** Página de un perfume: imagen grande, ficha completa y consulta por WhatsApp. */
export default function DetalleProducto({
  producto,
  relacionados,
}: {
  producto: Producto;
  relacionados: Producto[];
}) {
  const calificacion = calificacionDe(producto);

  // Analítica: vista de producto (no hace nada si no hay GA4/Pixel configurado).
  useEffect(() => {
    trackVistaProducto(producto);
  }, [producto]);


  // Barra fija de consulta (solo mobile): aparece cuando el botón principal
  // sale de la pantalla al scrollear.
  const botonPrincipalRef = useRef<HTMLDivElement>(null);
  const [mostrarBarraFija, setMostrarBarraFija] = useState(false);

  useEffect(() => {
    const el = botonPrincipalRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entrada]) => setMostrarBarraFija(!entrada.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);


  return (
    <>
      <div className="marco pt-10">
        <Link
          href="/catalogo"
          className="inline-flex items-center gap-2 text-sm text-arena transition-colors hover:text-marfil"
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden>
            <path
              d="M15 5l-7 7 7 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Volver al catálogo
        </Link>
      </div>

      <section className="marco grid gap-10 py-8 md:py-14 lg:grid-cols-2 lg:gap-16">
        {/* Foto(s) con ampliación al tocar (auditoría #24). */}
        <GaleriaProducto producto={producto} />

        {/* Ficha */}
        <div className="flex flex-col">
          <p className="text-micro text-arena">{producto.casa}</p>
          <h1 className="mt-1 font-display text-[length:var(--text-titulo)] font-light leading-[1.05] text-marfil">
            {producto.nombre}
          </h1>

          {calificacion ? (
            <a href="#opiniones" className="mt-2.5 self-start">
              <Estrellas {...calificacion} />
            </a>
          ) : (
            <a
              href="#opiniones"
              className="mt-2.5 self-start text-micro text-arena underline-offset-4 transition-colors hover:text-champan hover:underline"
            >
              Sin reseñas todavía · Escribí la primera
            </a>
          )}

          {/* Tamaño bien visible (auditoría #08): formato único por perfume. */}
          {presentacion(producto) && (
            <p className="cifras mt-3 inline-flex self-start rounded-full border border-champan/25 bg-champan/[0.07] px-3.5 py-1 text-sm font-semibold text-champan">
              {presentacion(producto)}
            </p>
          )}

          <p className="mt-5 max-w-[52ch] leading-relaxed text-arena">
            {producto.descripcion}
          </p>

          <p className="cifras mt-6 text-3xl text-champan">
            {precio(producto.precio_uyu)}
          </p>
          <p className="mt-1 text-micro text-arena">
            Precio en pesos uruguayos. Los precios pueden variar: te lo
            confirmamos por WhatsApp antes de cerrar el pedido.
          </p>

          {/* Mismo mensaje para todo el catálogo: la disponibilidad, el
              precio final y el plazo se confirman por WhatsApp. */}
          <p className="mt-4 max-w-[52ch] rounded-xl border border-borde bg-carbon px-4 py-3 text-sm leading-relaxed text-arena">
            <span className="text-marfil">¿Te interesa este perfume?</span>{" "}
            Escribinos por WhatsApp para confirmar disponibilidad, precio y
            tiempo de entrega. Te asesoramos personalmente para realizar tu
            pedido.
          </p>

          {/* Indicadores técnicos: solo con concentración confirmada (se estiman a partir de ella). */}
          {producto.longevidad !== undefined && producto.proyeccion !== undefined && (
          <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl border border-borde bg-carbon p-4">
            <BarraIntensidad
              etiqueta="Duración"
              valor={producto.longevidad}
              detalle={textoLongevidad(producto.longevidad)}
            />
            <BarraIntensidad
              etiqueta="Estela"
              valor={producto.proyeccion}
              detalle={textoProyeccion(producto.proyeccion)}
            />
            <p className="col-span-2 text-micro text-arena">
              Estimado según la concentración ({producto.concentracion}); varía
              con la piel y el clima.
            </p>
          </div>
          )}

          {/* Consulta por WhatsApp: la única acción de compra. */}
          <div ref={botonPrincipalRef} className="mt-6">
            <BotonPedidoWhatsApp
              href={linkPedidoProducto(producto)}
              origen="ficha"
              slug={producto.slug}
              className="h-14 w-full px-8 text-base"
            >
              Consultar por WhatsApp
            </BotonPedidoWhatsApp>
            {/* Secundario: para consultar varios perfumes en un solo mensaje. */}
            <BotonAgregarCarrito slug={producto.slug} className="mt-3 h-12 w-full" />

            {/* Envío, devolución y pago junto al botón (auditoría #10 y #16):
                solo condiciones ya publicadas en el sitio. El costo exacto
                aparece si se carga en src/data/tienda.ts. */}
            <ul className="mt-4 space-y-2.5 rounded-xl border border-borde bg-carbon px-4 py-3.5 text-sm leading-snug text-arena">
              <li className="flex gap-2.5">
                <IconoInfo d="M3 7h11v9H3zM14 10h4l3 3v3h-7M6.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
                <span>
                  <span className="font-semibold text-marfil">Envío a todo Uruguay.</span>{" "}
                  {tienda.costoEnvio ||
                    "El costo depende de tu departamento y te lo confirmamos antes de que pagues."}
                </span>
              </li>
              <li className="flex gap-2.5">
                <IconoInfo d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" />
                <span>
                  <span className="font-semibold text-marfil">7 días para devolverlo</span>{" "}
                  sin abrir.{" "}
                  <Link href="/terminos-y-condiciones#devoluciones" className="text-champan underline underline-offset-4 hover:text-oro-claro">
                    Ver política
                  </Link>
                </span>
              </li>
              <li className="flex gap-2.5">
                <IconoInfo d="M3 6h18v12H3zM3 10h18M7 15h3" />
                <span>
                  <span className="font-semibold text-marfil">Pagás después de confirmar:</span>{" "}
                  transferencia, efectivo o link de Mercado Pago.
                </span>
              </li>
            </ul>
          </div>

          {/* Ocasiones recomendadas: calculadas, no son dato del catálogo. */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="text-micro text-arena">Ideal para</span>
            {ocasionesDe(producto).map((ocasion) => (
              <span
                key={ocasion}
                className="rounded-full border border-borde px-3 py-1 text-micro text-marfil"
              >
                {ocasion}
              </span>
            ))}
          </div>

          {/* Insignias de confianza */}
          <dl className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-borde bg-borde sm:grid-cols-3">
            {CONFIANZA.map((texto) => (
              <div key={texto} className="bg-carbon px-4 py-4 text-center">
                <dd className="text-sm text-marfil">{texto}</dd>
              </div>
            ))}
          </dl>

          {/* Cómo se compra: la web no cobra, todo se cierra por WhatsApp. */}
          <div className="mt-6 rounded-xl border border-borde bg-carbon p-5 text-sm leading-relaxed text-arena">
            <h2 className="font-semibold text-marfil">Cómo se compra</h2>
            {/* Mismo contenido de antes, en pasos (auditoría #07). */}
            <ol className="mt-3 space-y-2">
              {[
                "Nos escribís por WhatsApp.",
                "Te confirmamos disponibilidad y coordinamos la entrega.",
                "Pagás por transferencia bancaria, en efectivo cuando corresponda o con un link de Mercado Pago que te enviamos por WhatsApp.",
              ].map((paso, i) => (
                <li key={paso} className="flex gap-3">
                  <span aria-hidden className="cifras flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-champan text-micro font-bold text-noche">
                    {i + 1}
                  </span>
                  <span>{paso}</span>
                </li>
              ))}
            </ol>
            <p className="mt-3">
              Envíos a todo Uruguay.{" "}
              <Link href="/#envios" className="text-champan underline underline-offset-4 hover:text-oro-claro">
                Envíos y pagos
              </Link>
            </p>
          </div>

          {/* Notas olfativas: solo con ficha verificada. Sin ella no se
              inventan notas: se invita a consultar. */}
          {producto.notas ? (
            <div className="mt-10">
              <h2 className="font-display text-[1.3rem] font-light text-marfil">
                Pirámide olfativa
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {(
                  [
                    ["Notas de Salida", producto.notas.salida],
                    ["Notas de Corazón", producto.notas.corazon],
                    ["Notas de Fondo", producto.notas.fondo],
                  ] as const
                ).map(([titulo, notas]) => (
                  <div
                    key={titulo}
                    className="rounded-xl border border-borde bg-carbon p-4"
                  >
                    <h3 className="text-micro text-arena">{titulo}</h3>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {notas.map((nota) => (
                        <motion.li
                          key={nota}
                          whileHover={{ scale: 1.05, y: -2 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="nota-shimmer cursor-default rounded-full border border-champan/30 px-2.5 py-1 text-micro text-champan hover:animate-[barrido-oro_0.9s_ease_forwards] hover:border-oro-vivo/60"
                        >
                          {nota}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-10 rounded-xl border border-borde bg-carbon p-5">
              <h2 className="font-display text-[1.3rem] font-light text-marfil">
                ¿Cómo huele?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-arena">
                Estamos completando la ficha olfativa de este perfume.
                Escribinos y te contamos sus notas, duración y para qué
                ocasión conviene.
              </p>
              <a
                href={linkConsultaNotas(producto)}
                target="_blank"
                rel="noopener noreferrer"
                data-wa-origen="ficha-notas"
                data-wa-slug={producto.slug}
                className="mt-4 inline-flex rounded-full border border-vetiver/60 px-5 py-2.5 text-sm text-vetiver transition-colors hover:bg-vetiver/10"
              >
                Consultar notas por WhatsApp
              </a>
            </div>
          )}
        </div>
      </section>

      <ResenasProducto producto={producto} />

      {/* Relacionados */}
      {relacionados.length > 0 && (
        <section className="marco border-t border-borde py-16 md:py-20">
          <h2 className="font-display text-[length:var(--text-medio)] font-light text-marfil">
            También te podría gustar
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relacionados.map((p) => (
              <TarjetaProducto key={p.slug} producto={p} />
            ))}
          </div>
        </section>
      )}

      {/* Barra fija de compra: solo mobile, solo cuando el botón principal
          ya no está a la vista. */}
      <AnimatePresence>
        {mostrarBarraFija && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-between gap-4 border-t border-borde bg-carbon/95 px-4 py-3 md:hidden"
          >
            <div className="min-w-0">
              <p className="truncate text-micro text-arena">{producto.nombre}</p>
              <p className="cifras text-lg text-champan">
                {precio(producto.precio_uyu)}
              </p>
            </div>
            <BotonPedidoWhatsApp
              href={linkPedidoProducto(producto)}
              origen="ficha-barra-movil"
              slug={producto.slug}
              className="shrink-0 px-5 py-3 text-sm"
            >
              Consultar por WhatsApp
            </BotonPedidoWhatsApp>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Ícono chico de línea para la lista de condiciones junto al botón. */
function IconoInfo({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-champan" fill="none" aria-hidden>
      <path d={d} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
