import {
  productos,
  imagenUrl,
  type Producto,
} from "@/data/productos";
import { site } from "@/lib/site";
import { calificacionDe, resenasDe } from "@/lib/resenas";
import { nombreConPresentacion } from "@/lib/presentacion";

/**
 * Datos estructurados del catálogo (schema.org/ItemList + Product).
 *
 * Es lo que le permite a Google mostrar el precio directo en el
 * resultado de búsqueda. Se genera solo a partir de `productos.ts`: si agregás
 * un perfume, acá aparece sin tocar nada.
 */

// Sin `availability`: la web no publica el estado del inventario (ni a
// clientes ni a Google). Afirmar InStock sin confirmarlo sería falso.
function oferta(p: Producto, url = `${site.url}/catalogo`) {
  return {
    "@type": "Offer",
    priceCurrency: "UYU",
    price: p.precio_uyu,
    itemCondition: "https://schema.org/NewCondition",
    url,
    areaServed: { "@type": "Country", name: "Uruguay" },
    seller: { "@type": "Organization", name: site.nombre },
  };
}

export function catalogoJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Perfumes originales en Uruguay — ${site.nombre}`,
    numberOfItems: productos.length,
    itemListElement: productos.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Product",
        name: nombreConPresentacion(p),
        brand: { "@type": "Brand", name: p.casa },
        category: "Perfume",
        description: p.descripcion,
        image: `${site.url}${imagenUrl(p)}`,
        size: p.volumen_ml ? `${p.volumen_ml} ml` : undefined,
        offers: oferta(p),
      },
    })),
  };
}

/**
 * Reseñas y promedio para Google. Solo existen si hay reseñas reales en
 * `resenas.ts`: sin ellas no se agrega nada (nunca mandar valores inventados,
 * Google lo penaliza).
 */
function calificacionJsonLd(p: Producto) {
  const calificacion = calificacionDe(p);
  if (!calificacion) return {};
  return {
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: calificacion.estrellas,
      reviewCount: calificacion.resenas,
      bestRating: 5,
      worstRating: 1,
    },
    review: resenasDe(p.slug).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.nombre },
      datePublished: r.fecha,
      reviewBody: r.texto,
      reviewRating: { "@type": "Rating", ratingValue: r.estrellas, bestRating: 5 },
    })),
  };
}

/** Datos estructurados de un producto individual, para /producto/[slug]. */
export function productoJsonLd(p: Producto) {
  const url = `${site.url}/producto/${p.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: nombreConPresentacion(p),
    brand: { "@type": "Brand", name: p.casa },
    category: "Perfume",
    description: p.descripcion,
    image: `${site.url}${imagenUrl(p)}`,
    size: p.volumen_ml ? `${p.volumen_ml} ml` : undefined,
    url,
    offers: oferta(p, url),
    ...calificacionJsonLd(p),
  };
}
