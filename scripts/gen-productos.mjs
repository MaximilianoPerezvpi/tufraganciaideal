import { writeFileSync, readdirSync } from "node:fs";
import { rows } from "./gen-rows.mjs";

function slugify(s) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ── Fotos ────────────────────────────────────────────────────────────
// La fuente de verdad es la carpeta /public/productos: se escanea acá y se
// matchea contra el slug de cada producto. Nunca se hardcodea la lista de
// archivos: si mañana agregás/sacás una foto, esto se actualiza solo la
// próxima vez que corras este generador.
const DIR_PRODUCTOS = new URL("../public/productos/", import.meta.url);
const EXTENSIONES_FOTO = [".webp", ".jpg", ".jpeg", ".png"];

let ARCHIVOS_FOTO = [];
try {
  ARCHIVOS_FOTO = readdirSync(DIR_PRODUCTOS).filter((f) =>
    EXTENSIONES_FOTO.some((ext) => f.toLowerCase().endsWith(ext)),
  );
} catch {
  console.warn("⚠️  No pude leer public/productos/: todos los productos usan el fallback visual.");
}

/**
 * Busca la foto de un producto por su slug:
 * 1) Coincidencia exacta `<slug>.<ext>` (más confiable, cubre casi todo).
 * 2) Si no hay exacta, el archivo que EMPIEZA con el slug (variantes con
 *    sufijo, ej. slug "valentino-donna-born-in-roma-intense" y archivo
 *    "valentino-donna-born-in-roma-intense-100ml-edp.webp") — pero SOLO si
 *    ese archivo no es, a su vez, la foto exacta de OTRO producto del
 *    catálogo (ej. no dejar que "la-vie-est-belle" en general se quede con
 *    la foto que en realidad es de "la-vie-est-belle-50ml-edp"; dos
 *    productos distintos con el mismo nombre base y solo una talla con
 *    foto).
 * Sin coincidencia → undefined: `imagen` queda sin definir y el fallback
 * visual (ImagenProducto.tsx) se hace cargo, en vez de mandar una ruta rota.
 */
function buscarFoto(slug, todosLosSlugs) {
  for (const ext of EXTENSIONES_FOTO) {
    if (ARCHIVOS_FOTO.includes(`${slug}${ext}`)) return `/productos/${slug}${ext}`;
  }
  const perteneceAOtroSlug = (archivo) => {
    const base = archivo.replace(/\.[^.]+$/, "");
    return base !== slug && todosLosSlugs.has(base);
  };
  const candidatos = ARCHIVOS_FOTO.filter(
    (f) => f.startsWith(slug) && !perteneceAOtroSlug(f),
  ).sort();
  return candidatos.length > 0 ? `/productos/${candidatos[0]}` : undefined;
}

// Excepciones puntuales: el nombre del archivo no coincide con el slug
// actual del producto (ej. quedó de una carga anterior con otra grafía) y
// el escaneo automático no lo puede resolver solo. Vacío por ahora: la
// limpieza de 2026-09-28 sacó todas las fotos que no eran del producto real
// (ver el comentario de IMÁGENES más abajo).
const FOTOS_EXCEPCION = {
  "azzaro|chrome parfum": "/productos/azzaro-chrome-parfum.webp",
  "carolina herrera|212 heroes for her": "/productos/carolina-herrera-212-heroes-for-her.webp",
  "carolina herrera|212 vip black": "/productos/carolina-herrera-212-vip-black.webp",
  "carolina herrera|212 vip men": "/productos/carolina-herrera-212-vip-men.webp",
  "carolina herrera|212 vip rosé": "/productos/carolina-herrera-212-vip-rose.webp",
  "carolina herrera|212 vip rosé elixir": "/productos/carolina-herrera-212-vip-rose-elixir.webp",
  "carolina herrera|bad boy cobalt": "/productos/carolina-herrera-bad-boy-cobalt.webp",
  "carolina herrera|bad boy cobalt elixir": "/productos/carolina-herrera-bad-boy-cobalt-elixir.webp",
  "carolina herrera|bad boy": "/productos/carolina-herrera-bad-boy.webp",
  "carolina herrera|bad boy le parfum": "/productos/carolina-herrera-bad-boy-le-parfum.webp",
  "carolina herrera|ch men": "/productos/carolina-herrera-ch-men.webp",
  "carolina herrera|good girl blush": "/productos/carolina-herrera-good-girl-blush.webp",
  "carolina herrera|good girl blush elixir": "/productos/carolina-herrera-good-girl-blush-elixir.webp",
  "carolina herrera|good girl supreme": "/productos/carolina-herrera-good-girl-supreme.webp",
  "carolina herrera|very good girl elixir": "/productos/carolina-herrera-very-good-girl-elixir.webp",
  "chanel|bleu de chanel l'exclusif": "/productos/chanel-bleu-de-chanel-l-exclusif.webp",
  "chanel|bleu de chanel parfum": "/productos/chanel-bleu-de-chanel-parfum.webp",
  "dior|sauvage elixir": "/productos/dior-sauvage-elixir.webp",
  "giorgio armani|acqua di giò profondo parfum": "/productos/giorgio-armani-acqua-di-gio-profondo-parfum.webp",
  "giorgio armani|i will": "/productos/giorgio-armani-i-will.webp",
  "giorgio armani|stronger with you intensely": "/productos/giorgio-armani-stronger-with-you-intensely.webp",
  "jean paul gaultier|divine": "/productos/jean-paul-gaultier-divine.webp",
  "jean paul gaultier|divine le parfum": "/productos/jean-paul-gaultier-divine-le-parfum.webp",
  "jean paul gaultier|la belle": "/productos/jean-paul-gaultier-la-belle.webp",
  "jean paul gaultier|le male elixir absolu": "/productos/jean-paul-gaultier-le-male-elixir-absolu.webp",
  "jean paul gaultier|scandal pour homme absolu": "/productos/jean-paul-gaultier-scandal-pour-homme-absolu.webp",
  "lancôme|idôle aura": "/productos/lancome-idole-aura.webp",
  "lancôme|idôle nectar": "/productos/lancome-idole-nectar.webp",
  "lancôme|idôle now": "/productos/lancome-idole-now.webp",
  "lancôme|la nuit trésor": "/productos/lancome-la-nuit-tresor.webp",
  "lancôme|la nuit trésor intense": "/productos/lancome-la-nuit-tresor-intense.webp",
  "lancôme|la vie est belle iris absolu": "/productos/lancome-la-vie-est-belle-iris-absolu.webp",
  "lancôme|la vie est belle l'elixir": "/productos/lancome-la-vie-est-belle-l-elixir.webp",
  "lancôme|la vie est belle rose extraordinaire": "/productos/lancome-la-vie-est-belle-rose-extraordinaire.webp",
  "mugler|alien": "/productos/mugler-alien.webp",
  "mugler|alien goddess": "/productos/mugler-alien-goddess.webp",
  "mugler|alien pulp": "/productos/mugler-alien-pulp.webp",
  "mugler|angel": "/productos/mugler-angel.webp",
  "mugler|angel elixir": "/productos/mugler-angel-elixir.webp",
  "mugler|angel nova": "/productos/mugler-angel-nova.webp",
  "narciso rodriguez|all of me": "/productos/narciso-rodriguez-all-of-me.webp",
  "narciso rodriguez|all of me intense": "/productos/narciso-rodriguez-all-of-me-intense.webp",
  "narciso rodriguez|for her intense": "/productos/narciso-rodriguez-for-her-intense.webp",
  "narciso rodriguez|for him vetiver musc": "/productos/narciso-rodriguez-for-him-vetiver-musc.webp",
  "paco rabanne|1 million black": "/productos/paco-rabanne-1-million-black.webp",
  "paco rabanne|1 million royal parfum": "/productos/paco-rabanne-1-million-royal-parfum.webp",
  "paco rabanne|fame": "/productos/paco-rabanne-fame.webp",
  "paco rabanne|fame intense": "/productos/paco-rabanne-fame-intense.webp",
  "paco rabanne|fame parfum": "/productos/paco-rabanne-fame-parfum.webp",
  "paco rabanne|lady million": "/productos/paco-rabanne-lady-million.webp",
  "paco rabanne|lady million fabulous": "/productos/paco-rabanne-lady-million-fabulous.webp",
  "paco rabanne|million gold": "/productos/paco-rabanne-million-gold.webp",
  "paco rabanne|million gold elixir": "/productos/paco-rabanne-million-gold-elixir.webp",
  "paco rabanne|million gold for her": "/productos/paco-rabanne-million-gold-for-her.webp",
  "paco rabanne|million red for her": "/productos/paco-rabanne-million-red-for-her.webp",
  "paco rabanne|olympéa": "/productos/paco-rabanne-olympea.webp",
  "paco rabanne|olympéa flora": "/productos/paco-rabanne-olympea-flora.webp",
  "paco rabanne|olympéa parfum": "/productos/paco-rabanne-olympea-parfum.webp",
  "paco rabanne|olympéa solar": "/productos/paco-rabanne-olympea-solar.webp",
  "paco rabanne|phantom intense": "/productos/paco-rabanne-phantom-intense.webp",
  "paco rabanne|phantom parfum": "/productos/paco-rabanne-phantom-parfum.webp",
  "ralph lauren|ralph's club": "/productos/ralph-lauren-ralph-s-club.webp",
  "ralph lauren|ralph's club parfum": "/productos/ralph-lauren-ralph-s-club-parfum.webp",
  "ralph lauren|romance": "/productos/ralph-lauren-romance.webp",
  "valentino|born in roma donna coral fantasy": "/productos/valentino-born-in-roma-donna-coral-fantasy.webp",
  "valentino|born in roma donna purple melancholia": "/productos/valentino-born-in-roma-donna-purple-melancholia.webp",
  "valentino|born in roma uomo purple melancholia": "/productos/valentino-born-in-roma-uomo-purple-melancholia.webp",
  "versace|dylan blue": "/productos/versace-dylan-blue.webp",
  "yves saint laurent|black opium": "/productos/yves-saint-laurent-black-opium.webp",
  "yves saint laurent|black opium pink glaze": "/productos/yves-saint-laurent-black-opium-pink-glaze.webp",
  "yves saint laurent|libre flowers": "/productos/yves-saint-laurent-libre-flowers.webp",
  "yves saint laurent|libre l'eau nue": "/productos/yves-saint-laurent-libre-l-eau-nue.webp",
  "yves saint laurent|y le parfum": "/productos/yves-saint-laurent-y-le-parfum.webp",
};

// Composiciones reales para los perfumes de diseñador ampliamente
// documentados. El resto usa plantillas genéricas (ver TEMPLATES abajo).
// `familia` es la familia olfativa dominante de esa composición real;
// `genero` el posicionamiento de mercado real de ese perfume.
const BESPOKE = {
  "dior|sauvage|EDT": {
    notas: { salida: ["Bergamota de Calabria", "Pimienta"], corazon: ["Lavanda", "Geranio"], fondo: ["Ambroxan", "Cedro", "Pachulí"] },
    descripcion: "Fresco y especiado, con fondo de ambroxan. Un clásico masculino para todos los días.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "dior|sauvage|EDP": {
    notas: { salida: ["Bergamota", "Manzana"], corazon: ["Geranio", "Lavanda"], fondo: ["Ambroxan", "Vainilla", "Haba tonka"] },
    descripcion: "La versión EDP del Sauvage: más dulce, más cuerpo.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "dior|sauvage|Parfum": {
    notas: { salida: ["Mandarina", "Bergamota"], corazon: ["Ambroxan", "Sándalo"], fondo: ["Vainilla", "Haba tonka", "Pachulí"] },
    descripcion: "El Sauvage más denso y cálido, para las noches de frío.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "chanel|bleu de chanel|EDP": {
    notas: { salida: ["Pomelo", "Limón", "Menta"], corazon: ["Jengibre", "Nuez moscada", "Jazmín"], fondo: ["Incienso", "Vetiver", "Cedro", "Sándalo"] },
    descripcion: "El favorito de oficina. Cítrico, amaderado, sin estridencias.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "jean paul gaultier|le male le parfum|Parfum": {
    notas: { salida: ["Lavanda", "Cardamomo"], corazon: ["Vainilla", "Café"], fondo: ["Haba tonka", "Cuero", "Maderas"] },
    descripcion: "El Le Male de siempre, pero más dulce y más denso.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "jean paul gaultier|le male elixir|Elixir": {
    notas: { salida: ["Lavanda", "Menta"], corazon: ["Vainilla", "Café"], fondo: ["Cacao", "Cuero", "Maderas"] },
    descripcion: "La versión más oscura del Le Male: cacao y cuero.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "jean paul gaultier|scandal le parfum|Parfum|100": {
    notas: { salida: ["Mandarina sanguina", "Gardenia"], corazon: ["Miel", "Flor de naranjo"], fondo: ["Pachulí", "Caramelo"] },
    descripcion: "Miel y pachulí, más intenso que el Scandal original.",
    familia: "Gourmand / Dulce", genero: "femenino",
  },
  "versace|eros|EDT": {
    notas: { salida: ["Menta", "Manzana verde", "Limón"], corazon: ["Salvia", "Geranio", "Canela"], fondo: ["Vainilla", "Haba tonka", "Ámbar", "Cedro"] },
    descripcion: "Fresco y dulce a la vez: menta, manzana verde y vainilla.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "versace|eros flame|EDP": {
    notas: { salida: ["Pimienta negra", "Mandarina", "Limón"], corazon: ["Salvia especiada", "Canela"], fondo: ["Vainilla", "Ámbar", "Cedro", "Musgo de roble"] },
    descripcion: "El Eros más intenso: especiado y con más fondo.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "giorgio armani|acqua di giò profondo|EDP": {
    notas: { salida: ["Bergamota", "Toque marino"], corazon: ["Geranio", "Salvia"], fondo: ["Pachulí", "Musgo de roble", "Cedro"] },
    descripcion: "Marino y amaderado, más serio que el Acqua Di Giò clásico.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "yves saint laurent|libre|EDP": {
    notas: { salida: ["Lavanda", "Mandarina"], corazon: ["Flor de azahar", "Jazmín"], fondo: ["Almizcle", "Cedro", "Vainilla"] },
    descripcion: "Lavanda y azahar, floral con carácter.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "yves saint laurent|myslf|EDP": {
    notas: { salida: ["Pera", "Bergamota"], corazon: ["Haba tonka", "Jazmín", "Geranio"], fondo: ["Cedro", "Ámbar"] },
    descripcion: "Fresco y floral, un masculino distinto a lo de siempre.",
    familia: "Floral / Frutal", genero: "masculino",
  },
  "yves saint laurent|myslf l'absolu|Parfum": {
    notas: { salida: ["Pera", "Especias"], corazon: ["Haba tonka", "Jazmín"], fondo: ["Cedro", "Ámbar"] },
    descripcion: "La versión más concentrada del MYSLF: dura todo el día.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "ralph lauren|polo 67|EDP": {
    notas: { salida: ["Bergamota", "Nuez moscada"], corazon: ["Salvia", "Lavanda"], fondo: ["Cuero", "Vetiver", "Ámbar"] },
    descripcion: "El Polo de siempre, con más cuerpo y más fondo.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "paco rabanne|black xs|EDT": {
    notas: { salida: ["Canela", "Menta"], corazon: ["Café", "Cuero"], fondo: ["Ámbar", "Haba tonka", "Pachulí"] },
    descripcion: "Café y cuero, directo y sin vueltas.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "paco rabanne|1 million|EDT": {
    notas: { salida: ["Pomelo", "Menta", "Sangre de mandarina"], corazon: ["Canela", "Especias", "Rosa"], fondo: ["Cuero", "Ámbar", "Madera blanca"] },
    descripcion: "El lingote de oro. Especiado, dulce y con mucha estela.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "paco rabanne|1 million elixir|Elixir": {
    notas: { salida: ["Sangre de mandarina", "Canela"], corazon: ["Especias", "Miel"], fondo: ["Cuero", "Ámbar", "Haba tonka"] },
    descripcion: "El 1 Million llevado al máximo: más miel, más cuero.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "paco rabanne|invictus|EDT": {
    notas: { salida: ["Pomelo", "Toque marino"], corazon: ["Laurel", "Jazmín"], fondo: ["Ámbar gris", "Pachulí"] },
    descripcion: "Marino y deportivo, el que se usa todos los días.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "carolina herrera|good girl|EDP": {
    notas: { salida: ["Almendra", "Café"], corazon: ["Jazmín", "Tuberosa"], fondo: ["Cacao", "Haba tonka", "Vainilla"] },
    descripcion: "Almendrado y elegante, el del frasco de taco que se reconoce solo.",
    familia: "Gourmand / Dulce", genero: "femenino",
  },
  "carolina herrera|bad boy elixir|Elixir": {
    notas: { salida: ["Ron", "Nuez moscada"], corazon: ["Salvia", "Lavanda"], fondo: ["Cacao", "Haba tonka", "Vainilla"] },
    descripcion: "Ron y cacao, la versión más golosa del Bad Boy.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "valentino|born in roma uomo|EDT": {
    notas: { salida: ["Bergamota", "Pimienta rosa"], corazon: ["Salvia", "Guayaco"], fondo: ["Cuero", "Ámbar", "Almizcle"] },
    descripcion: "Urbano y amaderado, con un fondo de cuero marcado.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "lattafa|asad bourbon|EDP": {
    notas: { salida: ["Bourbon", "Canela"], corazon: ["Tabaco", "Cuero"], fondo: ["Vainilla", "Ámbar", "Almizcle"] },
    descripcion: "Tabaco y bourbon, denso desde el primer toque.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "lattafa|khamrah|EDP": {
    notas: { salida: ["Canela", "Nuez moscada", "Frutas"], corazon: ["Dátil", "Especias"], fondo: ["Vainilla", "Ámbar", "Benjuí"] },
    descripcion: "Gourmand especiado: canela, dátil y vainilla, ideal para el frío.",
    familia: "Gourmand / Dulce", genero: "unisex",
  },
  "lattafa|fakhar women|EDP": {
    notas: { salida: ["Frambuesa", "Bergamota"], corazon: ["Rosa", "Jazmín"], fondo: ["Pachulí", "Vainilla", "Almizcle"] },
    descripcion: "Frutal y limpio, ideal para oficina y para todos los días.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "lattafa|maahir legacy|EDP": {
    notas: { salida: ["Bergamota", "Manzana"], corazon: ["Especias", "Lavanda"], fondo: ["Ámbar", "Cuero", "Almizcle"] },
    descripcion: "Especiado clásico, buena opción de entrada al nicho árabe.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "lattafa|nebras|EDP": {
    notas: { salida: ["Frutos rojos", "Mandarina"], corazon: ["Flor de azahar", "Jazmín"], fondo: ["Vainilla", "Caramelo", "Almizcle"] },
    descripcion: "Floral y dulce, de proyección alta y buena duración.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "lattafa|qaed al fursan|EDP": {
    notas: { salida: ["Manzana", "Canela"], corazon: ["Lavanda", "Nuez moscada"], fondo: ["Oud", "Pachulí", "Vainilla"] },
    descripcion: "Especiado y otoñal. Rinde muchísimo con dos toques.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "lattafa|eclaire|EDP": {
    notas: { salida: ["Pera", "Bergamota"], corazon: ["Praliné", "Flor de naranjo"], fondo: ["Vainilla", "Caramelo", "Almizcle"] },
    descripcion: "Gourmand de pastelería, dulce sin empalagar.",
    familia: "Gourmand / Dulce", genero: "femenino",
  },
  "armaf|club de nuit iconic|EDP": {
    notas: { salida: ["Piña", "Manzana"], corazon: ["Jazmín", "Rosa"], fondo: ["Ámbar gris", "Almizcle", "Pachulí"] },
    descripcion: "La versión EDP del Club de Nuit: más dulce y más fondo.",
    familia: "Floral / Frutal", genero: "masculino",
  },
  "armaf|club de nuit intense men|EDT": {
    notas: { salida: ["Piña", "Limón", "Bergamota"], corazon: ["Abedul", "Jazmín", "Rosa"], fondo: ["Ámbar gris", "Vainilla", "Almizcle"] },
    descripcion: "El caballo de batalla: rinde de mañana, de noche y en verano.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "armaf|odyssey homme|EDT": {
    notas: { salida: ["Bergamota", "Manzana"], corazon: ["Lavanda", "Geranio"], fondo: ["Ámbar", "Almizcle", "Cedro"] },
    descripcion: "Fresco y amaderado, buena opción para uso diario.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "afnan|9pm|EDP": {
    notas: { salida: ["Manzana", "Canela"], corazon: ["Especias"], fondo: ["Vainilla", "Ámbar", "Almizcle"] },
    descripcion: "Dulce y nocturno, de los que más se preguntan qué es.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "rasasi|hawas for him|EDP": {
    notas: { salida: ["Pomelo", "Menta"], corazon: ["Salvia", "Jengibre"], fondo: ["Ámbar", "Almizcle", "Pachulí"] },
    descripcion: "Fresco especiado, con buena proyección para el día.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "maison alhambra|salvo elixir|Elixir": {
    notas: { salida: ["Pera", "Bergamota"], corazon: ["Salvia de ámbar"], fondo: ["Vainilla", "Almizcle", "Sándalo"] },
    descripcion: "Ambarado y envolvente, formato chico de gran rendimiento.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "maison alhambra|jean lowe immortel|EDP": {
    notas: { salida: ["Piña", "Bergamota", "Grosella negra"], corazon: ["Abedul", "Jazmín", "Rosa"], fondo: ["Almizcle", "Roble", "Ámbar"] },
    descripcion: "Afrutado y amaderado, con muchísima proyección.",
    familia: "Floral / Frutal", genero: "unisex",
  },
  "giorgio armani|stronger with you amber|EDP": {
    notas: { salida: ["Cardamomo", "Pimienta rosa"], corazon: ["Ámbar", "Salvia"], fondo: ["Vainilla", "Cachemira", "Haba tonka"] },
    descripcion: "La versión más densa y dulce del Stronger With You.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "giorgio armani|stronger with you|EDT": {
    notas: { salida: ["Pomelo", "Cardamomo"], corazon: ["Salvia", "Pimienta rosa"], fondo: ["Vainilla", "Cuero", "Avellana"] },
    descripcion: "Especiado y cálido, para entretiempo y noche.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "versace|eau fraiche|EDT": {
    notas: { salida: ["Bergamota", "Limón", "Romero"], corazon: ["Salvia", "Geranio"], fondo: ["Almizcle", "Cedro", "Ámbar"] },
    descripcion: "Acuático y directo. El clásico de verano que nunca falla.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  // ── Carga diciembre 2026 (fuentes en notas.json, fuera del repo) ──
  "afnan|9am dive|EDP": {
    notas: { salida: ["Limón", "Pimienta rosa", "Menta", "Grosella negra"], corazon: ["Manzana", "Cedro", "Incienso"], fondo: ["Jengibre", "Sándalo", "Pachulí", "Jazmín"] },
    descripcion: "Fresco y verde, con limón, menta y un fondo amaderado. Va bien para el día a día con calor.",
    familia: "Cítrico / Fresco", genero: "unisex",
  },
  "afnan|9pm night out|Parfum": {
    notas: { salida: ["Fruta del dragón", "Bergamota", "Coñac", "Lavanda"], corazon: ["Cardamomo", "Gamuza", "Caramelo"], fondo: ["Haba tonka", "Pachulí", "Akigalawood"] },
    descripcion: "Dulce, frutal y con un toque especiado, de perfil cálido. Pensado para salir de noche.",
    familia: "Amaderado / Especiado", genero: "unisex",
  },
  "afnan|9pm rebel|EDP": {
    notas: { salida: ["Piña", "Manzana verde", "Mandarina"], corazon: ["Musgo de roble", "Cedro", "Vainilla"], fondo: ["Caramelo", "Maderas", "Ámbar gris", "Almizcle"] },
    descripcion: "Frutal y dulce, con piña arriba y fondo de caramelo y maderas.",
    familia: "Floral / Frutal", genero: "unisex",
  },
  "afnan|supremacy collector’s edition|null": {
    notas: { salida: ["Piña", "Bergamota", "Flores blancas", "Manzana"], corazon: ["Flor de azahar", "Abedul", "Ámbar"], fondo: ["Musgo de roble", "Almizcle", "Ámbar gris"] },
    descripcion: "Frutal y fresco, con piña y manzana arriba y un fondo de musgo y ámbar gris.",
    familia: "Floral / Frutal", genero: "masculino",
  },
  "afnan|turathi blue|EDP": {
    notas: { salida: ["Bergamota", "Mandarina"], corazon: ["Ámbar", "Maderas"], fondo: ["Almizcle", "Pachulí", "Especias"] },
    descripcion: "Fresco y cítrico, con fondo de almizcle y especias suaves. Práctico para todos los días.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "ahmed al maghribi|kaaf|null": {
    notas: { salida: ["Lavanda", "Sandía", "Naranja de Sicilia", "Frutos rojos"], corazon: ["Lirio de los valles", "Jazmín", "Loto"], fondo: ["Almizcle blanco", "Ambroxan", "Sándalo"] },
    descripcion: "Fresco y limpio, con lavanda y sandía arriba y fondo de almizcle.",
    genero: "unisex",
  },
  "al haramain|amber oud dubai night|null": {
    notas: { salida: ["Azafrán", "Bergamota", "Elemi"], corazon: ["Rosa", "Oud", "Lirio de los valles"], fondo: ["Haba tonka", "Ámbar", "Almizcle blanco", "Musgo de roble"] },
    descripcion: "Oriental con rosa, oud y ámbar, de perfil cálido y masculino.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "armaf|club de nuit elite|null": {
    notas: { salida: ["Té verde", "Bergamota", "Pimienta de Sichuan", "Manzana"], corazon: ["Rosa", "Grosella negra", "Geranio"], fondo: ["Almizcle", "Vetiver", "Cedro", "Cashmeran"] },
    descripcion: "Cítrico y aromático, con té verde y bergamota arriba y fondo de vetiver y cedro.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "armaf|odyssey nexus|EDP": {
    notas: { salida: ["Notas marinas", "Bergamota", "Mandarina"], corazon: ["Romero", "Salvia", "Jengibre", "Geranio"], fondo: ["Pachulí", "Incienso", "Maderas"] },
    descripcion: "Fresco y marino, con romero y salvia en el corazón. Ideal para el calor.",
    familia: "Cítrico / Fresco", genero: "unisex",
  },
  "azzaro|chrome|EDP": {
    notas: { salida: ["Mandarina verde"], corazon: ["Lavanda"], fondo: ["Pino"] },
    descripcion: "Fresco y aromático, con mandarina y lavanda sobre un fondo de pino. Para el día a día.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "azzaro|chrome|EDT": {
    notas: { salida: ["Limón", "Romero", "Bergamota", "Neroli"], corazon: ["Jazmín", "Musgo de roble", "Ciclamen"], fondo: ["Almizcle", "Cedro", "Sándalo"] },
    descripcion: "Cítrico y aromático, con limón y romero arriba y fondo de cedro y almizcle. Fresco y limpio.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "azzaro|chrome parfum|Parfum": {
    notas: { salida: ["Bergamota"], corazon: ["Salvia"], fondo: ["Resina de abeto"] },
    descripcion: "Aromático y fresco, con bergamota, salvia y un fondo resinoso de abeto.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "azzaro|forever wanted elixir|Elixir": {
    notas: { salida: ["Frambuesa", "Mandarina verde", "Bergamota"], corazon: ["Cardamomo", "Lavanda", "Salvia"], fondo: ["Cuero", "Vetiver"] },
    descripcion: "Cuero con un toque frutal de frambuesa y cardamomo. Intenso, para la noche o el frío.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "azzaro|the most wanted intense|EDP": {
    notas: { salida: ["Cardamomo"], corazon: ["Caramelo"], fondo: ["Madera ámbar"] },
    descripcion: "Dulce y especiado: cardamomo y caramelo sobre un fondo ámbar cálido.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "azzaro|the most wanted intense|EDT": {
    notas: { salida: ["Bergamota"], corazon: ["Lavanda"], fondo: ["Licor", "Musgo"] },
    descripcion: "Lavanda y bergamota con fondo de musgo y un toque de licor. Fresco pero con carácter.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "azzaro|the most wanted parfum|Parfum": {
    notas: { salida: ["Jengibre"], corazon: ["Maderas"], fondo: ["Vainilla bourbon"] },
    descripcion: "Vainilla bourbon con jengibre y maderas. Dulce y cálido, de uso nocturno.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "azzaro|wanted|EDP|50": {
    notas: { salida: ["Bayas de enebro"], corazon: ["Salvia"], fondo: ["Vetiver"] },
    descripcion: "Aromático y herbal, con enebro, salvia y vetiver. Seco y masculino.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "azzaro|wanted|EDT": {
    notas: { salida: ["Limón", "Jengibre", "Lavanda", "Menta"], corazon: ["Manzana", "Cardamomo", "Enebro", "Geranio"], fondo: ["Haba tonka", "Madera ámbar", "Vetiver"] },
    descripcion: "Cítrico y especiado, con jengibre y lavanda arriba y fondo de haba tonka y vetiver.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "calvin klein|ck one|EDT": {
    notas: { salida: ["Limón", "Bergamota", "Mandarina", "Cardamomo"], corazon: ["Lirio de los valles", "Jazmín", "Violeta", "Rosa"], fondo: ["Almizcle", "Cedro", "Té verde", "Ámbar"] },
    descripcion: "Cítrico y limpio, un clásico unisex fresco que va con todo.",
    genero: "unisex",
  },
  "carolina herrera|212 heroes|EDT": {
    notas: { salida: ["Pera", "Jengibre", "Cannabis"], corazon: ["Geranio", "Salvia"], fondo: ["Almizcle", "Cuero"] },
    descripcion: "Fresco y especiado, con pera y jengibre arriba y fondo de almizcle y cuero.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "carolina herrera|212 heroes for her|EDP": {
    genero: "femenino",
  },
  "carolina herrera|ch 212 men nyc|EDT|200": {
    notas: { salida: ["Notas verdes", "Pomelo", "Bergamota", "Lavanda"], corazon: ["Jengibre", "Violeta", "Gardenia", "Salvia"], fondo: ["Almizcle", "Sándalo", "Vetiver", "Incienso"] },
    descripcion: "Verde y cítrico, con pomelo y lavanda arriba y fondo de almizcle y sándalo. Un clásico fresco.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "carolina herrera|212 men nyc parfum|Parfum": {
    notas: { salida: ["Cardamomo", "Jengibre", "Hoja de violeta"], corazon: ["Lavanda", "Iris", "Gardenia"], fondo: ["Vainilla", "Cuero", "Maderas", "Incienso"] },
    descripcion: "Amaderado y especiado, con lavanda, vainilla y cuero en el fondo. Cálido y de noche.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "carolina herrera|212 sexy|EDP": {
    notas: { salida: ["Pimienta rosa", "Mandarina", "Bergamota"], corazon: ["Algodón de azúcar", "Gardenia", "Rosa"], fondo: ["Vainilla", "Almizcle", "Sándalo", "Caramelo"] },
    descripcion: "Dulce y cálido, con vainilla, caramelo y flores blancas. Para salir de noche.",
    familia: "Gourmand / Dulce", genero: "femenino",
  },
  "carolina herrera|212 sexy men|EDT": {
    notas: { salida: ["Mandarina", "Bergamota", "Notas verdes"], corazon: ["Pimienta", "Cardamomo", "Flores"], fondo: ["Vainilla", "Guayaco", "Sándalo", "Almizcle"] },
    descripcion: "Vainilla y maderas con especias suaves. Dulzón y cálido, de noche.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "carolina herrera|212 vip black|EDP": {
    notas: { salida: ["Absenta", "Anís", "Hinojo"], corazon: ["Lavanda"], fondo: ["Almizcle", "Vainilla negra"] },
    descripcion: "Lavanda con toque anisado sobre un fondo dulce de vainilla. Intenso y nocturno.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "carolina herrera|212 vip black elixir|Elixir": {
    notas: { salida: ["Lavanda negra", "Pomelo", "Enebro"], corazon: ["Regaliz negro", "Flor de naranjo", "Azafrán"], fondo: ["Vainilla negra", "Roble", "Vetiver"] },
    descripcion: "Lavanda y regaliz con vainilla y roble. Dulce, aromático y de noche.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "carolina herrera|212 vip men|EDT": {
    notas: { salida: ["Maracuyá", "Lima", "Pimienta", "Jengibre"], corazon: ["Vodka", "Gin", "Menta", "Especias"], fondo: ["Ámbar", "Cuero", "Maderas"] },
    descripcion: "Fresco y especiado, con lima, jengibre y un fondo de cuero y ámbar.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "carolina herrera|212 vip rosé|EDP": {
    notas: { salida: ["Champagne rosado", "Pimienta rosa"], corazon: ["Flor de durazno", "Rosa"], fondo: ["Almizcle blanco", "Maderas"] },
    descripcion: "Floral y frutal, con durazno y rosa. Alegre, para salir.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "carolina herrera|212 vip rosé elixir|Elixir": {
    notas: { salida: ["Lichi", "Grosella negra", "Mandarina"], corazon: ["Rosa", "Flor de durazno", "Fresia"], fondo: ["Almizcle", "Pachulí", "Vainilla"] },
    descripcion: "Floral y frutal con lichi y rosa, y un fondo de pachulí y vainilla.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "carolina herrera|bad boy cobalt|EDP": {
    genero: "masculino",
  },
  "carolina herrera|bad boy cobalt elixir|Elixir": {
    notas: { salida: ["Pimienta negra", "Salvia"], corazon: ["Trufa", "Maderas"], fondo: ["Vainilla", "Incienso"] },
    descripcion: "Amaderado con pimienta, trufa y un fondo de vainilla e incienso. Oscuro y cálido.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "carolina herrera|bad boy|EDT": {
    notas: { salida: ["Pimienta blanca", "Bergamota", "Pimienta rosa"], corazon: ["Cedro", "Salvia"], fondo: ["Haba tonka", "Cacao"] },
    descripcion: "Especiado y dulzón, con pimienta, cacao y haba tonka. Ideal para la noche.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "carolina herrera|bad boy le parfum|Parfum": {
    notas: { salida: ["Cáñamo", "Pomelo"], corazon: ["Pimienta negra", "Geranio"], fondo: ["Cuero", "Vetiver"] },
    descripcion: "Verde y especiado, con pomelo y cáñamo arriba y fondo de cuero y vetiver.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "carolina herrera|ch|EDT": {
    notas: { salida: ["Bergamota", "Pomelo", "Limón"], corazon: ["Praliné", "Canela", "Jazmín"], fondo: ["Gamuza", "Pachulí", "Sándalo"] },
    descripcion: "Dulce y amaderado, con praliné, canela y pachulí.",
    familia: "Gourmand / Dulce", genero: "femenino",
  },
  "carolina herrera|ch men|EDT": {
    notas: { salida: ["Pasto", "Bergamota", "Pomelo"], corazon: ["Nuez moscada", "Violeta", "Azafrán"], fondo: ["Cuero", "Vainilla", "Gamuza"] },
    descripcion: "Dulce y especiado, con violeta y azafrán sobre un fondo de cuero y vainilla.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "carolina herrera|good girl blush|EDP": {
    notas: { salida: ["Bergamota", "Almendra amarga"], corazon: ["Peonía", "Ylang-ylang"], fondo: ["Vainilla", "Cumarina"] },
    descripcion: "Floral y suave, con peonía y ylang-ylang sobre vainilla y almendra.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "carolina herrera|good girl blush elixir|Elixir": {
    notas: { salida: ["Bergamota", "Mandarina"], corazon: ["Ylang-ylang", "Rosa"], fondo: ["Vainilla", "Pachulí"] },
    descripcion: "Floral con vainilla y pachulí. Más profundo y dulce que el Blush común.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "carolina herrera|good girl supreme|EDP": {
    notas: { salida: ["Frutos rojos", "Jazmín"], corazon: ["Haba tonka", "Tuberosa"], fondo: ["Vetiver"] },
    descripcion: "Floral y frutal, con tuberosa y haba tonka sobre un fondo de vetiver.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "carolina herrera|la bomba|EDP": {
    notas: { salida: ["Pitahaya", "Piña", "Mandarina"], corazon: ["Frangipani", "Peonía", "Jazmín"], fondo: ["Vainilla", "Pachulí", "Haba tonka"] },
    descripcion: "Floral y tropical, con pitahaya y piña arriba y fondo de vainilla y pachulí.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "carolina herrera|very good girl|EDP|50": {
    notas: { salida: ["Grosella roja", "Lichi"], corazon: ["Rosa"], fondo: ["Vetiver", "Vainilla"] },
    descripcion: "Frutal y floral, con grosella, lichi y rosa sobre vainilla y vetiver.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "carolina herrera|very good girl elixir|Elixir": {
    notas: { salida: ["Cereza negra", "Almendra amarga"], corazon: ["Rosa", "Tuberosa"], fondo: ["Vainilla", "Cacao"] },
    descripcion: "Gourmand floral: cereza, almendra y vainilla con rosa y tuberosa.",
    familia: "Gourmand / Dulce", genero: "femenino",
  },
  "chanel|allure homme sport|EDT|50": {
    notas: { salida: ["Naranja", "Notas marinas", "Aldehídos", "Mandarina sanguina"], corazon: ["Pimienta", "Neroli", "Cedro"], fondo: ["Vainilla", "Haba tonka", "Almizcle blanco", "Vetiver"] },
    descripcion: "Fresco y cítrico con fondo de vainilla y madera. Un clásico deportivo masculino.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "chanel|allure homme sport|EDT|150": {
    notas: { salida: ["Naranja", "Notas marinas", "Aldehídos", "Mandarina sanguina"], corazon: ["Pimienta", "Neroli", "Cedro"], fondo: ["Vainilla", "Haba tonka", "Almizcle blanco", "Vetiver"] },
    descripcion: "Fresco y cítrico con fondo de vainilla y madera. Un clásico deportivo masculino.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "chanel|allure homme sport eau extrême|EDP": {
    notas: { salida: ["Mandarina", "Menta", "Ciprés", "Salvia"], corazon: ["Pimienta"], fondo: ["Haba tonka", "Almizcle", "Sándalo", "Cedro"] },
    descripcion: "Fresco y aromático, con mandarina y menta arriba y fondo amaderado.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "chanel|allure homme sport superleggera|EDP": {
    notas: { salida: ["Cítricos", "Mandarina", "Pomelo"], corazon: ["Notas amaderadas", "Cedro"], fondo: ["Almizcle blanco", "Ámbar", "Pachulí", "Sándalo"] },
    descripcion: "Cítrico y amaderado, con fondo de almizcle y ámbar. Fresco pero con cuerpo.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "chanel|bleu de chanel|EDT": {
    notas: { salida: ["Pomelo", "Limón", "Menta", "Pimienta rosa"], corazon: ["Jengibre", "Nuez moscada", "Jazmín"], fondo: ["Incienso", "Cedro", "Vetiver", "Sándalo"] },
    descripcion: "Cítrico y amaderado, con menta arriba e incienso en el fondo. Fresco y limpio para todos los días.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "chanel|bleu de chanel l'exclusif|Parfum": {
    descripcion: "Amaderado y ambarado, con sándalo y un fondo cálido.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "chanel|bleu de chanel parfum|Parfum": {
    notas: { salida: ["Limón", "Bergamota", "Menta", "Artemisa"], corazon: ["Lavanda", "Piña", "Geranio", "Notas verdes"], fondo: ["Sándalo", "Cedro", "Amberwood", "Haba tonka"] },
    descripcion: "Fresco y aromático, con lavanda y piña en el corazón y fondo de sándalo.",
    genero: "masculino",
  },
  "chanel|n°5|null": {
    notas: { salida: ["Aldehídos", "Limón", "Neroli", "Bergamota"], corazon: ["Iris", "Jazmín", "Rosa", "Lirio de los valles"], fondo: ["Sándalo", "Vetiver", "Ámbar", "Vainilla"] },
    descripcion: "Floral y empolvado, con aldehídos y vainilla. Un clásico femenino.",
    genero: "femenino",
  },
  "chanel|n°5 l'eau|EDT": {
    notas: { salida: ["Aldehídos", "Limón", "Neroli", "Bergamota"], corazon: ["Ylang-ylang", "Jazmín", "Rosa"], fondo: ["Almizcle blanco", "Iris", "Cedro", "Vainilla"] },
    descripcion: "Cítrico y floral, más liviano y fresco que el N°5 clásico.",
    genero: "femenino",
  },
  "dior|miss dior|EDP": {
    notas: { salida: ["Iris", "Peonía", "Lirio de los valles"], corazon: ["Rosa", "Damasco", "Durazno"], fondo: ["Vainilla", "Almizcle", "Haba tonka", "Sándalo"] },
    descripcion: "Floral y cremoso, con rosa y vainilla. Dulce pero fresco al arranque.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "dior|miss dior essence parfum|Parfum": {
    notas: { salida: ["Mora", "Saúco"], corazon: ["Jazmín sambac", "Jazmín"], fondo: ["Roble", "Notas amaderadas"] },
    descripcion: "Frutal y floral, con mora arriba y jazmín en el corazón.",
    genero: "femenino",
  },
  "dior|sauvage elixir|Elixir": {
    notas: { salida: ["Pomelo", "Canela", "Nuez moscada", "Cardamomo"], corazon: ["Lavanda"], fondo: ["Ámbar", "Regaliz", "Vetiver", "Sándalo"] },
    descripcion: "Especiado y concentrado, con canela y lavanda sobre un fondo de ámbar y regaliz.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "dior|sauvage extrait|Parfum": {
    notas: { salida: ["Lavanda", "Ambroxan", "Bergamota"], corazon: ["Oud"], fondo: ["Cedro", "Pachulí", "Vetiver"] },
    descripcion: "Aromático y amaderado, con lavanda y un corazón de oud.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "dolce & gabbana|light blue|EDT": {
    notas: { salida: ["Limón", "Manzana verde", "Cedro", "Campanilla"], corazon: ["Jazmín", "Bambú", "Rosa"], fondo: ["Almizcle", "Cedro", "Ámbar"] },
    descripcion: "Cítrico y fresco, con limón y manzana verde. Liviano para el verano.",
    genero: "femenino",
  },
  "dolce & gabbana|light blue pour homme|EDT": {
    genero: "masculino",
  },
  "fragrance world|fabulous life|null": {
    notas: { salida: ["Lavanda", "Salvia"], corazon: ["Cuero", "Almendra", "Vainilla", "Iris"], fondo: ["Maderas blancas", "Ámbar", "Cashmeran", "Haba tonka"] },
    descripcion: "Cuero y lavanda con un toque dulce de vainilla y almendra.",
    familia: "Amaderado / Especiado", genero: "unisex",
  },
  "maison alhambra|mindset|null": {
    notas: { salida: ["Bergamota de Calabria", "Bergamota"], corazon: ["Flor de azahar"], fondo: ["Ambrofix", "Pachulí"] },
    descripcion: "Fresco y limpio, con bergamota, flor de azahar y fondo de pachulí.",
    familia: "Floral / Frutal", genero: "masculino",
  },
  "french avenue|eau de brun|null": {
    notas: { salida: ["Bergamota", "Naranja sanguina", "Limón", "Cardamomo"], corazon: ["Flor de azahar", "Lavanda", "Haba tonka"], fondo: ["Ámbar", "Almizcle", "Vainilla"] },
    descripcion: "Cítrico y especiado, con flor de azahar y lavanda. Versátil para el día a día.",
    genero: "unisex",
  },
  "giorgio armani|acqua di giò|EDT": {
    notas: { salida: ["Lima", "Limón", "Bergamota"], corazon: ["Notas marinas", "Romero", "Jazmín"], fondo: ["Almizcle blanco", "Cedro", "Pachulí"] },
    descripcion: "Fresco, marino y cítrico, un clásico para todos los días y el calor.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "giorgio armani|acqua di giò|Parfum|50": {
    notas: { salida: ["Notas marinas", "Bergamota"], corazon: ["Romero", "Salvia esclarea", "Geranio"], fondo: ["Incienso", "Pachulí"] },
    descripcion: "Marino y aromático, con fondo de incienso y pachulí.",
    genero: "masculino",
  },
  "giorgio armani|acqua di giò profondo parfum|Parfum": {
    genero: "masculino",
  },
  "giorgio armani|armani code parfum|Parfum": {
    notas: { salida: ["Bergamota", "Hoja de bergamota"], corazon: ["Iris", "Aldehídos", "Salvia esclarea"], fondo: ["Haba tonka", "Cedro"] },
    descripcion: "Limpio y empolvado, con iris y un fondo suave de haba tonka y cedro.",
    genero: "masculino",
  },
  "giorgio armani|i will|EDP": {
    notas: { salida: ["Cardamomo", "Bergamota"], corazon: ["Lavanda", "Hoja de violeta", "Salvia"], fondo: ["Vainilla", "Cuero", "Maderas"] },
    descripcion: "Especiado y cálido, con vainilla y cuero en el fondo.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "giorgio armani|stronger with you absolutely|null": {
    notas: { salida: ["Bergamota", "Ron", "Elemi"], corazon: ["Lavanda", "Davana"], fondo: ["Castaña glaseada", "Vainilla", "Cedro", "Pachulí"] },
    descripcion: "Dulce y amaderado, con ron y castaña glaseada en un fondo de vainilla.",
    genero: "masculino",
  },
  "giorgio armani|stronger with you intensely|null": {
    notas: { salida: ["Pimienta rosa", "Enebro", "Violeta"], corazon: ["Toffee", "Canela", "Lavanda"], fondo: ["Vainilla", "Ámbar", "Haba tonka"] },
    descripcion: "Dulce y ambarado, con toffee, canela y vainilla.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "giorgio armani|stronger with you parfum|Parfum": {
    notas: { salida: ["Pimienta rosa", "Mandarina"], corazon: ["Lavanda", "Canela", "Salvia"], fondo: ["Vainilla", "Castaña", "Cuero"] },
    descripcion: "Especiado y dulce, con lavanda y un fondo de vainilla, castaña y cuero.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "giorgio armani|stronger with you powerfully|null": {
    notas: { salida: ["Cereza", "Mandarina"], corazon: ["Especias", "Lavanda"], fondo: ["Vainilla", "Castaña", "Ámbar de madera"] },
    descripcion: "Dulce y frutal, con cereza al inicio y vainilla con castaña de fondo.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "giorgio armani|stronger with you spices|null": {
    notas: { salida: ["Pimienta", "Mandarina"], corazon: ["Azafrán", "Clavo de olor", "Canela"], fondo: ["Vainilla bourbon", "Castaña", "Dátil", "Cuero"] },
    descripcion: "Especiado y cálido, con azafrán, canela y un fondo de vainilla y dátil.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "giorgio armani|sì intense|null": {
    genero: "femenino",
  },
  "jean paul gaultier|divine couture|null": {
    notas: { salida: ["Bergamota", "Frambuesa"], corazon: ["Ylang-ylang", "Jazmín", "Geranio"], fondo: ["Benjuí", "Vainilla", "Ámbar"] },
    descripcion: "Floral, frutal y dulce, con frambuesa al inicio y vainilla de fondo.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "jean paul gaultier|divine|EDP": {
    notas: { salida: ["Calipsona", "Bergamota", "Frutos rojos"], corazon: ["Lirio", "Ylang-ylang", "Jazmín"], fondo: ["Merengue", "Almizcle", "Pachulí"] },
    descripcion: "Floral y dulce, con un toque salino y fondo de merengue y almizcle.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "jean paul gaultier|divine le parfum|Parfum": {
    notas: { salida: ["Notas solares", "Lirio"], corazon: ["Frangipani", "Sal marina"], fondo: ["Ámbar", "Benjuí"] },
    descripcion: "Floral blanco con toque salino y fondo ambarado.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "jean paul gaultier|la belle|EDP": {
    descripcion: "Dulce y vainillado, con pera en la salida.",
    familia: "Gourmand / Dulce", genero: "femenino",
  },
  "jean paul gaultier|la belle paradise garden|EDP": {
    notas: { salida: ["Loto azul"], corazon: ["Iris"], fondo: ["Vainilla"] },
    descripcion: "Floral y polvoriento, con iris y vainilla suave.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "jean paul gaultier|la belle rosea|EDP": {
    notas: { salida: ["Acorde acuático", "Bergamota"], corazon: ["Peonía", "Rosa", "Violeta"], fondo: ["Vainilla", "Almizcle", "Cedro"] },
    descripcion: "Floral y fresco, con peonía y rosa sobre un fondo suave de vainilla.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "jean paul gaultier|le beau|EDT": {
    notas: { salida: ["Bergamota"], corazon: ["Coco"], fondo: ["Haba tonka"] },
    descripcion: "Fresco y dulce a la vez, con coco y haba tonka marcados.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "jean paul gaultier|le beau le parfum|Parfum": {
    notas: { salida: ["Piña", "Iris", "Jengibre", "Ciprés"], corazon: ["Coco", "Notas amaderadas"], fondo: ["Haba tonka", "Sándalo", "Ámbar"] },
    descripcion: "Dulce y tropical, con coco, haba tonka y sándalo.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "jean paul gaultier|le beau paradise garden|EDP": {
    notas: { salida: ["Notas acuáticas", "Menta", "Jengibre"], corazon: ["Coco salado", "Higo verde"], fondo: ["Sándalo", "Haba tonka"] },
    descripcion: "Fresco y verde, con coco, higo y menta.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "jean paul gaultier|le male elixir absolu|Parfum": {
    notas: { salida: ["Ciruela", "Canela", "Cardamomo", "Bergamota"], corazon: ["Lavanda", "Davana", "Artemisa"], fondo: ["Haba tonka", "Benjuí", "Pachulí"] },
    descripcion: "Dulce y especiado, con ciruela y lavanda sobre un fondo de haba tonka.",
    genero: "masculino",
  },
  "jean paul gaultier|scandal pour homme absolu|null": {
    notas: { salida: ["Mirabel"], corazon: ["Castaña"], fondo: ["Sándalo"] },
    descripcion: "Dulce y frutal, con castaña y sándalo.",
    genero: "masculino",
  },
  "jean paul gaultier|scandal pour homme le parfum|Parfum": {
    notas: { salida: ["Geranio"], corazon: ["Haba tonka"], fondo: ["Sándalo"] },
    descripcion: "Dulce y amaderado, con haba tonka y sándalo.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "lancôme|idôle aura|EDP": {
    notas: { salida: ["Sal", "Rosa", "Bergamota"], corazon: ["Rosa", "Jazmín"], fondo: ["Vainilla bourbon", "Almizcle", "Heliotropo"] },
    descripcion: "Rosa con un toque salino y fondo de vainilla y almizcle.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "lancôme|idôle|EDP|50": {
    notas: { salida: ["Pera", "Bergamota", "Pimienta rosa"], corazon: ["Rosa", "Jazmín"], fondo: ["Almizcle blanco", "Vainilla", "Pachulí", "Cedro"] },
    descripcion: "Floral y suave, con rosa y jazmín sobre almizcle y vainilla.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "lancôme|idôle|EDT": {
    notas: { salida: ["Té verde", "Bergamota"], corazon: ["Rosa damascena", "Agua de rosas"], fondo: ["Almizcle", "Pachulí", "Cedro", "Vainilla bourbon"] },
    descripcion: "Fresco y floral, con té verde y rosa sobre un fondo de almizcle.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "lancôme|idôle nectar|EDP": {
    notas: { salida: ["Rosa"], corazon: ["Caramelo", "Pochoclo"], fondo: ["Vainilla"] },
    descripcion: "Rosa dulce con caramelo y vainilla, bien golosa.",
    familia: "Gourmand / Dulce", genero: "femenino",
  },
  "lancôme|idôle now|EDP": {
    notas: { salida: ["Rosa"], corazon: ["Orquídea"], fondo: ["Vainilla"] },
    descripcion: "Rosa empolvada con orquídea y vainilla.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "lancôme|la nuit trésor|EDP": {
    notas: { salida: ["Pera", "Mandarina", "Bergamota"], corazon: ["Frutilla", "Rosa negra", "Orquídea de vainilla"], fondo: ["Praliné", "Caramelo", "Vainilla"] },
    descripcion: "Dulce y frutal, con vainilla, caramelo y praliné de fondo.",
    genero: "femenino",
  },
  "lancôme|la nuit trésor intense|null": {
    notas: { salida: ["Rosa damascena"], corazon: ["Cereza ácida"], fondo: ["Leche de almendras", "Vainilla", "Maderas"] },
    descripcion: "Rosa y cereza sobre un fondo cremoso de almendra y vainilla.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "lancôme|la nuit trésor le parfum|Parfum": {
    notas: { salida: ["Grosella negra"], corazon: ["Rosa"], fondo: ["Cacao", "Pachulí"] },
    descripcion: "Rosa con grosella negra y cacao amargo de fondo.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "lancôme|la nuit trésor à la folie|EDP": {
    notas: { salida: ["Grosella roja", "Pimienta rosa", "Pera", "Bergamota"], corazon: ["Rosa damascena", "Violeta", "Peonía", "Jazmín"], fondo: ["Vainilla bourbon", "Haba tonka", "Benjuí", "Nuez moscada"] },
    descripcion: "Dulce y floral, con rosa y fondo muy vainillado.",
    genero: "femenino",
  },
  "lancôme|la vie est belle iris absolu|null": {
    notas: { salida: ["Grosella negra", "Higo", "Flor de azahar"], corazon: ["Flor de azahar", "Jazmín"], fondo: ["Iris", "Acorde gourmand", "Pachulí"] },
    descripcion: "Dulce y empolvado, con iris y flor de azahar.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "lancôme|la vie est belle l'elixir|EDP": {
    notas: { salida: ["Frambuesa", "Licor", "Bergamota de Calabria"], corazon: ["Hoja de violeta", "Rosa"], fondo: ["Manteca de cacao", "Cuero", "Cedro"] },
    descripcion: "Frutal y goloso, con rosa y un fondo de cacao y cuero.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "lancôme|la vie est belle rose extraordinaire|EDP": {
    notas: { salida: ["Bergamota", "Naranja", "Tallos verdes"], corazon: ["Rosa damascena", "Rosa", "Agua de rosas", "Iris"], fondo: ["Ambroxan", "Almizcle", "Maderas", "Sándalo"] },
    descripcion: "Rosa dulce y cremosa con iris y fondo de maderas y almizcle.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "lancôme|miracle|EDP|50": {
    notas: { salida: ["Lichi", "Fresia"], corazon: ["Magnolia", "Pimienta", "Jengibre"], fondo: ["Jazmín", "Almizcle", "Ámbar"] },
    descripcion: "Floral y frutal con un toque especiado, de fondo cálido.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "lattafa|angham|null": {
    notas: { salida: ["Jengibre", "Mandarina", "Pimienta rosa"], corazon: ["Lavanda", "Praliné", "Cacao", "Jazmín"], fondo: ["Vainilla", "Ámbar", "Almizcle"] },
    descripcion: "Gourmand de vainilla con lavanda y praliné, dulce y cálido.",
    familia: "Gourmand / Dulce", genero: "unisex",
  },
  "lattafa|haya|null": {
    notas: { salida: ["Champagne", "Frutilla", "Mandarina", "Naranja sanguina"], corazon: ["Gardenia", "Jazmín", "Orquídea de vainilla"], fondo: ["Ámbar", "Sándalo", "Castaña"] },
    descripcion: "Frutal y floral, con frutilla y champagne arriba y fondo de ámbar.",
    genero: "femenino",
  },
  "lattafa|hayaati florence|null": {
    notas: { salida: ["Lichi", "Pomelo", "Grosella roja"], corazon: ["Rosa", "Durazno", "Cedro"], fondo: ["Vainilla", "Praliné", "Ámbar"] },
    descripcion: "Frutal y dulce, con lichi y pomelo arriba y fondo de vainilla y praliné.",
    genero: "femenino",
  },
  "louis vuitton|afternoon swim|EDP": {
    descripcion: "Cítrico y fresco, con mandarina y bergamota. Liviano para el verano.",
    familia: "Cítrico / Fresco", genero: "unisex",
  },
  "louis vuitton|attrape-rêves|null": {
    notas: { salida: ["Lichi", "Jengibre", "Bergamota"], corazon: ["Peonía", "Rosa", "Cacao"], fondo: ["Pachulí"] },
    descripcion: "Floral y frutal con lichi y rosa, y un fondo de cacao y pachulí.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "louis vuitton|california dream|EDP": {
    descripcion: "Cítrico y suave, con mandarina y un fondo de almizcle y benjuí.",
    familia: "Cítrico / Fresco", genero: "unisex",
  },
  "louis vuitton|city of stars|null": {
    notas: { salida: ["Naranja sanguina", "Lima", "Mandarina sanguina", "Limón"], corazon: ["Flor de tiaré"], fondo: ["Notas empolvadas", "Almizcle", "Sándalo"] },
    descripcion: "Cítrico y empolvado, con tiaré y almizcle. Fresco y suave.",
    familia: "Cítrico / Fresco", genero: "unisex",
  },
  "louis vuitton|cœur battant|null": {
    notas: { salida: ["Pera", "Cascalone", "Ambrette"], corazon: ["Jazmín egipcio", "Ylang-ylang", "Narciso"], fondo: ["Pachulí", "Musgo"] },
    descripcion: "Floral con pera y jazmín, apoyado en un fondo de pachulí y musgo.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "louis vuitton|fleur du désert|null": {
    notas: { salida: ["Miel", "Canela"], corazon: ["Jazmín", "Rosa", "Flor de azahar"], fondo: ["Oud", "Ambrette", "Ambroxan"] },
    descripcion: "Floral y oriental, con miel, canela y oud. Cálido y envolvente.",
    familia: "Oriental / Oud", genero: "unisex",
  },
  "louis vuitton|imagination|null": {
    notas: { salida: ["Cidra", "Bergamota de Calabria", "Naranja de Sicilia"], corazon: ["Neroli", "Jengibre", "Canela"], fondo: ["Té negro", "Ambroxan", "Guayaco", "Incienso"] },
    descripcion: "Cítrico con té negro y jengibre, fresco y elegante sin ser pesado.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "louis vuitton|l'immensité|null": {
    notas: { salida: ["Pomelo", "Jengibre", "Bergamota"], corazon: ["Notas acuáticas", "Romero", "Salvia", "Geranio"], fondo: ["Ambroxan", "Ámbar", "Láudano"] },
    descripcion: "Fresco y especiado, con pomelo y jengibre sobre un fondo de ámbar y ambroxan.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "louis vuitton|lvers|null": {
    notas: { salida: ["Gálbano", "Bergamota"], corazon: ["Jengibre", "Notas solares"], fondo: ["Sándalo", "Cedro"] },
    descripcion: "Aromático y amaderado, con gálbano y jengibre. Fresco y limpio.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "louis vuitton|les sables roses|null": {
    descripcion: "Rosa intensa con oud y azafrán, cálido y especiado.",
    familia: "Oriental / Oud", genero: "unisex",
  },
  "louis vuitton|matière noire|null": {
    notas: { salida: ["Grosella negra", "Notas acuáticas"], corazon: ["Rosa", "Ciclamen", "Narciso", "Jazmín"], fondo: ["Oud", "Pachulí", "Incienso", "Benjuí"] },
    descripcion: "Floral oscuro con oud, pachulí e incienso, de perfil intenso.",
    familia: "Oriental / Oud", genero: "femenino",
  },
  "louis vuitton|météore|null": {
    notas: { salida: ["Bergamota de Calabria", "Mandarina", "Naranja de Sicilia"], corazon: ["Neroli", "Pimienta", "Pimienta rosa", "Nuez moscada"], fondo: ["Vetiver"] },
    descripcion: "Cítrico y especiado, con neroli y pimienta sobre vetiver. Fresco y masculino.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "louis vuitton|nouveau monde|null": {
    genero: "masculino",
  },
  "louis vuitton|nuit de feu|null": {
    descripcion: "Ahumado, con incienso, cuero y oud. Intenso y oscuro.",
    familia: "Oriental / Oud", genero: "unisex",
  },
  "louis vuitton|ombré nomade|null": {
    descripcion: "Oud con rosa, frambuesa e incienso, intenso y ahumado.",
    familia: "Oriental / Oud", genero: "unisex",
  },
  "louis vuitton|on the beach|EDP": {
    notas: { salida: ["Yuzu", "Neroli"], corazon: ["Romero", "Tomillo", "Pimienta rosa"], fondo: ["Ciprés"] },
    descripcion: "Cítrico y aromático, con yuzu y tomillo. Fresco para días de playa.",
    familia: "Cítrico / Fresco", genero: "unisex",
  },
  "louis vuitton|orage|null": {
    notas: { salida: ["Bergamota", "Pomelo"], corazon: ["Pimienta", "Iris"], fondo: ["Pachulí", "Vetiver", "Almizcle blanco"] },
    descripcion: "Verde y amaderado, con iris y pachulí sobre vetiver.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "louis vuitton|pacific chill|EDP": {
    notas: { salida: ["Cidra", "Menta", "Naranja", "Limón"], corazon: ["Damasco", "Albahaca", "Rosa"], fondo: ["Higo", "Dátil", "Ambrette"] },
    descripcion: "Frutal y fresco, con cítricos, menta y damasco.",
    familia: "Floral / Frutal", genero: "unisex",
  },
  "louis vuitton|spell on you|null": {
    notas: { salida: ["Violeta", "Iris", "Notas verdes"], corazon: ["Rosa", "Jazmín"], fondo: ["Durazno", "Almizcle blanco", "Acacia"] },
    descripcion: "Floral y empolvado, con violeta e iris. Suave y delicado.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "louis vuitton|sun song|null": {
    notas: { salida: ["Cidra"], corazon: ["Flor de azahar"], fondo: ["Almizcle"] },
    descripcion: "Cítrico y floral, con flor de azahar y almizcle. Liviano y luminoso.",
    genero: "unisex",
  },
  "louis vuitton|elves|null": {
    notas: { salida: ["Durazno", "Grosella negra", "Jengibre", "Canela"], corazon: ["Rosa", "Leche de coco", "Lirio de los valles"], fondo: ["Ambroxan", "Pachulí"] },
    descripcion: "Floral y frutal, con rosa y durazno sobre ambroxan.",
    genero: "femenino",
  },
  "louis vuitton|étoile filante|EDP": {
    notas: { salida: ["Frutilla"], corazon: ["Osmanthus", "Jazmín", "Magnolia"], fondo: ["Almizcle blanco"] },
    descripcion: "Floral y frutal, con frutilla arriba y magnolia y jazmín en el corazón.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "maison alhambra|delilah|null": {
    notas: { salida: ["Ruibarbo", "Lichi", "Bergamota"], corazon: ["Rosa", "Peonía", "Lirio"], fondo: ["Almizcle blanco", "Cashmeran", "Vainilla"] },
    descripcion: "Floral y frutal, con lichi y rosa sobre un fondo suave de almizcle y vainilla.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "maison alhambra|jean lowe fantasme|null": {
    genero: "unisex",
  },
  "maison alhambra|jean lowe vibe|null": {
    notas: { salida: ["Menta", "Cidra", "Naranja", "Limón"], corazon: ["Damasco", "Albahaca", "Rosa", "Semillas de zanahoria"], fondo: ["Higo", "Ambrette", "Dátil"] },
    descripcion: "Fresco y frutal, con menta y cítricos arriba y damasco en el corazón.",
    familia: "Amaderado / Especiado", genero: "unisex",
  },
  "maison alhambra|la vivacité|null": {
    notas: { salida: ["Grosella negra", "Pera"], corazon: ["Iris", "Flor de azahar", "Jazmín"], fondo: ["Pachulí", "Vainilla", "Praliné", "Haba tonka"] },
    descripcion: "Frutal y dulce, con pera y grosella arriba y fondo de vainilla y praliné.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "maison alhambra|léonie|null": {
    notas: { salida: ["Lavanda", "Mandarina", "Petitgrain", "Grosella negra"], corazon: ["Lavanda", "Flor de azahar", "Jazmín"], fondo: ["Almizcle", "Vainilla", "Cedro", "Ámbar gris"] },
    descripcion: "Lavanda y flor de azahar sobre un fondo de vainilla y almizcle.",
    genero: "femenino",
  },
  "maison alhambra|léonie intense|null": {
    notas: { salida: ["Lavanda", "Mandarina", "Grosella negra", "Petitgrain"], corazon: ["Lavanda", "Jazmín", "Flor de azahar"], fondo: ["Vainilla", "Ámbar", "Cedro", "Almizcle"] },
    descripcion: "Más dulce y cálido que el Léonie común, con lavanda y vainilla.",
    genero: "femenino",
  },
  "maison alhambra|sceptre malachite|null": {
    notas: { salida: ["Mandarina verde", "Bergamota", "Grosella negra"], corazon: ["Lavanda", "Pimienta rosa", "Jazmín"], fondo: ["Ámbar", "Almizcle", "Maderas", "Vetiver"] },
    descripcion: "Frutal y fresco, con mandarina verde arriba y fondo de ámbar y maderas.",
    familia: "Amaderado / Especiado", genero: "unisex",
  },
  "maison alhambra|yeah! man|null": {
    genero: "masculino",
  },
  "mast perfume|rome melancholia|null": {
    notas: { salida: ["Frutas amarillas"], corazon: ["Flores blancas", "Lavanda", "Caramelo", "Violeta"], fondo: ["Ámbar blanco"] },
    descripcion: "Floral y dulce, con violeta y caramelo sobre ámbar blanco.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "montale|amber musk|EDP": {
    notas: { salida: ["Ámbar"], corazon: ["Almizcle blanco"], fondo: ["Ámbar gris", "Cedro"] },
    descripcion: "Almizcle y ámbar suaves, limpio y envolvente.",
    familia: "Oriental / Oud", genero: "unisex",
  },
  "montale|aqua palma|EDP": {
    notas: { salida: ["Mandarina", "Bergamota", "Cardamomo", "Pimienta"], corazon: ["Tuberosa", "Rosa", "Jengibre", "Sándalo"], fondo: ["Madera de teca", "Ámbar", "Vainilla", "Haba tonka"] },
    descripcion: "Frutal y fresco, con mandarina y cardamomo y un fondo de vainilla y teca.",
    genero: "unisex",
  },
  "montale|arabians tonka|EDP": {
    notas: { salida: ["Azafrán", "Bergamota"], corazon: ["Oud", "Rosa"], fondo: ["Haba tonka", "Caña de azúcar", "Ámbar", "Almizcle blanco"] },
    descripcion: "Dulce y oriental, con oud y rosa sobre haba tonka y azúcar.",
    familia: "Oriental / Oud", genero: "unisex",
  },
  "montale|black aoud|EDP": {
    notas: { salida: ["Limón", "Mandarina", "Oud", "Azafrán"], corazon: ["Rosa", "Pachulí"], fondo: ["Cuero", "Guayaco", "Sándalo", "Almizcle blanco"] },
    descripcion: "Oud con rosa y cuero, intenso y oscuro.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "montale|dark purple|EDP": {
    notas: { salida: ["Ciruela", "Naranja"], corazon: ["Rosa", "Geranio", "Pachulí", "Frutos rojos"], fondo: ["Ámbar gris", "Madera de teca", "Almizcle blanco"] },
    descripcion: "Frutal y floral, con ciruela y rosa sobre un fondo de ámbar y teca.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "montale|intense café|EDP": {
    notas: { salida: ["Notas florales"], corazon: ["Rosa", "Café"], fondo: ["Ámbar", "Vainilla", "Almizcle blanco"] },
    descripcion: "Café y rosa sobre un fondo dulce de vainilla y ámbar.",
    genero: "unisex",
  },
  "montale|intense roses musk|null": {
    notas: { salida: ["Limón", "Pétalos de rosa"], corazon: ["Rosa"], fondo: ["Ámbar", "Almizcle blanco"] },
    descripcion: "Rosa y almizcle, limpio y con un fondo ambarado.",
    genero: "femenino",
  },
  "montale|pure gold|EDP": {
    notas: { salida: ["Mandarina", "Bergamota", "Durazno", "Piña"], corazon: ["Rosa", "Pachulí", "Lirio de los valles", "Violeta"], fondo: ["Ámbar", "Musgo de roble", "Almizcle blanco"] },
    descripcion: "Floral y frutal, con durazno y piña arriba y rosa en el corazón.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "montale|rose elixir|EDP": {
    notas: { salida: ["Mandarina", "Naranja", "Bergamota", "Coco"], corazon: ["Rosa", "Flor de naranjo", "Jazmín", "Violeta"], fondo: ["Almizcle", "Musgo de roble", "Azúcar morena", "Ámbar"] },
    descripcion: "Rosa frutal y dulce, con mandarina arriba y un fondo de azúcar y almizcle.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "montale|roses musk|EDP": {
    notas: { salida: ["Limón", "Pétalos de rosa"], corazon: ["Rosa"], fondo: ["Ámbar", "Almizcle blanco"] },
    descripcion: "Rosa limpia con almizcle y un toque de ámbar.",
    genero: "femenino",
  },
  "montale|sensual instinct|EDP": {
    notas: { salida: ["Bergamota", "Mandarina", "Cardamomo", "Azafrán"], corazon: ["Jazmín", "Rosa", "Tiramisú", "Pachulí"], fondo: ["Cacao", "Café", "Vainilla", "Musgo de roble"] },
    descripcion: "Gourmand de café, cacao y vainilla con rosa en el corazón.",
    familia: "Gourmand / Dulce", genero: "unisex",
  },
  "montale|starry nights|EDP": {
    notas: { salida: ["Bergamota", "Limón"], corazon: ["Rosa", "Jazmín", "Pachulí"], fondo: ["Ámbar", "Vainilla", "Almizcle blanco"] },
    descripcion: "Floral con rosa y jazmín sobre un fondo cálido de vainilla y ámbar.",
    familia: "Floral / Frutal", genero: "unisex",
  },
  "montale|sweet flowers|EDP": {
    notas: { salida: ["Bergamota", "Durazno", "Jengibre", "Algodón de azúcar"], corazon: ["Jazmín", "Tuberosa", "Violeta", "Pachulí"], fondo: ["Vainilla", "Almizcle blanco", "Sándalo", "Musgo de roble"] },
    descripcion: "Dulce y floral, con durazno, algodón de azúcar y fondo de vainilla.",
    familia: "Gourmand / Dulce", genero: "femenino",
  },
  "mugler|alien|EDP": {
    notas: { salida: ["Jazmín sambac"], corazon: ["Cashmeran"], fondo: ["Ámbar"] },
    descripcion: "Floral blanco con ámbar. Jazmín intenso y fondo cálido.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "mugler|alien goddess|EDP": {
    notas: { salida: ["Agua de coco", "Bergamota"], corazon: ["Jazmín", "Heliotropo"], fondo: ["Vainilla bourbon", "Cashmeran"] },
    descripcion: "Floral blanco con coco y vainilla. Cremoso y luminoso.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "mugler|alien pulp|EDP": {
    notas: { salida: ["Frambuesa", "Cáscara de limón"], corazon: ["Jazmín", "Mandarina verde", "Naranja dulce"], fondo: ["Almizcle", "Cashmeran", "Vainillina"] },
    descripcion: "Frutal y almizclado, con frambuesa y jazmín. Fresco y dulce.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "mugler|angel|EDP": {
    descripcion: "Gourmand intenso: pachulí, chocolate, caramelo y vainilla. Dulce y con mucha presencia.",
    familia: "Gourmand / Dulce", genero: "femenino",
  },
  "mugler|angel elixir|Elixir": {
    notas: { salida: ["Pimienta rosa"], corazon: ["Jazmín", "Ylang-ylang", "Flor de azahar", "Sándalo"], fondo: ["Vainilla bourbon", "Ámbar"] },
    descripcion: "Floral blanco con sándalo, vainilla y ámbar. Cálido y cremoso.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "mugler|angel nova|EDP": {
    notas: { salida: ["Frambuesa", "Lichi"], corazon: ["Rosa"], fondo: ["Akigalawood", "Benjuí"] },
    descripcion: "Frutal y floral, con frambuesa, lichi y rosa sobre un fondo amaderado.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "narciso rodriguez|all of me|EDP": {
    notas: { salida: ["Magnolia"], corazon: ["Rosa", "Geranio"], fondo: ["Almizcle", "Sándalo"] },
    descripcion: "Floral suave con almizcle y sándalo.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "narciso rodriguez|all of me intense|EDP": {
    notas: { salida: ["Iris negro", "Jazmín sambac"], corazon: ["Rosa", "Tuberosa", "Geranio"], fondo: ["Almizcle", "Sándalo", "Vainilla"] },
    descripcion: "Floral más cálido, con tuberosa, almizcle y vainilla.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "narciso rodriguez|for her|EDP": {
    notas: { salida: ["Rosa", "Durazno"], corazon: ["Almizcle", "Ámbar"], fondo: ["Pachulí", "Sándalo"] },
    descripcion: "Almizclado y sensual, con rosa y durazno sobre pachulí.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "narciso rodriguez|for her intense|EDP": {
    genero: "femenino",
  },
  "narciso rodriguez|for her|EDT": {
    notas: { salida: ["Flor de naranjo africana", "Osmanthus", "Bergamota"], corazon: ["Almizcle", "Ámbar"], fondo: ["Vetiver", "Pachulí", "Vainilla"] },
    descripcion: "Floral y almizclado, con ámbar y vetiver de fondo.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "narciso rodriguez|for him bleu noir|EDP": {
    notas: { salida: ["Bergamota", "Pimienta negra"], corazon: ["Almizcle"], fondo: ["Cedro azul", "Ébano"] },
    descripcion: "Almizclado y amaderado, con toque de pimienta.",
    genero: "masculino",
  },
  "narciso rodriguez|for him bleu noir parfum|Parfum": {
    notas: { salida: ["Cardamomo", "Ciprés", "Bergamota", "Mandarina"], corazon: ["Iris", "Almizcle", "Gamuza"], fondo: ["Haba tonka", "Sándalo", "Cuero", "Vetiver"] },
    descripcion: "Amaderado y almizclado, con iris, gamuza y cuero.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "narciso rodriguez|for him vetiver musc|EDT": {
    notas: { salida: ["Ciprés", "Cardamomo", "Nuez moscada"], corazon: ["Almizcle", "Geranio", "Algas rojas", "Lavanda"], fondo: ["Vetiver", "Cedro", "Pachulí"] },
    descripcion: "Fresco y aromático, con vetiver y almizcle.",
    genero: "masculino",
  },
  "narciso rodriguez|musc noir|EDP": {
    notas: { salida: ["Ciruela"], corazon: ["Almizcle", "Heliotropo"], fondo: ["Gamuza"] },
    descripcion: "Almizclado y dulce, con ciruela y un fondo de gamuza.",
    genero: "femenino",
  },
  "narciso rodriguez|musc noir rose|EDP": {
    notas: { salida: ["Ciruela", "Pimienta rosa", "Bergamota"], corazon: ["Almizcle", "Rosa", "Tuberosa"], fondo: ["Vainilla"] },
    descripcion: "Rosa y tuberosa almizcladas, con ciruela al inicio y vainilla de fondo.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "narciso rodriguez|musc nude|EDP": {
    notas: { salida: ["Flores blancas", "Jazmín", "Pimienta rosa"], corazon: ["Almizcle", "Rosa damascena", "Flor de azahar"], fondo: ["Haba tonka", "Pachulí", "Cedro"] },
    descripcion: "Floral blanco y almizclado, suave y empolvado.",
    genero: "femenino",
  },
  "paco rabanne|1 million black|null": {
    notas: { salida: ["Piña", "Cardamomo", "Naranja sanguina"], corazon: ["Vainilla", "Coco", "Salvia"], fondo: ["Haba tonka", "Ébano", "Pachulí"] },
    descripcion: "Dulce y tropical: piña tostada y vainilla sobre un fondo amaderado.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "paco rabanne|1 million royal parfum|Parfum": {
    notas: { salida: ["Cardamomo", "Mandarina", "Bergamota"], corazon: ["Lavanda", "Salvia", "Hoja de violeta"], fondo: ["Benjuí", "Cedro", "Pachulí"] },
    descripcion: "Ámbar especiado con cardamomo y benjuí. Cálido y envolvente.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "paco rabanne|fame|EDP": {
    notas: { salida: ["Mango", "Bergamota"], corazon: ["Jazmín", "Incienso"], fondo: ["Vainilla", "Sándalo"] },
    descripcion: "Frutal y floral, con mango y jazmín sobre sándalo e incienso.",
    genero: "femenino",
  },
  "paco rabanne|fame intense|null": {
    notas: { salida: ["Agua de coco", "Bergamota", "Pimienta rosa"], corazon: ["Incienso", "Ylang-ylang", "Jazmín"], fondo: ["Sándalo", "Almizcle", "Cedro"] },
    descripcion: "Floral blanco con incienso y sándalo. Cálido y cremoso.",
    familia: "Amaderado / Especiado", genero: "femenino",
  },
  "paco rabanne|fame parfum|Parfum": {
    notas: { salida: ["Mango", "Bergamota", "Pimienta rosa"], corazon: ["Jazmín", "Incienso", "Pachulí"], fondo: ["Sándalo", "Benjuí", "Almizcle"] },
    descripcion: "Mango y jazmín con un fondo de incienso, benjuí y sándalo. Cálido y envolvente.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "paco rabanne|invictus elixir|null": {
    notas: { salida: ["Notas minerales", "Sal", "Pomelo"], corazon: ["Coco", "Ciprés", "Lavanda"], fondo: ["Vainilla", "Musgo", "Cedro", "Benjuí"] },
    descripcion: "Vainilla con coco y notas minerales, con un toque salino. Fresco y dulce a la vez.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "paco rabanne|invictus parfum|Parfum|200": {
    notas: { salida: ["Notas marinas", "Lavanda", "Pimienta rosa"], corazon: ["Jabón", "Hoja de violeta", "Mirto"], fondo: ["Almizcle", "Cashmeran", "Sándalo"] },
    descripcion: "Limpio y jabonoso, con lavanda y almizcle. Fresco y discreto.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "paco rabanne|invictus victory absolu|null": {
    notas: { salida: ["Pimienta negra"], corazon: ["Ámbar", "Ámbar gris", "Maderas"], fondo: ["Sándalo", "Incienso", "Pachulí"] },
    descripcion: "Ámbar y maderas con pimienta negra e incienso. Cálido y especiado.",
    familia: "Oriental / Oud", genero: "masculino",
  },
  "paco rabanne|invictus victory|EDP|200": {
    notas: { salida: ["Pimienta rosa", "Limón"], corazon: ["Incienso", "Lavanda"], fondo: ["Vainilla", "Haba tonka", "Ámbar"] },
    descripcion: "Vainilla y ámbar con lavanda e incienso. Dulce, cálido y de noche.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "paco rabanne|invictus victory elixir|Elixir|100": {
    notas: { salida: ["Lavanda", "Cardamomo", "Pimienta negra"], corazon: ["Incienso", "Pachulí"], fondo: ["Vainilla", "Haba tonka"] },
    descripcion: "Vainilla con lavanda, cardamomo e incienso. Dulce y especiado, para la noche.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "paco rabanne|lady million|EDP": {
    notas: { salida: ["Frambuesa", "Neroli", "Limón"], corazon: ["Jazmín", "Flor de azahar", "Gardenia"], fondo: ["Miel", "Pachulí", "Ámbar"] },
    descripcion: "Floral blanco con miel y frambuesa. Dulce y luminoso.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "paco rabanne|lady million empire|EDP": {
    notas: { salida: ["Naranja", "Neroli", "Grosella"], corazon: ["Magnolia", "Flor de azahar", "Osmanthus"], fondo: ["Coñac", "Pachulí", "Almizcle blanco"] },
    descripcion: "Frutal y floral, con magnolia, osmanto y un fondo de coñac y pachulí.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "paco rabanne|lady million fabulous|null": {
    notas: { salida: ["Mandarina", "Pimienta rosa"], corazon: ["Tuberosa", "Notas solares", "Jazmín", "Ylang-ylang"], fondo: ["Vainilla", "Haba tonka", "Musgo"] },
    descripcion: "Floral blanco con tuberosa y vainilla. Cremoso, dulce y cálido.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "paco rabanne|lady million royal|EDP|50": {
    notas: { salida: ["Granada"], corazon: ["Flores blancas"], fondo: ["Maderas"] },
    descripcion: "Frutal y floral blanco, con granada arriba y fondo amaderado.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "paco rabanne|million gold|EDP": {
    descripcion: "Amaderado y especiado, con sándalo, cedro y mandarina.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "paco rabanne|million gold elixir|Elixir": {
    notas: { salida: ["Mandarina amarilla"], corazon: ["Sándalo"], fondo: ["Vainilla"] },
    descripcion: "Vainilla con sándalo y mandarina. Dulce, suave y amaderado.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "paco rabanne|million gold for her|null": {
    notas: { salida: ["Pera", "Rosa", "Lavanda"], corazon: ["Ylang-ylang", "Jazmín"], fondo: ["Vainilla", "Almizcle", "Musgo"] },
    descripcion: "Floral y dulce, con pera, jazmín y vainilla sobre almizcle.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "paco rabanne|million red for her|null": {
    notas: { salida: ["Coco", "Bergamota"], corazon: ["Ylang-ylang", "Lavanda", "Flores blancas"], fondo: ["Vainilla", "Cumarina", "Vainillina"] },
    descripcion: "Vainilla y coco con ylang-ylang. Dulce y cremoso.",
    familia: "Gourmand / Dulce", genero: "femenino",
  },
  "paco rabanne|olympéa|EDP": {
    notas: { salida: ["Jazmín de agua", "Mandarina verde", "Flor de jengibre"], corazon: ["Vainilla", "Sal"], fondo: ["Madera de cachemira", "Ámbar gris", "Sándalo"] },
    descripcion: "Vainilla salada con flores blancas y ámbar. Dulce y diferente.",
    familia: "Gourmand / Dulce", genero: "femenino",
  },
  "paco rabanne|olympéa flora|EDP": {
    notas: { salida: ["Grosella negra", "Sorbete", "Pimienta rosa"], corazon: ["Rosa", "Peonía"], fondo: ["Vainilla", "Pachulí", "Madera de cachemira", "Sal"] },
    descripcion: "Floral y frutal, con grosella, rosa y peonía sobre vainilla y pachulí.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "paco rabanne|olympéa parfum|Parfum": {
    notas: { salida: ["Salvia esclarea", "Pimienta rosa", "Acorde verde"], corazon: ["Jazmín", "Flor de azahar", "Rosa"], fondo: ["Vainilla", "Benjuí", "Almizcle"] },
    descripcion: "Floral blanco con vainilla y benjuí, y un toque verde al inicio.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "paco rabanne|olympéa solar|EDP": {
    notas: { salida: ["Flor de naranjo", "Cáscara de naranja", "Mandarina"], corazon: ["Notas solares", "Flor de tiaré", "Flores blancas", "Musgo de roble"], fondo: ["Ylang-ylang", "Benjuí"] },
    descripcion: "Floral blanco y cítrico, con azahar y tiaré. Luminoso y veraniego.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "paco rabanne|phantom|EDT|50": {
    notas: { salida: ["Lavanda", "Cáscara de limón", "Limón"], corazon: ["Manzana", "Notas terrosas", "Humo", "Pachulí"], fondo: ["Vainilla", "Lavanda", "Vetiver"] },
    descripcion: "Lavanda y limón con vainilla y vetiver. Aromático, dulce y moderno.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "paco rabanne|phantom elixir|Elixir|50": {
    notas: { salida: ["Notas marinas"], corazon: ["Notas minerales", "Oud"], fondo: ["Vainilla"] },
    descripcion: "Fresco y mineral con oud suave y fondo de vainilla.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "paco rabanne|phantom intense|null": {
    notas: { salida: ["Limón", "Flor de naranjo", "Lavanda"], corazon: ["Cardamomo", "Salvia esclarea"], fondo: ["Cedro", "Musgo de roble", "Ron", "Vainilla"] },
    descripcion: "Vainilla y lavanda con un toque de ron. Dulce y aromático.",
    familia: "Gourmand / Dulce", genero: "masculino",
  },
  "paco rabanne|phantom parfum|Parfum": {
    notas: { salida: ["Cardamomo", "Bergamota", "Ruibarbo", "Limón"], corazon: ["Lavanda", "Cedro", "Pachulí", "Geranio"], fondo: ["Vainilla", "Bálsamo de tolú", "Vetiver"] },
    descripcion: "Aromático con lavanda, cardamomo y ruibarbo sobre vainilla y vetiver.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "paco rabanne|phantom set|EDT": {
    descripcion: "Set de regalo: Phantom EDT de 100 ml más un frasco de viaje de 20 ml.",
  },
  "prada|paradoxe|EDP": {
    notas: { salida: ["Pera", "Mandarina", "Bergamota"], corazon: ["Flor de azahar", "Neroli", "Jazmín"], fondo: ["Vainilla", "Ámbar", "Almizcle blanco", "Benjuí"] },
    descripcion: "Floral y cremoso, con flor de azahar y vainilla. Suave y limpio.",
    genero: "femenino",
  },
  "ralph lauren|ralph's club elixir refill|Elixir": {
    notas: { salida: ["Mandarina verde", "Pomelo", "Cardamomo"], corazon: ["Salvia", "Lavandín", "Geranio", "Iris"], fondo: ["Pachulí", "Bálsamo de abeto", "Cuero", "Incienso"] },
    descripcion: "Fresco al inicio y después cálido y amaderado, con iris, pachulí e incienso. Pensado para uso masculino.",
    genero: "masculino",
  },
  "ralph lauren|ralph's club parfum|Parfum": {
    notas: { salida: ["Mandarina", "Manzana", "Cardamomo"], corazon: ["Lavandín", "Salvia", "Geranio"], fondo: ["Vetiver", "Pachulí", "Cashmeran"] },
    descripcion: "Amaderado y especiado, con cardamomo y manzana arriba y fondo de vetiver y pachulí.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "rasasi|hawas elixir|null": {
    notas: { salida: ["Menta", "Bergamota", "Artemisa"], corazon: ["Chocolate amargo", "Lavanda", "Benjuí"], fondo: ["Vainilla", "Haba tonka", "Almizcle blanco"] },
    descripcion: "Dulce y cálido, con vainilla y chocolate amargo y un toque de menta.",
    familia: "Gourmand / Dulce", genero: "unisex",
  },
  "rasasi|hawas kobra|null": {
    notas: { salida: ["Jengibre", "Bergamota", "Mandarina"], corazon: ["Té verde", "Neroli", "Canela"], fondo: ["Almizcle", "Maderas", "Ámbar"] },
    descripcion: "Fresco y especiado, con jengibre y té verde sobre maderas y almizcle.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "rasasi|hawas malibu|null": {
    notas: { salida: ["Piña", "Naranja", "Pomelo"], corazon: ["Ámbar", "Iris", "Lavanda"], fondo: ["Haba tonka", "Almizcle", "Pachulí", "Cashmeran"] },
    descripcion: "Frutal tropical, con piña y pomelo arriba y fondo de haba tonka y almizcle.",
    genero: "unisex",
  },
  "rasasi|hawas tropical|EDP": {
    notas: { salida: ["Agua de coco", "Hoja de higuera", "Jengibre"], corazon: ["Coco", "Higo", "Menta"], fondo: ["Sándalo", "Haba tonka", "Almizcle"] },
    descripcion: "Fresco y tropical, con coco, higo y menta. Liviano para el verano.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "rasasi|hawas verde|null": {
    descripcion: "Cítrico y aromático, con lima y romero. Fresco para el día.",
    familia: "Cítrico / Fresco", genero: "masculino",
  },
  "rayhaan|aquatica|null": {
    genero: "masculino",
  },
  "rayhaan|italia|null": {
    genero: "masculino",
  },
  "rayhaan|pacific aura|null": {
    genero: "masculino",
  },
  "riiffs|freeze|null": {
    genero: "masculino",
  },
  "riiffs|virtus|null": {
    genero: "masculino",
  },
  "tom ford|beau de jour|EDP": {
    notas: { salida: ["Lavanda"], corazon: ["Musgo de roble", "Romero", "Menta", "Geranio"], fondo: ["Pachulí", "Ámbar"] },
    descripcion: "Fougère clásico: lavanda, romero y musgo sobre pachulí y ámbar.",
    familia: "Amaderado / Especiado", genero: "masculino",
  },
  "tom ford|bitter peach|EDP": {
    notas: { salida: ["Durazno", "Naranja sanguina", "Cardamomo"], corazon: ["Ron", "Coñac", "Jazmín"], fondo: ["Vainilla", "Pachulí", "Haba tonka", "Sándalo"] },
    descripcion: "Durazno con ron y coñac sobre vainilla y pachulí. Dulce, cálido y envolvente.",
    familia: "Gourmand / Dulce", genero: "unisex",
  },
  "tom ford|café rose|EDP": {
    notas: { salida: ["Rosa turca", "Café"], corazon: ["Rosa búlgara", "Pachulí", "Cardamomo", "Cilantro"], fondo: ["Incienso", "Sándalo"] },
    descripcion: "Rosa con café y pachulí sobre incienso y sándalo. Cálido y especiado.",
    familia: "Floral / Frutal", genero: "femenino",
  },
  "tom ford|costa azzurra|EDP": {
    notas: { salida: ["Madera de deriva", "Algas", "Oud", "Cardamomo"], corazon: ["Ciprés", "Limón", "Mandarina amarilla", "Lavanda"], fondo: ["Incienso", "Vetiver", "Roble", "Vainilla"] },
    descripcion: "Aromático y marino, con limón y ciprés sobre incienso y vetiver. Fresco y seco.",
    familia: "Cítrico / Fresco", genero: "unisex",
  },
  "tom ford|rose prick|EDP": {
    notas: { salida: ["Pimienta de Sichuan", "Cúrcuma"], corazon: ["Rosa de mayo", "Rosa búlgara", "Rosa turca"], fondo: ["Pachulí", "Haba tonka"] },
    descripcion: "Rosa con un toque picante de pimienta y cúrcuma, y fondo de pachulí. Intenso y para usar tanto de día como de noche.",
    familia: "Floral / Frutal", genero: "unisex",
  },
  "valentino|born in roma donna coral fantasy|EDP": {
    notas: { salida: ["Kiwi", "Naranja de Brasil"], corazon: ["Jazmín", "Rosa", "Ambrette"], fondo: ["Almizcle blanco", "Cedro de Texas"] },
    descripcion: "Frutal y floral, con kiwi y naranja al inicio y almizcle blanco de fondo.",
    genero: "femenino",
  },
  "valentino|donna born in roma|EDP|100": {
    genero: "femenino",
  },
  "versace|dylan blue|EDT": {
    genero: "masculino",
  },
  "versace|eros|EDP": {
    genero: "masculino",
  },
  "versace|eros energy|EDP|200": {
    genero: "masculino",
  },
  "versace|eros najim parfum|Parfum": {
    genero: "masculino",
  },
  "versace|eros parfum|Parfum": {
    genero: "masculino",
  },
  "versace|bright crystal set|EDT": {
    descripcion: "Set de regalo: Bright Crystal EDT de 50 ml con crema corporal y gel de ducha.",
  },
  "versace|pour homme|EDT|100": {
    genero: "masculino",
  },
  "yves saint laurent|black opium glitter|null": {
    genero: "femenino",
  },
  "yves saint laurent|myslf set|EDP": {
    descripcion: "Cofre de regalo: MYSLF EDP de 40 ml más un frasco de 10 ml.",
  },
};

// Sin ficha verificada (no está en BESPOKE): NO se inventan notas ni familia.
// `notas` y `familiaOlfativa` quedan sin definir — la web muestra "consultanos
// cómo huele" y el producto no entra en el filtro por familia ni en el asesor
// — y la descripción se arma solo con datos reales de la fila.
const CONCENTRACION_LARGA = {
  EDT: "Eau de Toilette",
  EDP: "Eau de Parfum",
  Parfum: "Parfum",
  Elixir: "Elixir",
};

function descripcionNeutra({ casa, categoria, concentracion, volumen_ml }) {
  const tipo = categoria === "árabes" ? "Perfume árabe" : "Perfume de diseñador";
  // Sin concentración o sin tamaño confirmados: no se inventan, se omiten.
  const partes = [concentracion && CONCENTRACION_LARGA[concentracion], volumen_ml && `de ${volumen_ml} ml`].filter(Boolean);
  if (partes.length === 0) return `${tipo} de ${casa}, original y sellado.`;
  if (!concentracion) return `${tipo} de ${casa}: frasco de ${volumen_ml} ml, original y sellado.`;
  return `${tipo} de ${casa}: ${partes.join(" ")}, original y sellado.`;
}

// ── Género ───────────────────────────────────────────────────────────
// 1) palabra explícita en el nombre (máxima confianza)
// 2) línea de producto reconocible (mejor esfuerzo, ver diseño acordado)
// 3) BESPOKE.genero (perfumes de diseñador documentados)
// 4) "unisex" — default seguro: nunca se inventa un género sin base.
const RE_FEMENINO = /\b(women|woman|femme|female|her|lady|girl|donna)\b/;
const RE_MASCULINO = /\b(men|man|homme|male|uomo|his|him)\b/;

const GENERO_LINEA = [
  ["yara", "femenino"],
  ["khamrah", "unisex"],
  ["khamwah", "unisex"],
  ["asad", "masculino"],
  ["fakhar gold", "femenino"],
  ["confidential", "masculino"],
  ["maahir", "masculino"],
  ["musamam", "masculino"],
  ["qaed al fursan", "masculino"],
  ["sakeena", "femenino"],
  ["emaan", "femenino"],
  ["nebras", "femenino"],
  ["bade'e al oud", "unisex"],
  ["victoria", "femenino"],
  ["eclaire", "femenino"],
  ["atlas", "masculino"],
  ["teriaq", "unisex"],
  ["petra", "unisex"],
  ["ajayeb", "femenino"],
  ["mayar", "femenino"],
  ["blue oud", "unisex"],
  ["jasoor", "masculino"],
  ["give me gourmand", "femenino"],
  ["ajwad", "masculino"],
  ["vintage radio", "masculino"],
  ["afeef", "masculino"],
  ["hayaati", "femenino"],
  ["club de nuit maleka", "femenino"],
  ["club de nuit", "masculino"],
  ["odyssey", "masculino"],
  ["yum yum", "unisex"],
  ["9pm", "masculino"],
  ["9am", "masculino"],
  ["king femme", "femenino"],
  ["king", "masculino"],
  ["amber oud gold edition", "unisex"],
  ["aqua dubai", "masculino"],
  ["hawas pink", "femenino"],
  ["hawas", "masculino"],
  ["vulcan", "masculino"],
  ["liquid brun", "masculino"],
  ["azzure", "unisex"],
  ["cocoa morado", "femenino"],
  ["gosht espectre", "unisex"],
  ["aether extrait", "unisex"],
  ["irida extrait", "unisex"],
  ["pink eclipe", "femenino"],
  ["jean lowe", "unisex"],
  ["kingsman", "masculino"],
  ["la rouge baroque", "unisex"],
  ["lovely", "femenino"],
  ["philos pura", "unisex"],
  ["salvo", "masculino"],
  ["signatures n2", "unisex"],
  ["versencia jubilant essen", "unisex"],
  ["victoria flower", "femenino"],
  ["victorioso", "masculino"],
  ["sceptre amazonite", "unisex"],
  ["scandal", "femenino"],
  ["dolar violet", "femenino"],
  ["petale nectar", "femenino"],
  ["pivoine", "femenino"],
  ["born in roma uomo", "masculino"],
  ["donna born in roma", "femenino"],
  ["green stravaganza", "unisex"],
  ["voce viva", "femenino"],
  ["eros", "masculino"],
  ["cristal emerald", "femenino"],
  ["acqua di giò", "masculino"],
  ["acqua di gioia", "femenino"],
  ["my way", "femenino"],
  ["si passione", "femenino"],
  ["good girl", "femenino"],
  ["ch la bomba", "femenino"],
  ["ch 212 nyc", "femenino"],
  ["bottled", "masculino"],
  ["invictus", "masculino"],
  ["lady million royal", "femenino"],
  ["phantom", "masculino"],
  ["toy boy", "masculino"],
  ["paradoxe intense", "femenino"],
  ["devotion", "femenino"],
  ["the one", "unisex"],
  ["la vie est belle", "femenino"],
  ["miracle", "femenino"],
  ["trésor", "femenino"],
  ["idôle", "femenino"],
  ["allure homme", "masculino"],
  ["wanted", "masculino"],
  ["polo blue", "masculino"],
  ["polo red", "masculino"],
  ["euphoria", "femenino"],
  ["1 million", "masculino"],
];

function inferirGenero(casa, nombre, generoFicha) {
  // La ficha curada (BESPOKE) es la señal más confiable cuando existe.
  if (generoFicha) return generoFicha;
  const texto = `${casa} ${nombre}`.toLowerCase();
  if (RE_FEMENINO.test(texto)) return "femenino";
  if (RE_MASCULINO.test(texto)) return "masculino";
  for (const [patron, genero] of GENERO_LINEA) {
    if (texto.includes(patron)) return genero;
  }
  return "unisex";
}

// ── Longevidad / proyección ─────────────────────────────────────────
// Correlato estándar del mercado: a mayor concentración de aceite
// perfumado, más dura y más proyecta. No es medición de laboratorio.
const METRICAS_POR_CONCENTRACION = {
  EDT: { longevidad: 3, proyeccion: 3 },
  EDP: { longevidad: 4, proyeccion: 4 },
  Parfum: { longevidad: 5, proyeccion: 4 },
  Elixir: { longevidad: 5, proyeccion: 5 },
};

function limpiarNombre(nombre) {
  return nombre.replace(/\s+/g, " ").trim();
}

/**
 * Slug de una fila. Se calcula en una pasada previa y aparte porque
 * `buscarFoto` necesita conocer el conjunto COMPLETO de slugs del catálogo
 * antes de poder asignar ninguna foto (ver comentario en `buscarFoto`).
 */
// Volumen de la fila: número = ml; null = 100 (convención histórica);
// 0 = tamaño sin confirmar (no se muestra ni se inventa).
function volumenDeFila(volOverride) {
  if (volOverride === 0) return undefined;
  return volOverride ?? 100;
}

function calcularSlug(row, usedSlugs) {
  const [casa, nombreRaw, , volOverride, concentracion] = row;
  const nombre = limpiarNombre(nombreRaw);
  const volumen_ml = volumenDeFila(volOverride);

  const baseSlug = slugify(`${casa} ${nombre} ${volumen_ml ? `${volumen_ml}ml` : ""} ${concentracion ?? ""}`);
  let slug = slugify(`${casa} ${nombre}`);
  if (usedSlugs.has(slug)) slug = baseSlug;
  let n = 2;
  while (usedSlugs.has(slug)) {
    slug = `${baseSlug}-${n}`;
    n++;
  }
  usedSlugs.add(slug);
  return slug;
}

function buildProducto(row, slug, todosLosSlugs) {
  const [casa, nombreRaw, precio_uyu, volOverride, concentracion, categoria, entregaInmediata, stock] = row;
  const nombre = limpiarNombre(nombreRaw);
  const volumen_ml = volumenDeFila(volOverride);
  // concentracion null = sin confirmar: queda sin definir.
  const conc = concentracion ?? undefined;

  const fotoKey = `${casa.toLowerCase()}|${nombre.toLowerCase()}`;
  const imagen = FOTOS_EXCEPCION[fotoKey] ?? buscarFoto(slug, todosLosSlugs);

  const bespokeKeys = [
    `${casa.toLowerCase()}|${nombre.toLowerCase()}|${concentracion}|${volumen_ml}`,
    `${casa.toLowerCase()}|${nombre.toLowerCase()}|${concentracion}`,
    `${casa.toLowerCase()}|${nombre.toLowerCase()}`,
  ];
  let ficha = null;
  for (const k of bespokeKeys) {
    if (BESPOKE[k]) { ficha = BESPOKE[k]; break; }
  }
  const genero = inferirGenero(casa, nombre, ficha?.genero);
  const metricas = conc ? METRICAS_POR_CONCENTRACION[conc] : undefined;

  return {
    slug,
    nombre,
    casa,
    categoria,
    precio_uyu,
    volumen_ml,
    concentracion: conc,
    notas: ficha?.notas,
    imagen,
    stock,
    descripcion:
      ficha?.descripcion ??
      descripcionNeutra({ casa, categoria, concentracion: conc, volumen_ml }),
    entregaInmediata: entregaInmediata || undefined,
    genero,
    familiaOlfativa: ficha?.familia,
    longevidad: metricas?.longevidad,
    proyeccion: metricas?.proyeccion,
  };
}

const usedSlugs = new Set();
const slugsPorFila = rows.map((row) => calcularSlug(row, usedSlugs));
const todosLosSlugs = new Set(slugsPorFila);
const productos = rows.map((row, i) =>
  buildProducto(row, slugsPorFila[i], todosLosSlugs),
);

function tsString(s) {
  return JSON.stringify(s);
}

function tsNotas(n) {
  const arr = (a) => `[${a.map(tsString).join(", ")}]`;
  return `{ salida: ${arr(n.salida)}, corazon: ${arr(n.corazon)}, fondo: ${arr(n.fondo)} }`;
}

function tsProducto(p) {
  const lines = [];
  lines.push(`  {`);
  lines.push(`    slug: ${tsString(p.slug)},`);
  lines.push(`    nombre: ${tsString(p.nombre)},`);
  lines.push(`    casa: ${tsString(p.casa)},`);
  lines.push(`    categoria: ${tsString(p.categoria)},`);
  if (p.concentracion) lines.push(`    concentracion: ${tsString(p.concentracion)},`);
  if (p.volumen_ml) lines.push(`    volumen_ml: ${p.volumen_ml},`);
  lines.push(`    precio_uyu: ${p.precio_uyu},`);
  if (p.notas) lines.push(`    notas: ${tsNotas(p.notas)},`);
  if (p.imagen) lines.push(`    imagen: ${tsString(p.imagen)},`);
  lines.push(`    stock: ${p.stock},`);
  lines.push(`    descripcion: ${tsString(p.descripcion)},`);
  if (p.entregaInmediata) lines.push(`    entregaInmediata: true,`);
  lines.push(`    genero: ${tsString(p.genero)},`);
  if (p.familiaOlfativa) lines.push(`    familiaOlfativa: ${tsString(p.familiaOlfativa)},`);
  if (p.longevidad) lines.push(`    longevidad: ${p.longevidad},`);
  if (p.proyeccion) lines.push(`    proyeccion: ${p.proyeccion},`);
  lines.push(`  },`);
  return lines.join("\n");
}

const header = `/**
 * CATÁLOGO — Perfumes originales sellados
 *
 * Única fuente de datos del sitio. Para agregar un perfume copiás un objeto
 * y listo: no hay que tocar ningún componente.
 *
 * Lo que está acá es el precio que ve el cliente y el que viaja en el mensaje
 * de "Hacer Pedido por WhatsApp" (ver src/lib/pedidoWhatsApp.ts).
 *
 * 📸 IMÁGENES
 * Este archivo se genera con \`node scripts/gen-productos.mjs\`, que ESCANEA
 * /public/productos y le asigna a cada producto el archivo cuyo nombre
 * coincide (exacto o por prefijo) con su \`slug\`. Nunca edites \`imagen\` acá
 * a mano: se pisa en la próxima corrida. Para agregar una foto:
 * - Guardala en /public/productos/<slug>.webp (o .jpg/.jpeg/.png).
 * - Cuadrada, 1000×1000 px, el frasco centrado sobre fondo oscuro o neutro.
 * - Comprimila antes de subirla (squoosh.app, calidad ~75). Apuntá a <150 KB.
 * - Corré el generador de nuevo para que quede linkeada.
 * - Sin foto todavía: \`imagen\` queda sin definir y el fallback visual (ver
 *   \`src/components/ImagenProducto.tsx\`) se hace cargo, en vez de mandar
 *   una ruta rota.
 *
 * ⚠️ 2026-09-28: se vació /public/productos por completo. Un lote de fotos
 * "descargadas automáticamente" resultó ser, en su totalidad, imágenes sin
 * relación (stock de relojes, mapas, memes) o gráficos placeholder
 * autogenerados con el texto "foto placeholder — reemplazar" quemado en la
 * imagen — incluidos los que se venían tratando como reales desde el
 * origen del proyecto. Verificalo vos mismo antes de confiar en una foto
 * de este directorio: abrila y mirala, no asumas por el nombre del archivo.
 * Excepción confirmada a mano: valentino-born-in-roma-uomo.webp (foto real,
 * verificada).
 *
 * 💵 PRECIOS — moneda única: PESOS URUGUAYOS (UYU)
 * \`precio_uyu\` es el precio final en UYU, IVA incluido, número entero sin
 * puntos ni símbolo (3200, no "$ 3.200"). Carga oficial 2026-09 (solo precio
 * por menor — el archivo no guarda precio mayorista).
 * Para ver la lista completa de precios actuales: \`npm run precios\` (la
 * imprime en consola y la guarda en precios-actuales.csv).
 * Para CAMBIAR un precio: editá la 3ª columna de scripts/gen-rows.mjs y
 * corré \`node scripts/gen-productos.mjs\`. No lo edites acá: se pisa.
 *
 * 📦 STOCK
 * \`stock\` es binario en esta carga: 1 = se puede pedir, 0 = sin stock. No
 * indica cantidad de unidades. \`disponibilidad()\` (al final del archivo) es
 * SOLO de uso interno — ordena el catálogo y elige la selección del home —
 * y NUNCA se muestra: el cliente ve todos los perfumes iguales y confirma
 * disponibilidad por WhatsApp (decisión comercial, 2026-11):
 *   - "stock"   → \`entregaInmediata\`: frasco físico en Uruguay, listo para entregar.
 *   - "pedido"  → se consigue a pedido; disponibilidad y plazo se confirman
 *                 por WhatsApp antes de aceptar el pedido.
 *   - "agotado" → \`stock: 0\`.
 *
 * 🧭 NOTAS, FAMILIA Y DESCRIPCIÓN
 * Solo los perfumes con ficha verificada (BESPOKE en scripts/gen-productos.mjs)
 * tienen \`notas\`, \`familiaOlfativa\` y descripción propia. El resto NO
 * tiene notas ni familia (la web muestra "consultanos cómo huele") y su
 * descripción se arma solo con datos reales: tipo, casa, concentración y ml.
 * Para completar una ficha, agregala a BESPOKE con datos verificados y
 * regenerá. Hasta 2026-11 se usaban plantillas rotativas que no
 * correspondían al perfume real: se eliminaron.
 *
 * 🚻 GÉNERO / 📊 LONGEVIDAD Y PROYECCIÓN
 * \`genero\` sale de: 1) palabra explícita en el nombre, 2) reconocimiento de
 * línea de producto (mejor esfuerzo), 3) "unisex" si no hay señal — nunca se
 * inventa sin base. \`longevidad\`/\`proyeccion\` (1-5) se derivan de la
 * concentración (EDT=3, EDP=4, Parfum=5/4, Elixir=5) siguiendo la
 * correlación estándar del mercado — no son medición de laboratorio.
 */

/** Concentración del jugo: define duración y proyección. */
export type Concentracion = "EDT" | "EDP" | "Parfum" | "Elixir";

export type Categoria = "árabes" | "diseñador";

export type Genero = "masculino" | "femenino" | "unisex";

export type FamiliaOlfativa =
  | "Gourmand / Dulce"
  | "Amaderado / Especiado"
  | "Cítrico / Fresco"
  | "Oriental / Oud"
  | "Floral / Frutal";

/** Pirámide olfativa. Dos o tres notas por nivel alcanzan y sobran. */
export type Notas = {
  salida: string[];
  corazon: string[];
  fondo: string[];
};

export type Producto = {
  /** Identificador único. Es también el nombre del archivo de la foto. */
  slug: string;
  nombre: string;
  /** Marca o casa (ej. Lattafa, Armaf, Versace, Dior). */
  casa: string;
  categoria: Categoria;
  /** Precio final del frasco, en pesos uruguayos. */
  precio_uyu: number;
  /** Precio al por mayor. Dato interno de referencia: nunca se muestra en la web. */
  precio_mayor?: number;
  /** Contenido del frasco sellado: 50, 100, 200… */
  volumen_ml?: number;
  /** Sin definir = concentración sin confirmar (no se muestra). */
  concentracion?: Concentracion;
  /** Pirámide verificada. Sin definir = sin ficha verificada todavía. */
  notas?: Notas;
  /** Ruta pública de la foto. Sin definir = fallback visual (ver ImagenProducto). */
  imagen?: string;
  /** 1 = disponible, 0 = sin stock (no se puede comprar). */
  stock: number;
  /** Una línea honesta sobre cuándo usarlo. Nada de "elegancia atemporal". */
  descripcion: string;
  /** Frasco físico en Uruguay, listo para entregar ("En stock"). */
  entregaInmediata?: boolean;
  /** Se muestra primero y con el borde dorado. Máximo 2 o 3. */
  destacado?: boolean;
  genero: Genero;
  /** Familia de la ficha verificada. Sin definir = no entra en filtros por familia. */
  familiaOlfativa?: FamiliaOlfativa;
  /** 1 a 5. 4 ≈ 8-10 h. */
  longevidad?: number;
  /** 1 a 5. 4 ≈ estela alta. */
  proyeccion?: number;
};

export const categorias: { id: Categoria | "todos"; etiqueta: string }[] = [
  { id: "todos", etiqueta: "Todos" },
  { id: "árabes", etiqueta: "Árabes" },
  { id: "diseñador", etiqueta: "Diseñador" },
];

export const generos: { id: Genero | "todos"; etiqueta: string }[] = [
  { id: "todos", etiqueta: "Todos" },
  { id: "masculino", etiqueta: "Masculino" },
  { id: "femenino", etiqueta: "Femenino" },
  { id: "unisex", etiqueta: "Unisex" },
];

export const familiasOlfativas: { id: FamiliaOlfativa | "todas"; etiqueta: string }[] = [
  { id: "todas", etiqueta: "Todas las familias" },
  { id: "Gourmand / Dulce", etiqueta: "Gourmand / Dulce" },
  { id: "Amaderado / Especiado", etiqueta: "Amaderado / Especiado" },
  { id: "Cítrico / Fresco", etiqueta: "Cítrico / Fresco" },
  { id: "Oriental / Oud", etiqueta: "Oriental / Oud" },
  { id: "Floral / Frutal", etiqueta: "Floral / Frutal" },
];

export const productos: Producto[] = [
`;

const footer = `
/** Busca por slug (páginas de producto, carrito). */
export function buscarProducto(slug: string): Producto | undefined {
  return productos.find((p) => p.slug === slug);
}

/**
 * URL de la foto para lugares que necesitan un string plano (metadata,
 * JSON-LD): si el producto todavía no tiene
 * foto propia, cae al OG del sitio en vez de mandar una ruta rota.
 *
 * Para renderizar en pantalla usá \`<ImagenProducto>\` en vez de esto: ahí sí
 * se ve el fallback de frasco, que queda mejor que el banner del sitio
 * estirado en un cuadrado.
 */
export function imagenUrl(p: Producto): string {
  return p.imagen ?? "/og.jpg";
}

/** true si se puede pedir (en stock o a pedido). */
export function hayStock(p: Producto): boolean {
  return p.stock > 0;
}

/**
 * Estado de inventario — USO INTERNO, nunca se muestra en la web:
 * - "stock":   frasco físico en Uruguay, listo para entregar.
 * - "pedido":  se consigue a pedido; disponibilidad y plazo se confirman
 *              por WhatsApp antes de aceptar el pedido.
 * - "agotado": sin stock por ahora.
 */
export type Disponibilidad = "stock" | "pedido" | "agotado";

export function disponibilidad(p: Producto): Disponibilidad {
  if (p.stock <= 0) return "agotado";
  return p.entregaInmediata ? "stock" : "pedido";
}
`;

const body = productos.map(tsProducto).join("\n");
const out = header + body + "\n];\n" + footer;

writeFileSync(new URL("../src/data/productos.ts", import.meta.url), out, "utf8");
console.log(`Escritos ${productos.length} productos.`);
console.log(`Con foto real: ${productos.filter((p) => p.imagen).length}`);
console.log(`entregaInmediata: ${productos.filter((p) => p.entregaInmediata).length}`);
console.log(`stock 0: ${productos.filter((p) => p.stock === 0).length}`);
console.log(
  `Género — masculino: ${productos.filter((p) => p.genero === "masculino").length}, femenino: ${productos.filter((p) => p.genero === "femenino").length}, unisex: ${productos.filter((p) => p.genero === "unisex").length}`,
);
