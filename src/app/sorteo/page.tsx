import type { Metadata } from "next";
import Header from "@/components/Header";
import EstadoPaginaSorteo from "@/components/EstadoPaginaSorteo";
import { sorteo, fechaCorta, textoVigencia } from "@/data/sorteo";
import { linkWhatsApp, site } from "@/lib/site";

const montoTexto = new Intl.NumberFormat("es-UY").format(sorteo.premio.monto);
const anio = sorteo.fin.slice(0, 4);

export const metadata: Metadata = {
  title: sorteo.nombre,
  description: `${sorteo.nombre} de ${site.nombre}: con la compra de cualquier perfume participás por un ${sorteo.premio.titulo.toLowerCase()} de $${montoTexto}. ${textoVigencia()} de ${anio}.`,
  alternates: { canonical: "/sorteo" },
  openGraph: {
    title: `${sorteo.nombre} | ${site.nombre}`,
    images: [{ url: sorteo.imagen.src, width: sorteo.imagen.width, height: sorteo.imagen.height, alt: sorteo.imagen.alt }],
  },
  twitter: { card: "summary_large_image", images: [sorteo.imagen.src] },
};

/*
 * /sorteo — flyer en formato web + bases. Las bases salen SOLO de datos
 * confirmados en src/data/sorteo.ts: lo que está vacío no se publica.
 * El bloque de arriba (estado por fecha) se calcula en el navegador.
 */
export default function PaginaSorteo() {
  const bases: { titulo: string; texto: React.ReactNode }[] = [
    {
      titulo: "Premio",
      texto: `Un ${sorteo.premio.titulo.toLowerCase()} de $${montoTexto}, ${sorteo.premio.detalle}.`,
    },
    {
      titulo: "Cómo se participa",
      texto: `Con la compra de cualquier perfume en ${site.nombre} durante la promo. Cada perfume comprado es una chance más.`,
    },
    { titulo: "Vigencia de la promo", texto: `${textoVigencia()} de ${anio} (hora de Uruguay).` },
  ];
  if (sorteo.fechaSorteo) {
    bases.push({ titulo: "Fecha del sorteo", texto: `${fechaCorta(sorteo.fechaSorteo)} de ${sorteo.fechaSorteo.slice(0, 4)}.` });
  }
  if (sorteo.anuncioGanador) {
    bases.push({ titulo: "Anuncio del resultado", texto: sorteo.anuncioGanador });
  }
  bases.push({
    titulo: "Consultas",
    texto: (
      <>
        Por WhatsApp:{" "}
        <a
          href={linkWhatsApp(sorteo.mensajeWhatsApp)}
          target="_blank"
          rel="noopener noreferrer"
          data-wa-origen="sorteo-bases"
          className="text-champan underline underline-offset-4 hover:text-oro-claro"
        >
          escribinos acá
        </a>
        .
      </>
    ),
  });

  return (
    <>
      <Header />
      <main id="contenido" className="pt-[104px]">
        <EstadoPaginaSorteo />

        <section className="marco max-w-[68ch] py-14 md:py-20">
          <p className="kicker">{sorteo.nombre}</p>
          <h2 className="mt-2 font-display text-[length:var(--text-titulo)] leading-tight text-marfil">
            Bases y condiciones
          </h2>
          <dl className="mt-8 divide-y divide-borde border-y border-borde">
            {bases.map((b) => (
              <div key={b.titulo} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
                <dt className="font-semibold text-marfil">{b.titulo}</dt>
                <dd className="leading-relaxed text-arena">{b.texto}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </>
  );
}
