"use client";

import { sorteo, fechaCorta } from "@/data/sorteo";
import { useSorteo } from "@/lib/useSorteo";
import { BloqueSorteo } from "./SorteoNavidad";

/**
 * Cabecera de /sorteo según la fecha real (hora de Montevideo):
 * antes de la promo → aviso de inicio; durante → flyer web activo;
 * después del fin → "promo finalizada"; después del sorteo → mensaje de
 * cierre configurable (src/data/sorteo.ts → mensajeCierre).
 */
export default function EstadoPaginaSorteo() {
  const estado = useSorteo();

  // Reserva el alto mínimo mientras se calcula la fecha (evita saltos).
  if (!estado) return <div aria-hidden className="tema-oscuro min-h-[60vh] bg-noche" />;

  if (estado.fase === "activo" || estado.fase === "finalizado") {
    return <BloqueSorteo estado={estado} comoH1 />;
  }

  const texto =
    estado.fase === "realizado" ? sorteo.mensajeCierre : `La promo arranca el ${fechaCorta(sorteo.inicio)}.`;

  return (
    <div className="tema-oscuro franjas bg-noche">
      <div className="marco py-16 text-center md:py-24">
        <p className="kicker">{sorteo.nombre}</p>
        <h1 className="mt-3 font-display text-[length:var(--text-titulo)] leading-tight text-marfil">{texto}</h1>
      </div>
    </div>
  );
}
