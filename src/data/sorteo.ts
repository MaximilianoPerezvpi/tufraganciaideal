/**
 * SORTEO DE NAVIDAD — acá se edita TODO (textos, premio, fechas, canal).
 * Los componentes no tienen datos escritos.
 *
 * Reglas:
 *  - Solo datos confirmados por el dueño. Un campo vacío ("") NO se muestra.
 *  - Fechas en formato AAAA-MM-DD, hora de Uruguay (America/Montevideo).
 *  - Estados (se calculan en el navegador con la fecha real):
 *      antes de `inicio`          → no se muestra nada
 *      `inicio` … `fin` (incl.)   → todo activo (cinta, sección, carrito)
 *      después de `fin`           → "Promo finalizada" (sin aviso en carrito)
 *      después de `fechaSorteo`   → se ocultan sección y cinta; /sorteo
 *                                   muestra `mensajeCierre`
 *  - `activo: false` apaga todo de inmediato.
 */

export type Sorteo = {
  activo: boolean;
  nombre: string;
  premio: { titulo: string; monto: number; detalle: string };
  /** Primer y último día de la promo (incluidos). */
  inicio: string;
  fin: string;
  /** Día del sorteo. "" = sin confirmar (no se muestra). */
  fechaSorteo: string;
  /** Cómo se anuncia el resultado. "" = sin confirmar (no se muestra). */
  anuncioGanador: string;
  /** Mensaje precargado del botón "Consultar por WhatsApp". */
  mensajeWhatsApp: string;
  /** Línea que se suma al pedido del carrito durante la promo. */
  lineaPedido: string;
  /** Texto de /sorteo una vez realizado el sorteo. */
  mensajeCierre: string;
  /** Flyer (imagen para compartir la página /sorteo). */
  imagen: { src: string; width: number; height: number; alt: string };
};

export const sorteo: Sorteo = {
  activo: true,
  nombre: "Sorteo de Navidad",
  premio: {
    titulo: "Voucher de compra",
    monto: 2500,
    detalle: "para tu regalo de Navidad",
  },
  inicio: "2026-12-05",
  fin: "2026-12-18",
  // ⚠️ Sin confirmar: el flyer dice "Sorteo: 20 de diciembre". Cargá "2026-12-20"
  // (u otra) cuando lo confirmes y aparece en la web.
  fechaSorteo: "",
  anuncioGanador: "",
  mensajeWhatsApp: "¡Hola! Quiero participar del Sorteo de Navidad.",
  lineaPedido: "Participo del Sorteo de Navidad.",
  mensajeCierre: "Sorteo realizado. ¡Gracias por participar!",
  imagen: {
    src: "/sorteo/sorteo-navidad.jpg",
    width: 1080,
    height: 1920,
    alt: "Flyer del Sorteo de Navidad de TuFragancia Ideal: comprá y participá por un voucher de compra de $2.500",
  },
};

// ── Fechas (todas en hora de Uruguay) ──────────────────────────────

/** Fecha de hoy en Montevideo, "AAAA-MM-DD". */
export function hoyMontevideo(ahora = new Date()): string {
  // en-CA da el formato AAAA-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Montevideo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ahora);
}

/** Días enteros entre dos fechas AAAA-MM-DD (b − a). */
function diasEntre(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

export type EstadoSorteo =
  | { fase: "oculto" }
  | { fase: "activo"; diasRestantes: number }
  | { fase: "finalizado" }
  | { fase: "realizado" };

/** Estado del sorteo para una fecha (por defecto, ahora). */
export function estadoSorteo(s: Sorteo = sorteo, ahora = new Date()): EstadoSorteo {
  if (!s.activo) return { fase: "oculto" };
  const hoy = hoyMontevideo(ahora);
  if (hoy < s.inicio) return { fase: "oculto" };
  if (hoy <= s.fin) return { fase: "activo", diasRestantes: diasEntre(hoy, s.fin) };
  if (s.fechaSorteo && hoy > s.fechaSorteo) return { fase: "realizado" };
  return { fase: "finalizado" };
}

/** "2026-12-20" → "20 de diciembre". */
export function fechaCorta(iso: string): string {
  return new Intl.DateTimeFormat("es-UY", {
    day: "numeric",
    month: "long",
    timeZone: "America/Montevideo",
  }).format(new Date(`${iso}T12:00:00-03:00`));
}

/** "Promo válida del 5 al 18 de diciembre" (misma lógica si cambia de mes). */
export function textoVigencia(s: Sorteo = sorteo): string {
  const [ini, fin] = [fechaCorta(s.inicio), fechaCorta(s.fin)];
  const mismoMes = s.inicio.slice(0, 7) === s.fin.slice(0, 7);
  return `Promo válida del ${mismoMes ? ini.split(" ")[0] : ini} al ${fin}`;
}

/** Frase de la mecánica, con el monto del premio (nunca desincronizada). */
export function textoMecanica(s: Sorteo = sorteo): string {
  const monto = new Intl.NumberFormat("es-UY").format(s.premio.monto);
  return `Con la compra de cualquier perfume participás por un voucher de $${monto}. ¡Cada perfume es una chance más!`;
}
