# Auditoría de conversión — TuFragancia Ideal

Fecha: 2026-12-04 · Rama: `auditoria-conversion` (sale de `mas-blanco`, que todavía no está aprobada ni en `main`).
Leyenda: ✅ Cumple · ❌ No cumple · ⚠️ Parcial · ➖ No aplica · ❓ Necesita dato tuyo

## Paso 0 — Cómo funciona hoy
- **Stack:** Next.js 15 (App Router) + React 19 + Tailwind v4, framer-motion, zustand (carrito), sonner. Deploy en Vercel desde `main`.
- **Flujo de compra:** NO hay checkout ni pagos en la web. Cada perfume tiene **"Consultar por WhatsApp"** (wa.me con mensaje armado: nombre + precio) y, como secundario, **"Agregar al carrito"**: el carrito (localStorage, tope 10) solo arma UN mensaje de WhatsApp con varios perfumes. El pago se coordina por WhatsApp (transferencia, efectivo, link de Mercado Pago).
- **Datos:** `src/data/productos.ts` (226 perfumes, generado por `scripts/gen-productos.mjs`), `src/data/ofertaEspecial.ts` (pop-up), `src/data/resenas.ts` (reseñas reales: hoy 0).
- **Header** `src/components/Header.tsx` · **Footer** `src/components/Footer.tsx` · **Pop-up** `OfertaEspecial.tsx` + `OfertaModal.tsx` + `Modal.tsx` · **Ficha** `DetalleProducto.tsx` · **Catálogo** `Catalogo.tsx`.

## Paso 1 — Estado inicial (antes)

| # | Punto | Estado | Evidencia |
|---|---|---|---|
| 01 | Se entiende qué vendo en 5 s | ⚠️ | `Hero.tsx`: el H1 es "Elegancia que deja huella" (frase sin información). Lo concreto ("perfumes árabes y de diseñador 100% originales… envíos sellados") está en el subtítulo y en el badge chico. |
| 02 | Categorías visibles en el menú | ⚠️ | `site.ts → navegacion`: Catálogo, Mayoristas, Originales, Envíos y pagos. Las categorías **Árabes / Diseñador** (páginas `/perfumes-arabes`, `/perfumes-de-disenador`) no están en el menú; solo como filtros dentro del catálogo y en la sección "Explorá por categoría" del home. En mobile el menú es hamburguesa. |
| 03 | Prueba social en el home | ❓ | `Testimonios.tsx` lee `src/data/resenas.ts` (vacío): muestra garantías + "¿Ya compraste? Dejá tu opinión". No hay reseñas, fotos ni contador reales. El componente ya está listo para mostrarlas cuando cargues reseñas reales. |
| 04 | WhatsApp visible y bien formado | ✅ | `site.ts`: `whatsapp: "59897443176"` → `https://wa.me/59897443176?text=…` con mensaje precargado en todos los botones. Botón flotante en todas las páginas (en la ficha mobile lo reemplaza la barra fija de compra). |
| 05 | Banner con oferta/beneficio concreto | ⚠️ | Barra superior: "Envíos a todo Uruguay · 100% Originales Sellados · Pedidos por WhatsApp" y puntos de confianza en el hero (beneficios concretos ✔). La oferta vigente (pop-up "3 fragancias de diseñador") no tiene acceso desde el hero, solo el botón flotante "Ver oferta". |
| 06 | Varias fotos por ficha | ❌ ❓ | `Producto.imagen` es UNA foto. 224 de 226 perfumes tienen 1 foto (2 usan el placeholder). No hay fotos de caja/sellado, detalle ni escala: no se inventan. |
| 07 | Descripción escaneable | ⚠️ | Pirámide olfativa separada en Salida/Corazón/Fondo ✔ (38 perfumes con notas verificadas; el resto invita a consultar). Pero "Cómo se compra" es un párrafo largo y el aviso "¿Te interesa…?" es otro bloque de texto antes del botón. |
| 08 | Tamaño en ml bien visible | ⚠️ | El ml aparece chico y gris ("EDP · 100 ml", `text-sm text-arena`) debajo del nombre. Hay un solo formato por perfume (frasco sellado; sin decants ni testers), así que no hace falta selector. |
| 09 | Reseñas o mecanismo | ✅ ❓ | Mecanismo real: `/opinar` y el formulario de cada ficha mandan la reseña por WhatsApp; vos la cargás en `resenas.ts` (sin reseñas falsas). Ya existe un mensaje sugerido para pedirla post-compra (comentario en `resenas.ts`). Hoy 0 reseñas publicadas. |
| 10 | Envío visible antes de comprar | ⚠️ ❓ | En la ficha: insignia "Envío a todo Uruguay" y "Cómo se compra" (abajo del botón). El costo no está definido en el sitio: "el costo depende de tu departamento y te lo confirmamos por WhatsApp". Nada de envío pegado al botón de compra. |
| 11 | No obliga a crear cuenta | ✅ | No existen cuentas: se consulta directo por WhatsApp. |
| 12 | Máx. 3 pasos | ✅ | Flujo de 1 paso en la web (botón → WhatsApp con el pedido armado). El carrito es opcional. |
| 13 | Carrito abandonado | ➖ | No hay backend, emails ni datos del cliente antes de que escriba por WhatsApp. Alternativa realista (no implementada): si alguien escribe y no cierra, mensaje de seguimiento manual por WhatsApp a las 24–48 h (plantilla en el informe). |
| 14 | Envío no aparece recién al final | ⚠️ ❓ | No hay "último paso". El sitio avisa que el costo se confirma antes de pagar, pero no lo muestra en ningún lado porque no hay tarifa publicada. |
| 15 | Más de un medio de pago, claro | ✅ | Transferencia bancaria, efectivo y link de Mercado Pago: en footer (chips), sección Envíos y pagos, ficha ("Cómo se compra") y FAQ. |
| 16 | Política de cambios/devoluciones visible | ⚠️ ❓ | Existe en `/terminos-y-condiciones` §5 ("7 días para devolver un frasco sin abrir; si no llega en condiciones, la devolución corre por nuestra cuenta"), en el FAQ del footer y en la sección Originales. No hay link directo "Cambios y devoluciones" en el footer ni mención en la ficha. En `Originales.tsx` hay un TODO: "ajustá el plazo de devolución al que realmente vayas a sostener" → confirmar. |
| 17 | Datos de la empresa en el footer | ❓ | El footer solo dice "Perfumes originales sellados. Montevideo, Uruguay." Sin razón social, RUT, dirección ni teléfono visible (el WhatsApp sí). Marca anónima: necesito saber qué querés mostrar. Ojo: dice **Montevideo** y vos sos de Colonia. |
| 18 | "Sobre nosotros" | ❌ | No existe la página ni la sección. |
| 19 | Badges de seguridad y medios de pago | ⚠️ | Medios de pago en el footer ✔ (solo texto). No hay ningún indicador de seguridad. Los reales serían: conexión HTTPS y "la web no pide datos de tarjeta" (es verdad: no hay pagos en el sitio). |
| 20 | Instagram del footer | ✅ ❓ | `https://www.instagram.com/tufraganciaidealuy/` bien formado, abre en pestaña nueva, responde 200. Instagram no deja confirmar desde afuera que la cuenta sea la tuya y esté activa → confirmalo. |
| 21 | Rendimiento mobile | ⚠️ | Fotos de producto en WebP (224) + `next/image` con AVIF/WebP, `sizes`, lazy y dimensiones ✔. Analítica solo carga si hay IDs. **Lighthouse mobile (local, antes):** home 58–62 (LCP 3,4–3,5 s, TBT 2,2–4,5 s); ficha 83 (LCP 3,3 s, TBT 350 ms). Producción: 64–65. Gran parte del TBT es trabajo de pintado ("Unattributable") que coincide con muchos `backdrop-filter` (blur) sobre fotos. Las fuentes del hero (`hero-bg.png`, `luxury-banner.png`) pesan 2,3 y 2,4 MB en PNG (next/image las convierte, pero el original es pesado). |
| 22 | Botón de compra visible en mobile | ✅ | `DetalleProducto.tsx`: barra fija inferior (solo mobile) con nombre, precio y "Consultar por WhatsApp" mientras el botón principal no está en pantalla. |
| 23 | Filtros, búsqueda y orden en mobile | ✅ | `Catalogo.tsx`: categorías en chips, buscador, botón "Filtros (n)" que despliega género/familia/marca/precio y selector de orden. |
| 24 | Zoom / lightbox de imágenes | ❌ | La foto de la ficha no se puede ampliar. |
| 25 | Pop-up de ofertas no invasivo | ❌ | `ofertaEspecial.ts → retrasoSegundos: 4`: se abre a los 4 s. En 375 px ocupa ~95% de la pantalla (`max-h-[90vh]`). El botón de cerrar (×, 36 px, con borde) se ve bien. |

**Puntaje inicial:** 8 ✅ de 25 (04, 09, 11, 12, 15, 20, 22, 23) · 10 ⚠️ · 4 ❌ · 1 ➖ · 2 ❓ puros (03, 17).

## Paso 2 — Prioridad (impacto / esfuerzo)
1. **#01 Hero claro** (alto / bajo) · **#02 Categorías en el menú** (alto / bajo) · **#05 Acceso a la oferta desde el hero** (medio / bajo)
2. **#10 + #16 Envío y devoluciones junto al botón de compra** (alto / bajo) · **#08 ml visible** (medio / bajo) · **#07 "Cómo se compra" en pasos** (bajo / bajo) · **#24 Lightbox** (medio / medio)
3. **#18 Sobre nosotros** (medio / medio) · **#19 Indicadores de seguridad reales** (bajo / bajo) · **#16 link en footer**
4. **#25 Pop-up a los 30 s o 2.º scroll y más chico en mobile** (alto / bajo) · **#21 Rendimiento** (medio / medio)

## Paso 4 — Estado final (antes → después)

| # | Punto | Antes → Después | Qué se hizo |
|---|---|---|---|
| 01 | Qué vendo en 5 s | ⚠️ → ✅ | H1 "Perfumes originales y sellados"; "Elegancia que deja huella" queda como bajada (`Hero.tsx`). |
| 02 | Categorías en el menú | ⚠️ → ✅ | "Árabes" y "Diseñador" en la navegación (`site.ts`): header desktop, menú mobile y footer. Header compactado para que entre en 1280 px. |
| 03 | Prueba social | ❓ → ❓ | Sin cambios: el home ya muestra reseñas reales apenas se carguen en `resenas.ts`. No se inventó nada. |
| 04 | WhatsApp | ✅ → ✅ | — |
| 05 | Banner con oferta/beneficio | ⚠️ → ✅ | Chip "Oferta especial: 3 fragancias de diseñador →" en el hero, solo si la oferta está vigente; abre el mismo pop-up (texto tomado de `ofertaEspecial.ts`). |
| 06 | Varias fotos | ❌ → ❓ | Galería lista (`GaleriaProducto.tsx`): miniaturas + lightbox apenas cargues fotos en `src/data/tienda.ts → fotosExtra`. Sin fotos nuevas se ve igual que antes. |
| 07 | Descripción escaneable | ⚠️ → ✅ | "Cómo se compra" pasó de párrafo a 3 pasos numerados (mismo texto). La pirámide ya estaba separada. |
| 08 | ml visible | ⚠️ → ✅ | Pastilla "EDP · 100 ml" destacada bajo el nombre. Formato único por perfume (no hay decants/testers). |
| 09 | Reseñas | ✅ → ✅ | Mecanismo existente. Falta material real (ver "Necesito de vos"). |
| 10 | Envío antes de comprar | ⚠️ → ✅ | Bajo el botón de compra: "Envío a todo Uruguay. El costo depende de tu departamento y te lo confirmamos antes de que pagues." Si cargás `tienda.costoEnvio`, se reemplaza por tu tarifa. |
| 11 | Sin cuenta | ✅ → ✅ | — |
| 12 | Pasos | ✅ → ✅ | — |
| 13 | Carrito abandonado | ➖ → ➖ | Propuesta (no implementada): si alguien manda el pedido por WhatsApp y no cierra, a las 24–48 h: "¡Hola! ¿Pudiste ver lo del {perfume}? Si querés te lo reservamos y coordinamos el envío. Cualquier duda, acá estamos." |
| 14 | Costo de envío no al final | ⚠️ → ❓ | Ya se avisa antes de pagar (junto al botón), pero no hay tarifa publicada: depende de tu dato. |
| 15 | Medios de pago | ✅ → ✅ | Además ahora junto al botón de la ficha. |
| 16 | Devoluciones visibles | ⚠️ → ✅ | Link "Cambios y devoluciones" en el footer (→ `/terminos-y-condiciones#devoluciones`) y línea "7 días para devolverlo sin abrir · Ver política" en la ficha. Es la política que ya estaba publicada; confirmala (ver abajo). |
| 17 | Datos de empresa | ❓ → ❓ | Espacio listo en el footer, alimentado por `tienda.empresa`; vacío = no se muestra. |
| 18 | Sobre nosotros | ❌ → ✅ | Nueva `/sobre-nosotros` (footer + sitemap): qué somos y cómo trabajamos, solo con hechos ya publicados; sin personas. "Nuestra historia" aparece si cargás `tienda.historia`. |
| 19 | Seguridad y pagos en footer | ⚠️ → ✅ | Bloque "Compra segura": HTTPS, "La web no pide datos de tarjeta", "Pagás recién cuando confirmamos tu pedido" (todo verificable). |
| 20 | Instagram | ✅ → ✅ | Confirmá que la cuenta es la correcta. |
| 21 | Rendimiento mobile | ⚠️ → ⚠️ | Se quitaron los `backdrop-filter` permanentes (header y badges sobre fotos). Lighthouse mobile local (muy variable en este equipo): **home 58–62 → 63–64** (TBT 2,2–4,5 s → 1,5–1,9 s, LCP ≈3,4 s igual); **ficha 83 (1 corrida) → 60/86/73** (3 corridas, ruido; sin cambios de JS relevantes). Queda: LCP del hero (foto de fondo) y el JSON-LD de 226 productos embebido en el HTML del home (440 KB). |
| 22 | CTA visible en mobile | ✅ → ✅ | — |
| 23 | Filtros/orden mobile | ✅ → ✅ | — |
| 24 | Zoom de imagen | ❌ → ✅ | Tocar la foto abre un diálogo accesible (nombre accesible, foco en "Cerrar", Escape y tocar afuera cierran). |
| 25 | Pop-up no invasivo | ❌ → ✅ | Abre a los 30 s o al 2.º scroll (antes 4 s); en 375 px ocupa 78% del alto (antes ~95%); la × queda visible aunque se scrollee el panel. Probado en navegador. Contenido, estilo y precios sin cambios. |

**Puntaje final:** **19 ✅ de 25** (de 24 aplicables) · 1 ⚠️ (#21) · 4 ❓ (#03, #06, #14, #17) · 1 ➖ (#13). Antes: 8 ✅.

## Necesito de vos
1. **#03 / #09 Prueba social:** ¿tenés reseñas, capturas de WhatsApp o fotos de clientes reales que autoricen publicar? Se cargan en `src/data/resenas.ts`.
2. **#06 Fotos:** ¿podés sacar fotos extra (caja con celofán, detalle, frasco en mano) al menos de los más vendidos? Se listan en `src/data/tienda.ts → fotosExtra`.
3. **#10 / #14 Envío:** ¿hay un costo fijo, por departamento o envío gratis desde cierto monto? → `tienda.costoEnvio`.
4. **#16 Devoluciones:** ¿confirmás "7 días desde que lo recibís para devolver el frasco sin abrir; si llega dañado, la devolución y el envío corren por nuestra cuenta"? (en `Originales.tsx` había un TODO pidiendo confirmarlo).
5. **#17 Empresa:** ¿qué querés mostrar (razón social, RUT, ciudad, teléfono)? El sitio dice **Montevideo** (`site.ciudad`) y vos sos de Colonia: ¿lo cambio?
6. **#18 Historia (opcional):** ¿desde cuándo venden, desde dónde y por qué arrancaron? Sin nombres. → `tienda.historia`.
7. **#20 Instagram:** ¿@tufraganciaidealuy es la cuenta correcta y está activa?

## Lo que quedó afuera (y por qué)
- **Prueba social, fotos extra, tarifa de envío, datos de empresa e historia:** dependen de datos reales tuyos (regla: no inventar). Todo quedó preparado y oculto mientras esté vacío.
- **Carrito abandonado (#13):** sin backend ni datos del cliente; solo propuesta.
- **Rendimiento (#21), resto:** sacar el JSON-LD del catálogo del home o cambiar la foto del hero afecta SEO/contenido: lo dejo a tu decisión.
- **Lint:** el proyecto no tiene ESLint configurado; se verificó con `next build` (tipos) sin errores.

## Respuestas del dueño (2026-12-04)
1. Prueba social: **no** hay material → #03 queda ❓ (el componente muestra reseñas apenas se carguen).
2. Fotos extra: **no** → #06 queda ❓ (galería lista, sin cambios visibles).
3. Tarifa de envío: **no** hay → se mantiene "el costo depende de tu departamento y te lo confirmamos antes de pagar".
4. Devoluciones: **7 días, frasco sin abrir, confirmado**. Se QUITÓ "si llega dañado, la devolución/envío corre por nuestra cuenta" (Términos §5, Política de Envíos, sección Originales y la pregunta del FAQ "¿Qué pasa si mi pedido llega dañado…?").
5. Ciudad: **cambiada a Colonia** (`site.ciudad`: footer, Contacto, Términos, datos para Google). Resto de datos de empresa: sin mostrar.
6. Historia: **no** → "Sobre nosotros" sin sección de historia.
7. Instagram @tufraganciaidealuy: **confirmado** → #20 ✅.
