# Reporte PQ-B — Rendimiento (sin generalización cartográfica)

Portal Interactivo Oficial OMEC Las Guacharacas · FESC
Base: commit `d78f070` (v1.0.0) + PQ-A sin publicar. **Sin commit ni push** (revisión Gateway 3).

## Presupuesto eager propio (index + CSS + JS servido por el sitio)

| Concepto | Antes | Después |
|---|---:|---:|
| HTML + CSS + JS de lógica + datos eager | 1 446 KB | 497 KB |
| Fuente Plus Jakarta Sans (woff2 variable latin, autohospedada) | — (Google Fonts) | 27 KB |
| Leaflet 1.9.4 | CDN externo | vendor local 148 KB (incluido arriba) |

**Reducción eager: 948 KB (−66 %).** Los dos payloads diferidos suman 1 107 KB y ya no bloquean el primer pintado:

- `data_zonificacion.js` (667 KB): se inyecta en `requestIdleCallback` tras el primer pintado; la pill inicia activa («Zonificación») y la capa aparece al llegar el payload. Si el usuario la apaga antes, no se agrega.
- `data_coberturas.js` (440 KB): se descarga únicamente en la primera activación de la pill «Coberturas CLC».

## Cambios por sub-bloque

- **B1 — Carga bajo demanda** (`js/map.js`): `omecLoadScript()` inyecta `<script>` relativos (compatible `file://`, sin CORS). Builders `buildZonificacionLayer()` / `buildCoberturasLayer()` reutilizan la simbolización exacta anterior. `data_arboles.js` permanece eager (la tabla de flora lo necesita). **Geometrías intactas**: `git diff -- data/` vacío.
- **B2 — Vendor local + fuentes**: `vendor/leaflet.js|css` 1.9.4 con fallback CDN `document.write` solo si `L` no existe; `@font-face` variable `200–800` desde `fonts/plus-jakarta-sans-latin.woff2` (27 KB, un archivo para los 5 pesos); `defer` en datos y módulos (Leaflet queda síncrono a propósito para el chequeo del fallback). Sin dependencias de Google Fonts/unpkg en el camino feliz (las teselas de mapa siguen remotas, por diseño).
- **B3 — Imágenes**: `width`/`height` reales + `decoding="async"` en las 6 fotos de galería (ya traían `loading="lazy"`); mitiga CLS en la galería.
- **B4 reducido**: `preferCanvas: true` en ambos mapas Leaflet. Clúster descartado: solo 101 puntos totales. **Generalización descartada** por decisión del usuario (un intento experimental a tolerancia 0,0003° varió el área 6,7–8,5 % > umbral 0,5 %; revertido).

## Verificación (2026-12-14)

- `scripts/verificar_enlaces.py`: 40 referencias, 0 faltantes.
- Edge headless (HTTP local y `file://`): DOM idéntico en ambos — 2 canvas (preferCanvas), 52 teselas, 231 filas de tabla, 11 donuts, 3 etiquetas de zona; `<script src="data/js/data_zonificacion.js">` presente ×1 en el DOM (inyectado en idle) y coberturas ×0 (no cargado hasta activar su pill); `vendor/leaflet.js` y la fuente responden HTTP 200.
- Nota de entorno: el servidor de QA debe lanzarse con la ruta entrecomillada (`& "C:\Program Files\…\python.exe" -m http.server`); sin comillas PowerShell trunca en `C:\Program`.
