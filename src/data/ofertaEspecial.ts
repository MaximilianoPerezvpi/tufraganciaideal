/**
 * OFERTA ESPECIAL (pop-up) — acá se edita todo: textos, precios, fotos,
 * fecha de fin y stock. El componente no tiene ningún dato escrito.
 *
 * Reglas (decisiones de la tienda):
 *  - `precio_uyu: null` = todavía no hay precio cargado: la tarjeta dice
 *    "Consultá el precio" y el mensaje de WhatsApp sale sin precio.
 *  - `precio_anterior_uyu` se muestra tachado SOLO si lo cargás vos. Nunca
 *    inventar un "antes".
 *  - Urgencia solo real: `fechaFin` y `stock` se muestran únicamente si
 *    están definidos. Pasada la `fechaFin`, la oferta desaparece sola.
 *  - Ficha olfativa: solo datos confirmados en una fuente (ver `fuentes`).
 *    Lo que no se pudo confirmar queda sin cargar, no se completa "a ojo".
 *  - Cambiá `id` cuando lances una oferta nueva: así el pop-up vuelve a
 *    aparecer también a quien cerró la anterior.
 */

export type PerfumeOferta = {
  /** Identificador estable (va en analítica como `data-wa-slug`). */
  id: string;
  marca: string;
  nombre: string;
  concentracion: string;
  volumen_ml: number;
  /** Precio de la oferta en pesos uruguayos. `null` = sin cargar todavía. */
  precio_uyu: number | null;
  /** Precio de referencia tachado. Solo si la tienda lo define. */
  precio_anterior_uyu?: number;
  /** Unidades disponibles. Solo se muestra si está definido. */
  stock?: number;
  imagen: { src: string; width: number; height: number; alt: string };
  /** 2–3 notas que se ven en la tarjeta (todas salen de `ficha.notas`). */
  notasClave: string[];
  /** Frase de venta corta. */
  frase: string;
  ficha: {
    lanzamiento?: number;
    perfumista?: string;
    familia?: string;
    notas: { salida: string[]; corazon: string[]; fondo: string[] };
    /** Ocasión / momento, solo si una fuente lo dice. */
    perfil?: string;
    duracion?: string;
    proyeccion?: string;
  };
  /** De dónde sale cada dato de la ficha (para revisarlo o actualizarlo). */
  fuentes: string[];
};

export type OfertaEspecial = {
  /** Cambialo en cada oferta nueva (ver arriba). */
  id: string;
  /** false = no se muestra nada (ni pop-up ni botón "Ver oferta"). */
  activa: boolean;
  etiqueta: string;
  titulo: string;
  subtitulo: string;
  /** Fecha de fin, formato "AAAA-MM-DD" (hora de Uruguay). Opcional. */
  fechaFin?: string;
  /** Segundos antes de abrir el pop-up solo. */
  retrasoSegundos: number;
  perfumes: PerfumeOferta[];
};

export const ofertaEspecial: OfertaEspecial = {
  id: "diseñador-2026-12",
  activa: true,
  etiqueta: "Oferta especial",
  titulo: "3 fragancias de diseñador",
  subtitulo: "Originales y sellados. Pedilos por WhatsApp y te lo enviamos a todo Uruguay.",
  // fechaFin: "2026-12-31",
  retrasoSegundos: 4,
  perfumes: [
    {
      id: "oferta-armani-stronger-with-you-powerfully",
      marca: "Emporio Armani",
      nombre: "Stronger With You Powerfully",
      concentracion: "EDP",
      volumen_ml: 100,
      precio_uyu: null,
      imagen: {
        src: "/ofertas/swy.webp",
        width: 1000,
        height: 966,
        alt: "Frasco de Emporio Armani Stronger With You Powerfully Eau de Parfum 100 ml, rojo intenso, junto a su caja negra",
      },
      notasClave: ["Cereza", "Lavanda", "Vainilla"],
      frase: "El Stronger With You de siempre, más intenso: cereza, lavanda y vainilla.",
      ficha: {
        lanzamiento: 2026,
        familia: "Fougère ambarada frutal",
        notas: {
          salida: ["Cereza", "Mandarina"],
          corazon: ["Lavanda"],
          fondo: ["Castaña", "Vainilla"],
        },
      },
      fuentes: [
        "https://nstperfume.com/2026/01/09/giorgio-armani-stronger-with-you-powerfully-stronger-with-you-spices-new-fragrances/",
        "https://www.theperfumeshop.com/armani/stronger-with-you-powerfully/eau-de-parfum-spray/p/74840EDPJU",
        "https://www.sephora.fr/p/stronger-with-you-powerfully---eau-de-parfum-fougere-ambree-fruitee-803698.html",
      ],
    },
    {
      id: "oferta-ralph-lauren-polo-blue-edp",
      marca: "Ralph Lauren",
      nombre: "Polo Blue",
      concentracion: "EDP",
      // ⚠️ Confirmar: el Polo Blue EDP se vende en 75 y 125 ml (no en 100).
      volumen_ml: 125,
      precio_uyu: null,
      imagen: {
        src: "/ofertas/polo-blue.webp",
        width: 474,
        height: 474,
        alt: "Frasco azul de Ralph Lauren Polo Blue Eau de Parfum con tapa plateada, junto a su caja azul",
      },
      notasClave: ["Bergamota", "Iris", "Vetiver"],
      frase: "Fresco y elegante: bergamota, iris y vetiver para usar de día y de noche.",
      ficha: {
        lanzamiento: 2016,
        perfumista: "Carlos Benaïm",
        familia: "Fougère amaderada",
        notas: {
          salida: ["Bergamota", "Cardamomo", "Notas marinas"],
          corazon: ["Iris", "Albahaca", "Salvia esclarea"],
          fondo: ["Vetiver", "Pachulí", "Maderas"],
        },
        perfil: "Para el día y la noche",
        duracion: "Moderada",
        proyeccion: "Moderada",
      },
      fuentes: [
        "https://fragplace.com/fragrances/39328/ralph-lauren/polo-blue-eau-de-parfum",
        "https://www.ozhairandbeauty.com/products/ralph-lauren-polo-blue-eau-de-parfum-75ml",
        "https://johnlewis.com/ralph-lauren-polo-blue-eau-de-parfum-75ml/p2465637",
      ],
    },
    {
      id: "oferta-carolina-herrera-212-men-nyc-parfum",
      marca: "Carolina Herrera",
      nombre: "212 Men NYC Parfum",
      concentracion: "EDP",
      volumen_ml: 100,
      precio_uyu: null,
      imagen: {
        src: "/ofertas/212-men-nyc.jpg",
        width: 2000,
        height: 2000,
        alt: "Frasco dorado acanalado de Carolina Herrera 212 Men NYC Parfum 100 ml junto a su caja dorada",
      },
      notasClave: ["Jengibre caramelizado", "Lavanda", "Vainilla"],
      frase: "El 212 de siempre en versión Parfum: jengibre, lavanda especiada y maderas con cuero.",
      ficha: {
        lanzamiento: 2026,
        familia: "Amaderada ambarada especiada",
        notas: {
          salida: ["Jengibre caramelizado", "Cardamomo"],
          corazon: ["Lavanda especiada", "Hojas de violeta"],
          fondo: ["Maderas con cuero", "Vainilla"],
        },
        perfil: "Noches y ocasiones especiales, y también el día a día",
        proyeccion: "Se nota sin ser invasiva (según la marca)",
      },
      fuentes: [
        "https://www.carolinaherrera.com/fr/en/p-fragrance/212-men-parfum",
        "https://www.carolinaherrera.com/uk/en/editorial/fragrance-212-men-parfum",
        "https://www.neo2.com/?p=712673",
      ],
    },
  ],
};

/** true si la oferta está activa y no venció (`fechaFin` incluida entera). */
export function ofertaVigente(oferta: OfertaEspecial, ahora = new Date()): boolean {
  if (!oferta.activa || oferta.perfumes.length === 0) return false;
  if (!oferta.fechaFin) return true;
  // Fin del día en Uruguay (UTC−3, sin horario de verano).
  return ahora.getTime() <= new Date(`${oferta.fechaFin}T23:59:59-03:00`).getTime();
}
