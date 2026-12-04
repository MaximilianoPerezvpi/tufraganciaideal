"use client";

import Image from "next/image";
import Link from "next/link";
import { sorteo, fechaCorta, textoMecanica, textoVigencia, type EstadoSorteo } from "@/data/sorteo";
import { linkWhatsApp } from "@/lib/site";
import { useSorteo } from "@/lib/useSorteo";
import BotonPedidoWhatsApp from "./BotonPedidoWhatsApp";

/**
 * Sección del Sorteo de Navidad (home). Única sección en azul con franjas y
 * copos: el resto del sitio sigue blanco. Se muestra solo durante la promo
 * y hasta el sorteo (ver estados en src/data/sorteo.ts).
 */
export default function SorteoNavidad() {
  const estado = useSorteo();
  if (!estado || estado.fase === "oculto" || estado.fase === "realizado") return null;
  return (
    <section id="sorteo" aria-labelledby="sorteo-titulo" className="scroll-mt-28">
      <BloqueSorteo estado={estado} conLinkBases />
    </section>
  );
}

/** Bloque visual (también lo usa la página /sorteo). */
export function BloqueSorteo({
  estado,
  conLinkBases = false,
  comoH1 = false,
}: {
  estado: EstadoSorteo;
  conLinkBases?: boolean;
  comoH1?: boolean;
}) {
  const activo = estado.fase === "activo";
  const Titulo = comoH1 ? "h1" : "h2";

  return (
    <div className="tema-oscuro relative overflow-hidden bg-noche">
      {/* Franjas diagonales suaves (como el flyer) + copos muy sutiles. */}
      <div aria-hidden className="franjas absolute inset-0 opacity-60" />
      <Copos />

      <div className="marco relative py-14 md:py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <Image
            src="/marca/logo-tufraganciaideal.png"
            alt=""
            width={252}
            height={252}
            sizes="64px"
            className="h-14 w-14 rounded-full md:h-16 md:w-16"
          />
          <p className="mt-4 rounded-full bg-champan px-4 py-1.5 font-display text-base tracking-[0.12em] text-noche md:text-lg">
            {sorteo.nombre}
          </p>
          <Titulo
            id="sorteo-titulo"
            className="mt-3 font-display text-[length:var(--text-hero)] leading-[0.95] text-marfil"
          >
            {activo ? "Comprá y participá" : "Promo finalizada"}
          </Titulo>

          <TicketVoucher />

          {activo ? (
            <p className="mt-7 max-w-[40ch] text-[1.05rem] font-medium leading-relaxed text-marfil md:text-lg">
              {textoMecanica()}
            </p>
          ) : (
            <p className="mt-7 max-w-[40ch] text-[1.05rem] font-medium leading-relaxed text-marfil md:text-lg">
              {sorteo.fechaSorteo
                ? `La promo terminó. Sorteamos el ${fechaCorta(sorteo.fechaSorteo)}. ¡Gracias por participar!`
                : "La promo terminó. ¡Gracias por participar!"}
            </p>
          )}

          <ul className="mt-5 flex flex-wrap justify-center gap-2">
            {sorteo.fechaSorteo && (
              <li className="rounded-full bg-champan px-4 py-1.5 font-display text-[0.95rem] tracking-[0.06em] text-noche">
                Sorteo: {fechaCorta(sorteo.fechaSorteo)}
              </li>
            )}
            <li className="rounded-full border border-champan/50 px-4 py-1.5 text-sm text-arena">
              {textoVigencia()}
            </li>
            {activo && (
              <li className="rounded-full border border-champan/50 px-4 py-1.5 text-sm font-semibold text-marfil">
                {textoDiasRestantes(estado.diasRestantes)}
              </li>
            )}
          </ul>

          {activo && (
            <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
              <Link
                href="/catalogo"
                className="rounded-full bg-champan px-7 py-4 text-center font-bold text-noche transition-colors hover:bg-oro-claro"
              >
                Ver catálogo y participar
              </Link>
              <BotonPedidoWhatsApp
                href={linkWhatsApp(sorteo.mensajeWhatsApp)}
                origen="sorteo"
                className="px-7 py-4"
              >
                Consultar por WhatsApp
              </BotonPedidoWhatsApp>
            </div>
          )}

          {conLinkBases && (
            <Link
              href="/sorteo"
              className="mt-5 text-sm text-arena underline underline-offset-4 hover:text-marfil"
            >
              Ver bases del sorteo
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/** "Quedan N días" real, calculado desde la fecha de fin. */
function textoDiasRestantes(dias: number): string {
  if (dias <= 0) return "Último día de la promo";
  if (dias === 1) return "Termina mañana";
  return `Termina en ${dias} días`;
}

/** Ticket/voucher blanco con muescas laterales (HTML/CSS, no imagen). */
export function TicketVoucher() {
  const monto = new Intl.NumberFormat("es-UY").format(sorteo.premio.monto);
  return (
    <div className="relative mt-8 w-full max-w-xl">
      {/* Moño celeste arriba a la derecha. */}
      <svg
        aria-hidden
        viewBox="0 0 80 48"
        className="absolute -top-7 right-[18%] z-10 h-12 w-20 text-champan"
      >
        <path d="M40 22c-8-14-30-20-34-10s16 16 34 10Zm0 0c8-14 30-20 34-10s-16 16-34 10Z" fill="currentColor" opacity="0.9" />
        <path d="M37 24l-9 22 8-4 4 6 1-24M43 24l9 22-8-4-4 6-1-24" fill="currentColor" opacity="0.75" />
        <circle cx="40" cy="22" r="6" fill="currentColor" />
      </svg>

      <div className="relative flex overflow-hidden rounded-2xl bg-brand-white text-brand-navy shadow-[0_18px_40px_-20px_rgba(4,14,40,0.8)]">
        {/* Muescas: círculos del color del fondo a los costados. */}
        <span aria-hidden className="absolute -left-3.5 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full bg-noche" />
        <span aria-hidden className="absolute -right-3.5 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full bg-noche" />

        <div className="min-w-0 flex-1 py-6 pl-7 pr-3 text-left sm:px-10 sm:py-7">
          <p className="font-display text-lg tracking-[0.04em] sm:text-2xl">{sorteo.premio.titulo}</p>
          <p className="cifras font-display text-[3.1rem] leading-none sm:text-[5rem]">${monto}</p>
          <p className="mt-1 text-sm text-brand-slate sm:text-base">{sorteo.premio.detalle}</p>
        </div>
        <div
          aria-hidden
          className="flex w-[6.5rem] shrink-0 items-center justify-center border-l-2 border-dashed border-brand-sky py-4 pl-2 pr-5 text-center sm:w-36 sm:px-2"
        >
          <p className="font-display text-[0.85rem] leading-tight sm:text-xl">
            Tu
            <br />
            Fragancia
            <br />
            Ideal
          </p>
        </div>
      </div>
    </div>
  );
}

/** Copos de nieve decorativos, quietos y muy sutiles (sin animación). */
function Copos() {
  const copos = [
    { x: "6%", y: "12%", s: 28 },
    { x: "88%", y: "10%", s: 24 },
    { x: "92%", y: "44%", s: 30 },
    { x: "4%", y: "58%", s: 22 },
    { x: "80%", y: "82%", s: 20 },
    { x: "14%", y: "88%", s: 18 },
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {copos.map((c, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="absolute text-champan/30"
          style={{ left: c.x, top: c.y, width: c.s, height: c.s }}
        >
          <path
            d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M12 2l-2 2.5M12 2l2 2.5M12 22l-2-2.5M12 22l2-2.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      ))}
    </div>
  );
}
