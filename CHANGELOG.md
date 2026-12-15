# Changelog — Portal Interactivo OMEC Las Guacharacas

Todas las modificaciones notables de este proyecto están documentadas en este archivo bajo el estándar [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/) y siguen las directrices de [Semantic Versioning (SemVer)](https://semver.org/lang/es/).

---

## [1.1.0] - 2026-12-15

### Añadido (Added)

#### PQ-A — Accesibilidad WCAG 2.2 AA
* **Navegación y foco:** Skip-links, foco visible reforzado, menú móvil con áreas ≥ 44 px, pills con `aria-pressed`, tabs APG, etiquetas de formulario asociadas, `aria-live` posterior a filtrado.
* **Movimiento reducido:** Respeto a `prefers-reduced-motion` en scrollytelling, elevación, carruseles y transiciones; tema sin FOUC.
* **Mapa y popups:** Sendero 2 punteado, etiquetas textuales de zonas, leyenda no cromática, panel «Datos sin mapa», popups/lightbox accesibles por teclado.
* **Atajos y ayuda:** Tecla `?` muestra diálogo de atajos; perfil de elevación operable por teclado.

#### PQ-B — Rendimiento, Carga y Core Web Vitals
* **B1 Carga bajo demanda:** `omecLoadScript()` inyecta `data_zonificacion.js` (667 KB) en `requestIdleCallback` (timeout 2 s) y `data_coberturas.js` (440 KB) en primera activación del botón; compatible `file://`; eliminados scripts eager de `index.html`.
* **B2 Vendor local y fuentes:** Leaflet 1.9.4 y CSS descargados a `vendor/`; Google Fonts deduplicado a una fuente variable `Plus Jakarta Sans` autohospedada (`fonts/plus-jakarta-sans-latin.woff2`, 27 KB, `200 800`); `preconnect` y enlaces Google Fonts eliminados; scripts con `defer`; fallback CDN solo si `L` indefinido.
* **B3 Imágenes:** 6 imágenes de galería con `width`, `height`, `loading="lazy"` y `decoding="async"` (dimensiones leídas de cabecera WebP vía Pillow).
* **B4 Renderer Canvas:** `preferCanvas: true` en ambos mapas; clúster descartado (101 puntos totales).
* **Presupuesto:** eager propio 1 446 KB → 497 KB (−66 %); diferidos zonificación 667 KB y coberturas 440 KB.

#### PQ-C — Marca, Diseño y UX
* **Identidad visual:** Emblema SVG `assets/img/branding/omec-emblema.svg` en favicon, hero y footer; metas OG/Twitter completas, `theme-color #2D5A27`, `og:locale es_CO`, URLs absolutas GitHub Pages.
* **Hero institucional:** Banda FESC · Conserva Aves — Convenio 075/2023 · Piojó + enlace «Descubrir el territorio ↓».
* **Navegación asistida:** `js/ux_pqc.js` con barra de progreso de lectura (`#scroll-progress`), botón volver arriba (`#btn-back-top`), sección activa con `IntersectionObserver` y `aria-current`, respeta movimiento reducido.
* **CSS:** `scroll-margin-top` anclado a header, estilos emblema/cita/print, bloque «Cómo citar este portal» en Datos Abiertos, `@media print` oculta navegación/controles y compacta hero.

### Cambiado (Changed)

#### Sección 1 — Modo Oscuro «Verde Bosque Profundo» (elección del usuario)
* Header a 92 px; logo FESC 76×76 px escritorio / 64×64 px móvil; `#scroll-progress` anclado a variable.
* Menú `.nav-links` flex stretch; `.btn-return-fesc` reducido (max 190 px, centrado).
* Token `--color-primary-text` (claro `#1E3F1A` / oscuro `#A9D6A0`) migrado en 18 reglas; paleta oscura final: `--bg-body #16241C`, `--bg-card #203328`, `--bg-card-glass rgba(32,51,40,0.88)`, `--text-muted #A9BBA9`, `--border-light rgba(255,255,255,0.12)`.

#### Sección 1 — Identidad visual y Hero
* Logo Asociación real integrado: `assets/img/branding/logo-asociacion-guacharacas.jpg` (400×342, JPEG q90) en hero, footer y favicon.
* Franja combinada restaurada determinista: `assets/img/branding/franja-logos-ca-2025.png` (3826×170) en hero y footer.
* Hero: nombre «OMEC LAS GUACHARACAS» (uppercase, clamp 2.2–3.6 rem), pastilla «Primera OMEC Comunitaria del Atlántico», título «Custodia Campesina del Bosque Seco Tropical», subtítulo con cierre «…articulando saberes locales, conocimientos técnicos y ecoturismo, para la restauración del Bosque Seco Tropical en el Atlántico.»
* Botones: «Explorar Mapa Dinámico» / «Iniciar Recorrido Virtual ↓»; secundario con cristal homogéneo al primario.
* Skip-link accesible «Descubrir el territorio ↓» (`aria-label` + flecha oculta).
* Foto hero nueva aclarada con Pillow (Brightness 1.30, Contrast 1.05, Color 1.06, Sharpness 1.4); OG horizontal 1200×630 recorte central; foto anterior eliminada de galería y portal.

#### Sección 3 — Coberturas CLC (CLC Adaptada)
* **Barras sincronizadas:** 7 barras horizontales proporcionales con % real visible; clic abre tarjeta del acordeón y hace scroll (respeta movimiento reducido).
* **Fusión barra–head:** Eliminada lista duplicada; cada barra es ahora el encabezado del acordeón (patrón APG: `aria-expanded`/`aria-controls`, un panel abierto, navegación por flechas/Home/End).

#### Sección 3 — Zonificación Agroambiental
* **Dona única** con 4 rebanadas (Preservación 44,06 %, Restauración 29,89 %, Uso Sostenible 25,13 %, Condicionada 0,92 %); números 1–4 sobre rebanadas grandes, llamada externa con línea guía para ZCC; total «609.3 ha · 4 zonas» en centro.
* **Leyenda numerada textual** al lado (debajo en móvil): insignia numerada + nombre, % exacto, hectáreas, descripción completa —información no depende de color ni ángulo—; SVG con `aria-label` accesible.

#### Orden de gráficos analíticos
* Coberturas CLC a la izquierda, Zonificación a la derecha (la zonificación deriva de la cobertura); en móvil CLC primero.

#### KPIs — Textos y alineación
* 609,3 ha: «Área oficial **reconocida y registrada** en la OMEC».
* 44 parcelas: subtexto «Unidades prediales anonimizadas» eliminado (celda solo número y etiqueta).
* 96 especies: «Árboles de interés censados y georreferenciados, y con caracterización de uso».
* Tarjetas KPI centradas verticalmente (`.kpi-card` flex column + `justify-content: center`).

### Corregido (Fixed)
* Textos verdes invisibles en modo oscuro (18 reglas migradas a `--color-primary-text`).
* `%` central de mini-donas con color fijo oscuro → dona única usa variables de tema.
* Rejilla analítica `minmax(360px, 1fr)` → `minmax(min(360px, 100%), 1fr)` para evitar desbordamiento en pantallas < 360 px.
* Favicon referido a logo real de la Asociación (no a emblema inventado ni tira multiplogo).
* Verificación de enlaces locales: 44/0 referencias OK; regresiones en cero (zone-label=3, canvas=2, filas=231).

---

## [1.0.0] - 2026-11-23

### Añadido (Added)
* **Arquitectura Jamstack Desacoplada:** Publicación estática de alto rendimiento ($0 OPEX) para GitHub Pages con botón de retorno a `ecosistemassecos.org`.
* **Geovisor Táctico Autónomo (Dual-Mode):** Motor Leaflet 1.9+ con conmutador satelital/OSM/relieve y 6 capas vectoriales optimizadas (Zonificación, Predios Anonimizados, Límite OMEC, Coberturas CLC, Senderos y Miradores).
* **Narrativa Territorial Scrollytelling:** Módulo interactivo con 5 paradas sincronizadas mediante `IntersectionObserver` y paneo suave a 60 FPS sobre el visor cartográfico.
* **Perfil de Elevación Altimétrico SVG:** Gráfica interactiva de altitud vs distancia sincronizada bidireccionalmente con el mapa táctico para *Sendero 1 (Los Macondos)* y *Sendero 2 (La Guacharaca)*.
* **Tablas Dinámicas de Biodiversidad:** Módulo de consulta en tiempo real (< 25 ms) con filtros facetados para 130 especies de aves y 96 especies de flora censadas en parcelas y senderos.
* **Sistema de Diseño Bio-Territorial FESC:** Paleta de identidad caribeña (`#2D5A27` Verde Dosel, `#C28B38` Ocre Arcilla, `#E06D28` Naranja Fauna/Acción) y conmutador de Modo Oscuro (`#1A201B` Carbón).
* **Anonimización Predial Estricta:** Sustitución forense de datos personales por codificación determinista `PARCELA-01` a `PARCELA-44` (609,3 ha totales).
* **Acervo Multimedia Curado:** Curaduría de 25 fotografías de campo optimizadas a WebP progresivo (< 145 KB c/u) y sintetizador bioacústico para *Ortalis garrula*.
* **Gobernanza de Datos Abiertos y Metadatos:** Ficha técnica de metadatos bajo estándar ANLA-IGAC v4.0 e ISO 19139, archivo de citación académica (`CITATION.cff`) y licencia de datos abiertos (`LICENSE-ATTRIBUTION.md`).