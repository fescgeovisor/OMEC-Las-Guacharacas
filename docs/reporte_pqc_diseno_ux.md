# Reporte PQ-C — Diseño, marca y UX

Portal Interactivo Oficial OMEC Las Guacharacas · FESC
Sobre PQ-A (accesibilidad) + PQ-B (rendimiento). **Sin commit ni push** (revisión Gateway 3).
Sin cambios en datos ni geometrías.

## C1. Identidad OMEC (nueva, original)

- `assets/img/branding/omec-emblema.svg`: marca territorial propia (hoja del dosel sobre curvas de nivel de la serranía, paleta FESC). No se inventaron logos oficiales de FESC/Conserva Aves: la carpeta `branding/` estaba vacía y se usó para la marca del portal.
- Usos: favicon SVG, emblema en el hero (88 px) y en el pie institucional (56 px).
- Metadatos sociales: Open Graph + Twitter Card (`summary_large_image`) con URL pública de GitHub Pages y foto de paisaje existente; `theme-color` de marca `#2D5A27`; `og:locale es_CO`. Al compartir el enlace por WhatsApp/correo/redes ahora aparece tarjeta con título, resumen e imagen.

## C2. Hero institucional

- Emblema sobre la pastilla «Primera OMEC Comunitaria del Atlántico».
- Banda institucional bajo las acciones: *FESC · Conserva Aves — Convenio 075/2023 · Piojó, Atlántico*.
- Señal de desplazamiento «Descubrir el territorio ↓» hacia `#territorio` (enlace con nombre accesible).

## C3. Ayudas de navegación (`js/ux_pqc.js`, nuevo, ~2 KB)

- **Barra de progreso de lectura** fija superior (degradado ocre→naranja), actualizada con `requestAnimationFrame`; respeta el bloque `prefers-reduced-motion` ya existente.
- **Botón «volver arriba»** circular (48 px): aparece tras desplazar 600 px; el desplazamiento suave se desactiva si el usuario pidió movimiento reducido.
- **Sección activa en el menú principal**: `IntersectionObserver` marca el enlace de la sección visible con `.active` y `aria-current="true"` (antes el «Inicio» quedaba marcado siempre).

## C4. Anclas sin cortes

- `section[id] { scroll-margin-top: header + 12 px }`: al saltar por el menú o por los skip-links de PQ-A, el título de la sección ya no queda oculto bajo la cabecera flotante de 72 px.

## C5. «Cómo citar este portal»

- Tarjeta en Datos Abiertos con cita sugerida (FESC, 2026, Convenio 075/2023, URL pública) y nota de uso de los geodatos, con semántica `<blockquote>/<cite>`.

## C6. Impresión institucional

- `@media print`: oculta navegación, barra de progreso, botón superior y acciones del hero; fondo blanco, hero compacto con color de marca (`print-color-adjust`) y secciones sin cortes internos. Útil para anexar el portal a informes impresos.

## Verificación (2026-12-14)
- `scripts/verificar_enlaces.py`: 43 referencias, 0 faltantes.
- Edge headless `file://`: presentes emblema (hero/pie), banda institucional, scroll cue, tarjeta de cita, botón arriba, barra de progreso, favicon y `og:image`; **sin regresiones** PQ-A/PQ-B (3 etiquetas de zona, 2 canvas, 231 filas).
- Delta de peso: ≈ +2 KB JS y ≈ +1,5 KB SVG (una sola vez, cacheado).
- Pendiente de prueba manual en navegador real: desplazamiento (progreso/botón/sección activa son interactivos; el volcado DOM solo confirma su presencia e inicialización sin errores).

## Adición 2026-12-14 — Logos oficiales integrados

- `assets/img/branding/logo-fesc.jpg` (32 KB, 519×518): logo oficial FESC (emblema circular verde sobre blanco), con márgenes recortados. Reemplaza el texto «FESC» del badge del header, dentro de chip blanco (legible en tema claro y oscuro).
- `assets/img/branding/franja-logos-ca-2025.png` (113 KB, 1800×136): franja de entidades financiadoras optimizada para web desde el máster de 18687×2372 px / 743 KB (recorte de transparencias + reducción Lanczos, −84 %). Se ubica en el hero (bajo la banda institucional) y en el pie, sobre tarjeta/respaldo blanco porque el análisis de píxeles mostró logos predominantemente oscuros (72 %), ilegibles sobre la foto del hero y el fondo oscuro del pie sin respaldo.
- QA: `verificar_enlaces.py` 45 referencias / 0 faltantes; Edge `file://` confirma ambos logos en header, hero y pie, sin regresiones PQ-A/PQ-B/PQ-C. Nota: la franja no pudo inspeccionarse visualmente en esta sesión (solo análisis de píxeles); se recomienda una revisión visual rápida en navegador.

## Adición 2 (2026-12-14) — Logo Asociación «Las Guacharacas» y FESC ampliado

- `assets/img/branding/logo-asociacion-guacharacas.jpg` (27 KB, 1200×133): logo de la Asociación de Campesinos del Corregimiento de Hibácharo y El Cerrito «Las Guacharacas» (lockup horizontal sobre blanco, recortado de márgenes). **Reemplaza el emblema SVG creado en PQ-C** (archivo eliminado) en hero (360 px), pie (260 px) y favicon. Salvedad: como favicon un lockup 9:1 se lee mal a 16 px; si se dispone de una versión cuadrada del isotipo, conviene usarla solo para el favicon.
- **Franja combinada** `franja-logos-ca-2025.png` (216 KB, 3826×170): la franja CA 2025 y el logo de la Asociación, normalizados a la misma altura con separación, fondo blanco. Se muestra igual en hero y pie (tarjeta blanca); los atributos `width/height` se actualizaron a 3826×170.
- **Logo FESC ampliado**: el badge de la cabecera pasa de 44 px a **64 px** (52 px en móvil ≤768 px) para que el emblema circular y su texto se lean correctamente.
- QA: `verificar_enlaces.py` 45/0; Edge `file://` — 3 referencias al logo Asociación, 0 al SVG eliminado, franja combinada y logo FESC presentes, sin regresiones.
