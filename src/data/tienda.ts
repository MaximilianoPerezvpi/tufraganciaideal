/**
 * DATOS DE LA TIENDA que solo puede completar el dueño.
 *
 * Todo lo que está vacío NO se muestra en la web: no hay textos de relleno
 * ni datos inventados. Completá un campo, hacé commit y aparece solo.
 * (Auditoría de conversión, 2026-12 — ver AUDITORIA.md.)
 */

export type DatosTienda = {
  costoEnvio: string;
  empresa: { razonSocial: string; rut: string; ubicacion: string; telefono: string };
  historia: string[];
};

export const tienda: DatosTienda = {
  /**
   * Costo o regla de envío, tal cual querés que se lea junto al botón de
   * compra. Ej.: "Envío al interior por DAC: $ 250" o "Envío gratis desde
   * $ 5.000". Vacío = se muestra solo lo que ya está definido: "el costo
   * depende de tu departamento y te lo confirmamos antes de pagar".
   */
  costoEnvio: "",

  /**
   * Datos de la empresa para el footer. La marca es anónima: cargá SOLO lo
   * que quieras mostrar. Lo vacío no aparece.
   */
  empresa: {
    razonSocial: "",
    rut: "",
    /** Ciudad o dirección pública (ej. "Colonia, Uruguay"). */
    ubicacion: "",
    /** Teléfono visible en el footer (ej. "097 443 176"). */
    telefono: "",
  },

  /**
   * "Sobre nosotros" → historia de la marca, en párrafos. Sin nombres ni
   * fotos de personas. Vacío = la sección "Nuestra historia" no se muestra
   * (la página igual muestra cómo trabajamos y nuestros valores).
   */
  historia: [],
};

/**
 * Fotos extra por perfume (caja/sellado, detalle, escala), además de la
 * principal de productos.ts. Clave = slug del perfume. Subí los archivos a
 * /public/productos/ y listalos acá. Sin entrada = solo la foto principal.
 *
 * Ejemplo:
 *   "lattafa-khamrah": ["/productos/lattafa-khamrah-caja.webp"],
 */
export const fotosExtra: Record<string, string[]> = {};
