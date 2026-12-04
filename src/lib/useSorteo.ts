"use client";

import { useEffect, useState } from "react";
import { estadoSorteo, type EstadoSorteo } from "@/data/sorteo";

/**
 * Estado del sorteo con la fecha REAL del visitante (hora de Montevideo).
 * Devuelve null en el servidor y en el primer render: las páginas son
 * estáticas (se generan al publicar), así que la fecha solo se puede mirar
 * en el navegador. Se recalcula cada hora por si la pestaña queda abierta.
 */
export function useSorteo(): EstadoSorteo | null {
  const [estado, setEstado] = useState<EstadoSorteo | null>(null);
  useEffect(() => {
    const actualizar = () => setEstado(estadoSorteo());
    actualizar();
    const id = window.setInterval(actualizar, 60 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);
  return estado;
}
