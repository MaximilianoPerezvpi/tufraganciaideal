import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import DetalleProducto from "@/components/DetalleProducto";
import {
  buscarProducto,
  imagenUrl,
  productos,
  type Producto,
} from "@/data/productos";
import { productoJsonLd } from "@/lib/jsonld";
import { precio } from "@/lib/format";
import { nombreConPresentacion } from "@/lib/presentacion";

type Parametros = { params: Promise<{ slug: string }> };

/** Prerenderiza una página estática por cada perfume del catálogo. */
export function generateStaticParams() {
  return productos.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: Parametros): Promise<Metadata> {
  const { slug } = await params;
  const producto = buscarProducto(slug);
  if (!producto) return {};

  const titulo = nombreConPresentacion(producto);
  // Foto propia (cuadrada) o el OG del sitio (1200×630) si todavía no la subiste.
  const imagen = producto.imagen
    ? { url: producto.imagen, width: 1000, height: 1000, alt: titulo }
    : { url: imagenUrl(producto), width: 1200, height: 630, alt: titulo };

  // Descripción para Google / redes: precio real, sin revelar inventario.
  const descripcion = `${producto.descripcion} ${precio(producto.precio_uyu)}. Consultalo por WhatsApp, envíos a todo Uruguay.`;

  return {
    // "Lattafa Khamrah EDP 100 ml · Original en Uruguay | TuFragancia Ideal"
    title: `${titulo} · Original en Uruguay`,
    description: descripcion,
    alternates: { canonical: `/producto/${producto.slug}` },
    openGraph: {
      type: "website",
      title: titulo,
      description: descripcion,
      images: [imagen],
    },
    twitter: {
      card: "summary_large_image",
      title: titulo,
      description: descripcion,
      images: [imagen.url],
    },
  };
}

/** Misma marca primero; si faltan para llegar a 4, completa con la misma categoría. */
function relacionadosDe(producto: Producto): Producto[] {
  const mismaMarca = productos.filter(
    (p) => p.slug !== producto.slug && p.casa === producto.casa,
  );
  const mismaCategoria = productos.filter(
    (p) =>
      p.slug !== producto.slug &&
      p.casa !== producto.casa &&
      p.categoria === producto.categoria,
  );
  return [...mismaMarca, ...mismaCategoria].slice(0, 4);
}

export default async function PaginaProducto({ params }: Parametros) {
  const { slug } = await params;
  const producto = buscarProducto(slug);
  if (!producto) notFound();

  const relacionados = relacionadosDe(producto);

  return (
    <>
      <Header />
      <main id="contenido" className="pt-[104px]">
        <DetalleProducto producto={producto} relacionados={relacionados} />
      </main>


      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productoJsonLd(producto)),
        }}
      />
    </>
  );
}
