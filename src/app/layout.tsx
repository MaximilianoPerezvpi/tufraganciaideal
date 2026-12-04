import type { Metadata, Viewport } from "next";
import { Anton, DM_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { site } from "@/lib/site";
import BotonFlotanteWhatsApp from "@/components/BotonFlotanteWhatsApp";
import Footer from "@/components/Footer";
import Analytics from "@/components/Analytics";
import CartDrawer from "@/components/CartDrawer";
import OfertaEspecial from "@/components/OfertaEspecial";
import "./globals.css";

/* Anton para títulos (guía de marca): condensada y gruesa, se muestra en
   MAYÚSCULAS (ver .font-display en globals.css). Solo tiene peso 400. */
const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-anton",
});

/* DM Sans para interfaz y cuerpo: sans limpia y legible, con buenos números. */
const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-sans",
});

// Título y descripción para compartir (WhatsApp, redes): literales acá,
// a propósito, sin pasar por `site.descripcion` — ese texto lo usan otras
// páginas (JSON-LD, /catalogo) y no lo tocamos con este cambio puntual.
const TITULO_COMPARTIR =
  "TuFragancia Ideal | Perfumes Árabes y de Diseñador en Uruguay";
const DESCRIPCION_COMPARTIR =
  "Comprá perfumes originales en Uruguay: árabes y de diseñador, sellados. Consultá por WhatsApp y recibilo en Montevideo o en todo el país.";

export const metadata: Metadata = {
  // Un solo dominio para todo (canonical, OG, sitemap, JSON-LD): `site.url`.
  metadataBase: new URL(site.url),
  title: {
    default: TITULO_COMPARTIR,
    template: "%s | TuFragancia Ideal",
  },
  description: DESCRIPCION_COMPARTIR,
  keywords: [
    "comprar perfumes originales Uruguay",
    "perfumes árabes Uruguay",
    "perfumes de diseñador Uruguay",
    "perfumería online Uruguay",
    "perfumes originales Montevideo",
    "TuFragancia Ideal",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_UY",
    url: site.url,
    siteName: site.nombre,
    title: TITULO_COMPARTIR,
    description: DESCRIPCION_COMPARTIR,
    images: [{ url: "/hero-bg.png", width: 1024, height: 1536, alt: site.nombre }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO_COMPARTIR,
    description: DESCRIPCION_COMPARTIR,
    images: ["/hero-bg.png"],
  },
  robots: { index: true, follow: true },
  category: "shopping",
};

export const viewport: Viewport = {
  themeColor: "#143374",
  colorScheme: "light",
};

/* Datos estructurados: le dicen a Google que esto es una tienda real con
   ubicación y horarios. Es lo que habilita los resultados enriquecidos. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: site.nombre,
  description: site.descripcion,
  url: site.url,
  image: `${site.url}/og.jpg`,
  sameAs: [site.instagramUrl],
  address: {
    "@type": "PostalAddress",
    addressLocality: site.ciudad,
    addressCountry: "UY",
  },
  areaServed: { "@type": "Country", name: "Uruguay" },
  priceRange: "$$",
  currenciesAccepted: "UYU",
  paymentAccepted: "Transferencia bancaria, Efectivo, Mercado Pago (link de pago)",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-UY" className={`${anton.variable} ${dmSans.variable}`}>
      <body>
        {children}

        {/* Montados una sola vez acá (antes se repetían en cada página). */}
        <Footer />
        <BotonFlotanteWhatsApp />
        {/* Pop-up de oferta especial + botón "Ver oferta" (src/data/ofertaEspecial.ts). */}
        <OfertaEspecial />
        <Analytics />

        {/* Carrito de consulta: una sola instancia para todo el sitio. */}
        <CartDrawer />

        {/* Avisos al agregar al carrito, con la paleta del sitio. */}
        <Toaster
          // Arriba al centro: abajo a la derecha tapaba el botón flotante de WhatsApp.
          position="top-center"
          offset={{ top: 116 }}
          mobileOffset={{ top: 116 }}
          toastOptions={{
            style: {
              background: "var(--color-carbon)",
              color: "var(--color-marfil)",
              border: "1px solid var(--color-borde)",
            },
            descriptionClassName: "!text-arena",
          }}
          icons={{ success: "✓" }}
        />


        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
