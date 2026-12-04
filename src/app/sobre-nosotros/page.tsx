import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import BotonPedidoWhatsApp from "@/components/BotonPedidoWhatsApp";
import { tienda } from "@/data/tienda";
import { linkWhatsApp, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sobre nosotros",
  description: `${site.nombre}: perfumes árabes y de diseñador 100% originales y sellados, con atención personalizada por WhatsApp y envíos a todo ${site.pais}.`,
  alternates: { canonical: "/sobre-nosotros" },
};

/*
 * Sobre nosotros (auditoría #18). Marca anónima: sin nombres ni fotos de
 * personas. Todo lo que dice esta página ya está publicado en el sitio
 * (originalidad, atención por WhatsApp, pagos, envíos, reseñas reales).
 * La historia de la marca sale de src/data/tienda.ts → historia, y si está
 * vacía la sección no se muestra.
 */

const VALORES = [
  {
    titulo: "Originales y sellados",
    texto:
      "Vendemos solo perfumes 100% originales: cada frasco llega en su caja y con el celofán de fábrica.",
  },
  {
    titulo: "Una persona del otro lado",
    texto:
      "Cada pedido se atiende por WhatsApp, con una persona que te asesora antes, durante y después de la compra.",
  },
  {
    titulo: "Todo claro antes de pagar",
    texto:
      "Te confirmamos disponibilidad, precio y tiempo de entrega antes de cerrar el pedido. La web no cobra ni te pide datos de tarjeta.",
  },
  {
    titulo: "Envíos a todo Uruguay",
    texto: "Coordinamos la entrega por agencia a todo el país.",
  },
  {
    titulo: "Opiniones reales",
    texto:
      "Solo publicamos reseñas de clientes que compraron, también las que no son de 5 estrellas.",
  },
] as const;

export default function SobreNosotros() {
  const hayHistoria = tienda.historia.length > 0;

  return (
    <>
      <Header />
      <main id="contenido" className="pt-[104px]">
        <section className="marco max-w-[72ch] py-14 md:py-20">
          <p className="kicker">Sobre nosotros</p>
          <h1 className="mt-2 font-display text-[length:var(--text-titulo)] leading-tight text-marfil">
            Perfumes originales, atendidos por personas
          </h1>
          <p className="mt-5 text-[1.05rem] leading-relaxed text-arena">
            {site.nombre} es una tienda online uruguaya de perfumes árabes y de
            diseñador. Vendemos frascos 100% originales y sellados, y cada
            pedido se cierra por WhatsApp, con atención personalizada.
          </p>
        </section>

        {hayHistoria && (
          <section className="border-y border-borde bg-carbon">
            <div className="marco max-w-[72ch] py-12 md:py-16">
              <h2 className="font-display text-[length:var(--text-medio)] text-marfil sm:text-[1.6rem]">
                Nuestra historia
              </h2>
              <div className="mt-4 space-y-4 leading-relaxed text-arena">
                {tienda.historia.map((parrafo) => (
                  <p key={parrafo}>{parrafo}</p>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="franja-top bg-carbon">
          <div className="marco py-14 md:py-20">
            <h2 className="font-display text-[length:var(--text-medio)] text-marfil sm:text-[1.6rem]">
              Cómo trabajamos
            </h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {VALORES.map((v) => (
                <li key={v.titulo} className="rounded-2xl border border-borde bg-noche p-6">
                  <h3 className="font-display text-[1.2rem] leading-snug text-marfil">{v.titulo}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-arena">{v.texto}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="marco max-w-[72ch] py-14 text-center md:py-20">
          <h2 className="font-display text-[length:var(--text-medio)] text-marfil sm:text-[1.6rem]">
            ¿Te ayudamos a elegir?
          </h2>
          <BotonPedidoWhatsApp
            href={linkWhatsApp("Hola! Quiero que me ayuden a elegir un perfume.")}
            origen="sobre-nosotros"
            className="mx-auto mt-6 w-full max-w-sm px-5 py-4"
          >
            Escribinos por WhatsApp
          </BotonPedidoWhatsApp>
          <p className="mt-4 text-sm text-arena">
            o{" "}
            <Link href="/catalogo" className="text-champan underline underline-offset-4 hover:text-oro-claro">
              mirá el catálogo completo
            </Link>
          </p>
        </section>
      </main>
    </>
  );
}
