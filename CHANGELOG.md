# Changelog — Portal Interactivo OMEC Las Guacharacas

Todas las modificaciones notables de este proyecto están documentadas en este archivo bajo el estándar [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/) y siguen las directrices de [Semantic Versioning (SemVer)](https://semver.org/lang/es/).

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
