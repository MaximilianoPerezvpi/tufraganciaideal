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
  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      etiqueta={`${oferta.etiqueta}: ${oferta.titulo}`}
      anchoMaximo="max-w-5xl"
      // En celular no tapa toda la pantalla: queda aire arriba y abajo.
      altoMaximo="max-h-[78vh] sm:max-h-[90vh]"
    >
      <div className="px-5 pb-6 pt-7 sm:px-8 sm:pb-7 sm:pt-8">
        <header className="pr-10 text-center sm:px-10">
          <p className="text-micro uppercase tracking-[0.2em] text-champan">
            {oferta.etiqueta}
          </p>
          <h2 className="mt-2 font-display text-[1.75rem] leading-tight text-marfil sm:text-titulo">
            {oferta.titulo}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-arena">
            {oferta.subtitulo}
          </p>
          {oferta.fechaFin && (
            <p className="mt-3 inline-block rounded-full border border-champan/35 px-3 py-1 text-micro text-champan">
              Válida hasta el {fechaLegible(oferta.fechaFin)}
            </p>
          )}
        </header>

        <ul className="mt-6 grid gap-4 md:mt-6 md:grid-cols-3 md:gap-5">
          {oferta.perfumes.map((p, i) => (
            <li key={p.id}>
              <TarjetaOferta perfume={p} prioridad={i === 0} />
            </li>
          ))}
        </ul>

        <p className="mt-5 text-center text-micro text-arena">
          Los precios pueden variar. Te confirmamos disponibilidad y entrega por WhatsApp.
        </p>
      </div>
    </Modal>
  );
}

function TarjetaOferta({ perfume: p, prioridad }: { perfume: PerfumeOferta; prioridad: boolean }) {
  return (
    <article className="flex h-full gap-4 rounded-2xl border border-borde bg-noche/60 p-3 transition-colors hover:border-champan/40 md:flex-col md:gap-0 md:p-0">
      {/* Foto: miniatura cuadrada a la izquierda en celular; apaisada arriba
          en desktop (así el pop-up entra entero en una pantalla de 900 px).
          Fondo blanco a propósito: las fotos de producto vienen sobre blanco
          y `object-contain` muestra el frasco entero sin recortarlo. */}
      <div className="relative aspect-square w-28 shrink-0 self-start overflow-hidden rounded-xl bg-white sm:w-32 md:aspect-[4/3] md:w-full md:self-auto md:rounded-b-none md:rounded-t-2xl">
        <Image
          src={p.imagen.src}
          alt={p.imagen.alt}
          width={p.imagen.width}
          height={p.imagen.height}
          sizes="(max-width: 768px) 128px, 320px"
          loading={prioridad ? "eager" : "lazy"}
          className="h-full w-full object-contain"
        />
        <span className="absolute left-2 top-2 hidden rounded-full bg-noche/85 px-2.5 py-1 text-micro text-vetiver backdrop-blur-sm md:inline-block">
          {p.volumen_ml} ml · Original
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col md:p-5">
        <p className="text-micro text-arena">{p.marca}</p>
        <h3 className="mt-0.5 font-display text-[1.15rem] leading-tight text-marfil md:text-[1.3rem]">
          {p.nombre}
        </h3>
        <p className="mt-1 text-micro text-vetiver md:hidden">
          {p.concentracion} · {p.volumen_ml} ml · Original
        </p>
        <p className="mt-1 hidden text-micro text-arena md:block">{p.concentracion}</p>

        <p className="mt-2 hidden text-sm leading-relaxed text-arena sm:block">{p.frase}</p>

        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Notas principales">
          {p.notasClave.map((nota) => (
            <li
              key={nota}
              className="rounded-full border border-borde px-2.5 py-0.5 text-micro text-arena"
            >
              {nota}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-3 md:pt-5">
          {p.precio_uyu !== null ? (
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="cifras font-display text-[1.75rem] leading-none text-champan md:text-[2rem]">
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
            <p className="text-sm text-champan">Consultá el precio</p>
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
            className="mt-3 w-full py-2.5 text-sm md:py-3"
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
