"use client";

import Image from "next/image";
import type { OfertaEspecial, PerfumeOferta } from "@/data/ofertaEspecial";
import { precio } from "@/lib/format";
import { linkPedidoOferta } from "@/lib/pedidoWhatsApp";
import BotonPedidoWhatsApp from "./BotonPedidoWhatsApp";
import Modal from "./Modal";

/**
 * Pop-up de la oferta especial. Se carga diferido (next/dynamic) desde
 * `OfertaEspecial.tsx`: no pesa en la carga inicial de ninguna página.
 * Todos los datos vienen de `src/data/ofertaEspecial.ts`.
 *
 * Diseño (v2): cabecera azul con franjas diagonales y el logo; tarjetas
 * blancas como las del catálogo. En celular, carrusel horizontal con
 * scroll-snap (se ve una tarjeta entera y el borde de la siguiente); desde
 * md, grilla de 2 y desde lg de 3 columnas. Foco atrapado, Esc, clic afuera
 * y movimiento reducido los resuelve `Modal`.
 */
export default function OfertaModal({
  oferta,
  abierto,
  onCerrar,
}: {
  oferta: OfertaEspecial;
  abierto: boolean;
  onCerrar: () => void;
}) {
  const cantidad = oferta.perfumes.length;

  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      etiqueta={`${oferta.etiqueta}: ${oferta.titulo}`}
      anchoMaximo="max-w-5xl"
      // En celular no tapa toda la pantalla: queda aire arriba y abajo.
      altoMaximo="max-h-[78vh] sm:max-h-[90vh]"
    >
      {/* Cabecera de marca: azul con franjas diagonales + logo circular. */}
      <header className="tema-oscuro franjas bg-noche px-5 pb-4 pr-16 pt-4 sm:px-8 sm:pb-6 sm:pr-20 sm:pt-7">
        <div className="flex items-center gap-3 sm:gap-4">
          <Image
            src="/marca/logo-tufraganciaideal.png"
            alt=""
            width={252}
            height={252}
            sizes="56px"
            className="h-10 w-10 shrink-0 rounded-full sm:h-14 sm:w-14"
          />
          <div className="min-w-0">
            <p className="kicker">{oferta.etiqueta}</p>
            <h2 className="mt-0.5 font-display text-[1.4rem] leading-none text-marfil sm:text-[2.25rem]">
              {oferta.titulo}
            </h2>
          </div>
        </div>
        <p className="mt-2.5 max-w-xl text-[0.8rem] leading-snug text-arena sm:mt-3 sm:text-sm sm:leading-relaxed">
          {oferta.subtitulo}
        </p>
        {oferta.fechaFin && (
          <p className="mt-3 inline-block rounded-full bg-champan px-3 py-1 text-micro font-bold text-noche">
            Válida hasta el {fechaLegible(oferta.fechaFin)}
          </p>
        )}
      </header>
      {/* Separador de marca: banda fina de franjas celestes. */}
      <div aria-hidden className="filo-oro h-1.5 w-full" />

      <div className="pb-4 pt-3 sm:px-8 sm:pb-7 sm:pt-6">
        {cantidad > 1 && (
          <p className="px-5 text-micro text-arena md:hidden" aria-hidden>
            Deslizá para ver los {cantidad} perfumes →
          </p>
        )}

        <ul
          aria-label={`Perfumes en oferta (${cantidad})`}
          tabIndex={0}
          className="mt-2 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-3 outline-none [scrollbar-width:thin] focus-visible:ring-2 focus-visible:ring-champan md:mt-0 md:grid md:snap-none md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3"
        >
          {oferta.perfumes.map((p, i) => (
            <li
              key={p.id}
              className="w-[82%] max-w-[20rem] shrink-0 snap-start md:w-auto md:max-w-none"
            >
              <TarjetaOferta perfume={p} prioridad={i < 2} />
            </li>
          ))}
        </ul>

        <p className="mt-4 px-5 text-center text-micro text-arena sm:px-0">
          Los precios pueden variar. Te confirmamos disponibilidad y entrega por WhatsApp.
        </p>
      </div>
    </Modal>
  );
}

function TarjetaOferta({ perfume: p, prioridad }: { perfume: PerfumeOferta; prioridad: boolean }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-borde bg-white shadow-[0_1px_3px_rgba(20,51,116,0.06)] transition-colors hover:border-champan/40">
      {/* Foto sobre blanco con `object-contain`: el frasco y la caja enteros. */}
      <div className="relative h-36 w-full bg-white md:h-auto md:aspect-[4/3]">
        <Image
          src={p.imagen.src}
          alt={p.imagen.alt}
          width={p.imagen.width}
          height={p.imagen.height}
          sizes="(max-width: 768px) 80vw, (max-width: 1024px) 45vw, 320px"
          loading={prioridad ? "eager" : "lazy"}
          className="absolute inset-0 h-full w-full object-contain p-2"
        />
        <span className="absolute left-3 top-3 rounded-full bg-carbon/90 px-2.5 py-1 text-micro font-semibold text-vetiver">
          Original sellado
        </span>
        <span className="cifras absolute bottom-3 left-3 rounded-full bg-champan px-2.5 py-1 text-micro font-bold text-noche">
          {p.volumen_ml} ml
        </span>
      </div>

      <div className="flex flex-1 flex-col border-t border-borde p-3.5 sm:p-5">
        <p className="text-micro font-semibold uppercase tracking-wider text-arena">{p.marca}</p>
        <h3 className="mt-0.5 font-display text-[1.15rem] leading-tight text-marfil sm:mt-1 sm:text-[1.3rem]">{p.nombre}</h3>
        <p className="cifras mt-1 text-sm text-arena">
          {p.concentracion} · {p.volumen_ml} ml
        </p>

        <p className="mt-2 hidden text-sm leading-relaxed text-arena sm:block">{p.frase}</p>

        <ul className="mt-2 flex flex-wrap gap-1.5 sm:mt-3" aria-label="Notas principales">
          {p.notasClave.map((nota) => (
            <li
              key={nota}
              className="rounded-full border border-borde bg-carbon px-2.5 py-0.5 text-micro text-marfil"
            >
              {nota}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-3 sm:pt-4">
          {p.precio_uyu !== null ? (
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="cifras font-display text-[1.9rem] leading-none text-champan sm:text-[2.1rem]">
                {precio(p.precio_uyu)}
              </span>
              {p.precio_anterior_uyu !== undefined && (
                <s className="cifras text-sm text-arena">
                  <span className="sr-only">Antes </span>
                  {precio(p.precio_anterior_uyu)}
                </s>
              )}
            </p>
          ) : (
            <p className="text-sm font-semibold text-champan">Consultá el precio</p>
          )}
          {p.stock !== undefined && (
            <p className="mt-1 text-micro text-arena">
              {p.stock === 1 ? "Queda 1 unidad" : `Quedan ${p.stock} unidades`}
            </p>
          )}

          <BotonPedidoWhatsApp
            href={linkPedidoOferta(p)}
            origen="oferta"
            slug={p.id}
            className="mt-2.5 w-full py-3 text-sm sm:mt-3"
          >
            Lo quiero
          </BotonPedidoWhatsApp>
        </div>
      </div>
    </article>
  );
}

/** "2026-12-31" -> "31 de diciembre". */
function fechaLegible(iso: string): string {
  return new Intl.DateTimeFormat("es-UY", {
    day: "numeric",
    month: "long",
    timeZone: "America/Montevideo",
  }).format(new Date(`${iso}T12:00:00-03:00`));
}
