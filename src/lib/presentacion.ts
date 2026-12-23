import type { Producto } from "@/data/productos";

/**
 * "EDP · 100 ml", "EDP", "100 ml" o "" según los datos confirmados.
 *
 * Hay perfumes cargados sin concentración o sin tamaño confirmados: en ese
 * caso el dato se omite (nunca se inventa). Usá esto en vez de armar
 * concentración + ml a mano.
 *
 * Vive acá y no en `productos.ts` a propósito: este archivo solo importa
 * tipos, así que usarlo desde un componente no mete el catálogo entero en
 * el JavaScript de esa página.
 */
export function presentacion(
  p: Pick<Producto, "concentracion" | "volumen_ml">,
  separador = " · ",
): string {
  return [p.concentracion, p.volumen_ml ? `${p.volumen_ml} ml` : undefined]
    .filter(Boolean)
    .join(separador);
}

/** "Lattafa Khamrah EDP 100 ml" (sin los datos que no estén confirmados). */
export function nombreConPresentacion(p: Pick<Producto, "casa" | "nombre" | "concentracion" | "volumen_ml">): string {
  return [p.casa, p.nombre, presentacion(p, " ")].filter(Boolean).join(" ");
}
