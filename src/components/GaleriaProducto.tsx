"use client";

import Image from "next/image";
import { useState } from "react";
import type { Producto } from "@/data/productos";
import { fotosExtra } from "@/data/tienda";
import ImagenProducto from "./ImagenProducto";
import Modal from "./Modal";
import { presentacion } from "@/lib/presentacion";

/**
 * Foto(s) de la ficha con ampliación (auditoría #24).
 *
 * - Tocá/clic en la foto → se abre grande en un diálogo accesible (foco
 *   atrapado, Escape y tocar afuera cierran: ver Modal).
 * - Si hay fotos extra en `src/data/tienda.ts → fotosExtra`, aparecen como
 *   miniaturas. Sin fotos extra se ve igual que antes, con una sola foto.
 * - Sin foto propia (placeholder) no hay nada que ampliar: no es botón.
 */
export default function GaleriaProducto({ producto }: { producto: Producto }) {
  const extras = fotosExtra[producto.slug] ?? [];
  const fotos = producto.imagen ? [producto.imagen, ...extras] : [];
  const [actual, setActual] = useState(0);
  const [ampliada, setAmpliada] = useState(false);

  const alt = (i: number) =>
    i === 0
      ? [`${producto.nombre} de ${producto.casa}`, presentacion(producto, " ")].filter(Boolean).join(", ")
      : `${producto.nombre} de ${producto.casa}, foto ${i + 1}`;

  const badge = (
    <span className="absolute left-4 top-4 rounded-full bg-carbon/90 px-3 py-1 text-micro font-semibold text-vetiver">
      100% original sellado
    </span>
  );

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-borde bg-humo">
        {fotos.length === 0 ? (
          <ImagenProducto producto={producto} prioridad sizes="(max-width: 1024px) 92vw, 46vw" className="object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => setAmpliada(true)}
            aria-label={`Ampliar foto: ${alt(actual)}`}
            className="group absolute inset-0 block cursor-zoom-in"
          >
            {actual === 0 ? (
              <ImagenProducto producto={producto} prioridad sizes="(max-width: 1024px) 92vw, 46vw" className="object-cover" />
            ) : (
              <Image src={fotos[actual]} alt="" fill sizes="(max-width: 1024px) 92vw, 46vw" className="object-cover" />
            )}
            <span
              aria-hidden
              className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-carbon/90 text-champan shadow-sm transition-transform group-hover:scale-105"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                <path d="M16 16l4 4M11 8.5v5M8.5 11h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
          </button>
        )}
        {badge}
      </div>

      {fotos.length > 1 && (
        <ul className="mt-3 flex gap-2" aria-label="Fotos del perfume">
          {fotos.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActual(i)}
                aria-label={`Ver foto ${i + 1} de ${fotos.length}`}
                aria-current={i === actual}
                className={`relative block h-16 w-16 overflow-hidden rounded-lg border-2 bg-humo ${
                  i === actual ? "border-champan" : "border-borde hover:border-arena"
                }`}
              >
                <Image src={src} alt="" fill sizes="64px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {fotos.length > 0 && (
        <Modal
          abierto={ampliada}
          onCerrar={() => setAmpliada(false)}
          etiqueta={`Foto ampliada: ${producto.nombre}`}
          anchoMaximo="max-w-3xl"
          altoMaximo="max-h-[92vh]"
        >
          <div className="relative aspect-square w-full bg-humo">
            <Image src={fotos[actual]} alt={alt(actual)} fill sizes="(max-width: 768px) 100vw, 768px" className="object-contain" />
          </div>
          {fotos.length > 1 && (
            <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm text-arena">
              <button
                type="button"
                onClick={() => setActual((actual - 1 + fotos.length) % fotos.length)}
                className="rounded-full border border-borde px-4 py-2 text-marfil hover:border-champan"
              >
                ← Anterior
              </button>
              <span className="cifras">
                {actual + 1} / {fotos.length}
              </span>
              <button
                type="button"
                onClick={() => setActual((actual + 1) % fotos.length)}
                className="rounded-full border border-borde px-4 py-2 text-marfil hover:border-champan"
              >
                Siguiente →
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
