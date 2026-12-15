# OMEC Las Guacharacas &bull; Interactive Biocultural Platform & Open Data

[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-lightgrey.svg)](LICENSE-ATTRIBUTION.md)
[![SemVer: 1.1.0](https://img.shields.io/badge/SemVer-1.1.0-2D5A27.svg)](CHANGELOG.md)
[![Standard: ANLA / ISO 19139](https://img.shields.io/badge/Metadata-ANLA--IGAC%20v4.0-C28B38.svg)](docs/metadatos_omec_anla_v4.md)
[![FESC Official](https://img.shields.io/badge/Entity-FESC%20Colombia-2D5A27.svg)](https://ecosistemassecos.org/es/)
[![Deployment: Jamstack](https://img.shields.io/badge/Deploy-GitHub%20Pages-E06D28.svg)](#deployment)

Official open-access geospatial portal and biocultural monitoring hub for **OMEC Las Guacharacas** (*Other Effective Area-Based Conservation Measures*), located in the municipality of Piojó, Atlántico, Colombia.

Developed and maintained by the **Fundación Ecosistemas Secos de Colombia (FESC)** under **Agreement 075/2023 with Conserva Aves Colombia**.

---

## 🌍 Strategic Overview

* **Protected Surface:** **609.30 hectares** of critically endangered Tropical Dry Forest (Bs-T).
* **Community Stewardship:** **34 rural families** across **44 privately conserved land parcels** in Hibácharo and El Cerrito.
* **Bird Baseline:** **130 documented species** &mdash; 1 endemic (*Ortalis garrula*), 8 near-endemics, and 20 migratory species.
* **Botanical Inventory:** **96 georeferenced tree species** with traditional uses and IUCN conservation ratings.
* **Agroenvironmental Zoning:** Preservation (44.06%), Ecological Restoration (29.89%), Sustainable Agroecosystems (25.13%), and Conditioned Conservation (0.92%).

---

## 🛠️ Architecture & Technology Stack (2026 State-of-the-Art)

The portal is built as a **Decoupled Jamstack Static Web Application** ($0 OPEX), designed to run autonomously on GitHub Pages while seamlessly hyperlinking back to the FESC corporate portal ([ecosistemassecos.org](https://ecosistemassecos.org/es/)):

* **Cartographic Engine:** Leaflet 1.9+ with Dual-Mode vector layer switcher (Satellite, OSM, Topo); **on-demand loading** of Zonification (667 KB) and CLC Coverages (440 KB) payloads via `requestIdleCallback` / first interaction.
* **Narrative Scrollytelling:** Passive `IntersectionObserver` synchronizing vertical reading stops with smooth 60 FPS camera movements.
* **Lightweight Vector Analytics:** **Single SVG Donut Chart** for Zonification (4 slices with numeric callouts + numbered textual legend) and **7 proportional horizontal bars** for CLC Coverages (clickable, synchronized with accordion panels); no heavy external chart libraries.
* **Elevation Profile:** Bidirectional SVG chart (distance vs altitude) projecting live map pointers upon mouse hover.
* **Dual Data Architecture:** Parallel `.geojson` and encapsulated `.js` payloads, ensuring **100% offline functionality without CORS blocks** when opened directly with double-click under `file:///`.
* **Bio-Territorial Design System:** Caribbean-inspired earthy color palette (`#2D5A27` Canopy Green, `#C28B38` Clay Ochre, `#E06D28` Sunset Orange, `#F9F8F3` Light Sand) with **Dark Mode "Deep Forest Green"** (user-selected: `--bg-body #16241C`, `--bg-card #203328`, `--color-primary-text #A9D6A0`).

---

## 📁 Repository Structure

```
├── index.html                   # Single Page Application (9 Integrated Sections)
├── css/
│   └── styles.css               # Responsive design, CSS Custom Properties & Glassmorphism
├── js/
│   ├── app.js                   # Main orchestrator, KPI animations, SVG charts, modal & audio
│   ├── map.js                   # Leaflet dual-mode map controller & rich popups (on-demand layers)
│   ├── scrollytelling.js        # Smooth camera waypoints observer
│   ├── elevation_profile.js     # Interactive SVG elevation profile
│   └── tables_filter.js         # Real-time search & faceted filters for birds and flora
├── data/
│   ├── geojson/                 # 6 Open Geospatial Layers (WGS84 EPSG:4326, < 700 KB each)
│   ├── js/                      # 11 Encapsulated JS data scripts for offline execution
│   ├── kpis_omec.json           # Official metrics and indicators
│   ├── narrativa_editorial.json # Editorial narrative, nursery history and community voices
│   └── perfiles_elevacion.json  # Trail elevation coordinates
├── assets/
│   ├── img/                     # **24 Curated high-res field photos** in progressive WebP (< 145 KB)
│   └── docs/                    # Official PDFs & geodata download package (ZIP)
├── docs/
│   ├── metadatos_omec_anla_v4.md # Spatial metadata sheet (ANLA-IGAC v4.0 standard)
│   └── metadatos_omec_iso19139.xml# ISO 19139 metadata descriptor
├── CHANGELOG.md                 # Keep a Changelog / SemVer history
├── CITATION.cff                 # Citation metadata
├── LICENSE-ATTRIBUTION.md       # Open Data Terms & Conditions (CC BY-NC-SA 4.0)
└── README.md                    # English project documentation
```

---

## 🚀 Quick Start / Local Exploration

No local server or build tools are strictly required. You can launch the portal directly:

```bash
# Direct launch in your default web browser
start index.html
```

Or run an optional local HTTP server:
```bash
python -m http.server 8000
# Navigate to: http://localhost:8000
```

---

## 📜 Citation & Attribution

To cite this repository or the OMEC Las Guacharacas spatial datasets:

```bibtex
@misc{FESC_OMEC_Guacharacas_2026,
  author = {Fundaci{\'o}n Ecosistemas Secos de Colombia (FESC) and Conserva Aves Colombia},
  title = {{Portal Interactivo y Monitoreo Biocultural OMEC Las Guacharacas (Pioj{\'o}, Atl{\'a}ntico)}},
  year = {2026},
  version = {1.1.0},
  publisher = {GitHub},
  howpublished = {\url{https://github.com/ecosistemassecos/portal-omec-las-guacharacas}}
}
```

---

## ♿ Accessibility & Inclusive Design (WCAG 2.2 AA)

The portal was designed and audited to meet **WCAG 2.2 Level AA** criteria, ensuring equitable access for users with visual, motor, cognitive, and situational disabilities:

* **Keyboard-first navigation:** All interactive elements (map layers, scrollytelling steps, elevation profile, tables, modal dialogs, lightbox) are operable via keyboard alone; visible focus indicators on every control; skip-links to main content and map.
* **Reduced motion support:** Respects `prefers-reduced-motion` globally — scrollytelling camera pans, elevation profile transitions, carousel auto-advance, and chart animations disable or become instant when the user requests reduced motion.
* **Screen reader compatibility:** Semantic HTML5 landmarks, `aria-live` regions for dynamic filter results, `aria-expanded`/`aria-controls` on accordions and layer toggles, descriptive `alt` text on all images, accessible names on icon-only buttons.
* **Non-color-dependent information:** Map legend uses patterns and labels, not color alone; zoning donut chart includes numeric callouts and a full textual numbered legend; CLC coverage bars show exact percentages in text.
* **High contrast & scalable UI:** Dark mode ("Deep Forest Green") and light mode both meet 4.5:1 contrast ratios; text uses relative units (`rem`/`clamp`), respects browser zoom up to 200% without horizontal scrolling; touch targets ≥ 44×44 px on mobile.
* **Alternative data access:** "Data without map" panel provides tabular access to all geospatial attributes for users who cannot use the map; elevation profile data available in accessible table form.
* **Zoom & reflow:** Content reflows at 320 px viewport width; no loss of functionality at 400% zoom.
* **Documented audit:** Full accessibility report at `docs/auditoria_pqa.md` and `docs/reporte_pqa_accesibilidad.md`.

* **Managing Entity:** Fundación Ecosistemas Secos de Colombia (FESC)
* **Funding Partner:** Conserva Aves Colombia (Agreement 075/2023)
* **Environmental Authority:** Corporación Autónoma Regional del Atlántico (CRA)
* **License:** [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](LICENSE-ATTRIBUTION.md).