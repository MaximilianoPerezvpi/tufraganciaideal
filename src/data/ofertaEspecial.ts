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
    /** Notas confirmadas cuya capa (salida/corazón/fondo) la fuente no indica. */
    notasSinNivel?: string[];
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
  titulo: "6 fragancias de diseñador",
  subtitulo: "Originales y sellados. Pedilos por WhatsApp y te lo enviamos a todo Uruguay.",
  // fechaFin: "2026-12-31",
  // 30 s (auditoría #25): antes eran 4 s. También abre al 2.º scroll.
  retrasoSegundos: 30,
  perfumes: [
    {
      id: "oferta-armani-stronger-with-you-powerfully",
      marca: "Emporio Armani",
      nombre: "Stronger With You Powerfully",
      concentracion: "EDP",
      volumen_ml: 100,
      precio_uyu: 4490,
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
      volumen_ml: 125,
      precio_uyu: 4990,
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
      precio_uyu: 5500,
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
    {
      id: "oferta-ysl-black-opium-glitter",
      marca: "Yves Saint Laurent",
      nombre: "Black Opium Glitter",
      concentracion: "EDP",
      volumen_ml: 90,
      precio_uyu: 5000,
      imagen: {
        src: "/ofertas/black-opium-glitter.webp",
        width: 1000,
        height: 712,
        alt: "Frasco plateado con brillos de Yves Saint Laurent Black Opium Eau de Parfum Glitter junto a su caja plateada",
      },
      notasClave: ["Café negro", "Flor de azahar", "Almizcle marshmallow"],
      frase: "El Black Opium de siempre con un giro goloso: café, flor de azahar y almizcle tipo marshmallow.",
      ficha: {
        lanzamiento: 2024,
        notas: {
          salida: ["Pera", "Mandarina verde", "Limón"],
          corazon: ["Flor de azahar"],
          fondo: ["Almizcle marshmallow", "Café negro", "Vainilla bourbon", "Pachulí"],
        },
        perfil: "Para la noche (según la marca)",
      },
      fuentes: [
        "https://www.yslbeauty.com/int/fragrance/feminine-fragrance/black-opium/black-opium-eau-de-parfum-glitter/WW-51333YSL.html",
        "https://www.theperfumeshop.com/yves-saint-laurent/black-opium-glitter/eau-de-parfum-spray/p/33430EDPJU",
        "https://www.selfridges.com/GB/en/product/yves-saint-laurentblack-opium-glitter-eau-de-parfum-50ml_R04430494",
        "https://www.tendance-parfums.com/en/black-opium-glitter.html",
      ],
    },
    {
      id: "oferta-jpg-scandal-pour-homme-absolu",
      marca: "Jean Paul Gaultier",
      nombre: "Scandal Absolu",
      concentracion: "Parfum Concentré",
      volumen_ml: 100,
      precio_uyu: 6000,
      imagen: {
        src: "/ofertas/scandal-absolu.webp",
        width: 474,
        height: 474,
        alt: "Frasco dorado de Jean Paul Gaultier Scandal Pour Homme Absolu Parfum Concentré con tapa en forma de corona, junto a su caja roja",
      },
      notasClave: ["Castaña", "Sándalo", "Ciruela mirabel"],
      frase: "La versión más intensa de Scandal para él: castaña golosa, sándalo y ciruela mirabel.",
      ficha: {
        familia: "Amaderada gourmand",
        // La marca nombra las tres notas sin asignarles capa; solo describe
        // la ciruela mirabel "en el corazón".
        notas: { salida: [], corazon: ["Ciruela mirabel"], fondo: [] },
        notasSinNivel: ["Castaña", "Sándalo"],
        perfil: "Para la noche (según la marca)",
      },
      fuentes: [
        "https://www.jeanpaulgaultier.com/uk/en/fragrances/range-scandal-pour-homme/scandal-pour-homme-absolu-parfum-concentre",
      ],
    },
    {
      id: "oferta-carolina-herrera-bad-boy-le-parfum",
      marca: "Carolina Herrera",
      nombre: "Bad Boy Le Parfum",
      concentracion: "EDP",
      volumen_ml: 50,
      precio_uyu: 3700,
      imagen: {
        src: "/ofertas/bad-boy-le-parfum.webp",
        width: 700,
        height: 700,
        alt: "Frasco negro mate con forma de rayo de Carolina Herrera Bad Boy Le Parfum junto a su caja negra y dorada",
      },
      notasClave: ["Pomelo", "Pimienta negra", "Cuero"],
      frase: "El Bad Boy más intenso: pomelo, pimienta negra y cuero, pensado para la noche.",
      ficha: {
        lanzamiento: 2021,
        familia: "Aromática amaderada ambarada",
        notas: {
          salida: ["Acorde de cáñamo", "Pomelo"],
          corazon: ["Salvia", "Geranio", "Pimienta negra"],
          fondo: ["Cuero", "Vetiver"],
        },
        perfil: "Para la noche (según la marca)",
      },
      fuentes: [
        "https://www.carolinaherrera.com/br/en/p-fragrance/badboy-leparfum",
        "https://www.parfumo.com/Perfumes/Carolina_Herrera/bad-boy-le-parfum",
        "https://www.boots.com/carolina-herrera-bad-boy",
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
