# OMEC Las Guacharacas &bull; Plataforma Integral de Divulgación, Monitoreo Biocultural y Datos Abiertos

[![Licencia: CC BY-NC-SA 4.0](https://img.shields.io/badge/Licencia-CC%20BY--NC--SA%204.0-lightgrey.svg)](LICENSE-ATTRIBUTION.md)
[![SemVer: 1.1.0](https://img.shields.io/badge/SemVer-1.1.0-2D5A27.svg)](CHANGELOG.md)
[![Metadatos: ANLA / ISO 19139](https://img.shields.io/badge/Metadatos-ANLA--IGAC%20v4.0-C28B38.svg)](docs/metadatos_omec_anla_v4.md)
[![FESC Oficial](https://img.shields.io/badge/Entidad-FESC%20Colombia-2D5A27.svg)](https://ecosistemassecos.org/es/)
[![Despliegue: Jamstack](https://img.shields.io/badge/Despliegue-GitHub%20Pages-E06D28.svg)](#despliegue)

Repositorio oficial del portal web interactivo y nodo de datos abiertos de la **OMEC Las Guacharacas** (*Otras Medidas Efectivas de Conservación Basadas en Áreas*), ubicada en los corregimientos de Hibácharo y El Cerrito, municipio de Piojó, departamento del Atlántico, Colombia.

Diseñado y publicado por la **Fundación Ecosistemas Secos de Colombia (FESC)** en el marco del **Convenio 075/2023 con Conserva Aves Colombia**.

---

## 🌿 Resumen del Territorio y Cifras Clave

* **Extensión Total Protegida:** **609,30 hectáreas** de Bosque Seco Tropical (Bs-T).
* **Custodia Comunitaria:** **34 familias campesinas** vinculadas mediante acuerdos voluntarios en **44 parcelas privadas**.
* **Línea Base de Aves:** **130 especies registradas** &mdash; 1 endémica (*Ortalis garrula*, Guacharaca caribeña), 8 casi endémicas y 20 especies migratorias boreales y locales.
* **Censo Florístico de Senderos:** **96 especies arbóreas** georreferenciadas con familias, nombres vernáculos, usos tradicionales y categoría UICN.
* **Zonificación Agroambiental:** Preservación (44,06%), Restauración Ecológica (29,89%), Uso Sostenible / Agrosistemas (25,13%) y Conservación Condicionada (0,92%).

---

## 🏗️ Arquitectura de Software y Despliegue (2026)

El portal adopta el paradigma **Jamstack Serverless Desacoplado** (costo operativo $0 OPEX), alojado en **GitHub Pages** y enlazable de manera autónoma con el sitio institucional de la Fundación ([ecosistemassecos.org](https://ecosistemassecos.org/es/)):

1. **Retorno Institucional:** Botón interactivo en cabecera fija: `← Volver a ecosistemassecos.org`.
2. **Sistema de Diseño Bio-Territorial:** Inspirado en el Caribe y el Bosque Seco (`#2D5A27` Verde Dosel, `#C28B38` Ocre Suelo, `#E06D28` Naranja Fauna, `#F9F8F3` Marfil de fondo) con **Modo Oscuro "Verde Bosque Profundo"** (selección del usuario: `--bg-body #16241C`, `--bg-card #203328`, `--color-primary-text #A9D6A0`).
3. **Anonimización Predial Estricta:** Las 44 unidades campesinas están codificadas bajo la secuencia `PARCELA-01` a `PARCELA-44`, suprimiendo nombres, cédulas y folios para blindar la privacidad comunitaria.
4. **Arquitectura de Datos Dual:** Generación simultánea de `.geojson` (estándar OGC) y scripts `.js` encapsulados para garantizar **operación 100% offline y sin bloqueos de CORS** al abrir directamente con doble clic bajo protocolo `file:///`.
5. **Carga Bajo Demanda (PQ-B1):** Capas de Zonificación (667 KB) y Coberturas CLC (440 KB) inyectadas vía `requestIdleCallback` / primera interacción —no cargan eager—.
6. **Analítica Vectorial Ligera (PQ-C):** **Dona única de Zonificación** (4 rebanadas, llamadas numéricas + leyenda numerada textual) y **7 barras horizontales CLC** (clic → abre tarjeta acordeón, sincronizadas); sin librerías externas pesadas.
7. **Perfil Topográfico Bidireccional:** Gráfico vectorial SVG sincronizado en tiempo real con el geovisor: el movimiento del cursor proyecta dinámicamente un puntero sobre el sendero en el mapa.

---

## 📂 Organización de Carpetas

```
├── index.html                   # Interfaz única integrada (9 secciones completas)
├── css/
│   └── styles.css               # Hojas de estilo estructuradas con CSS Variables y Glassmorphism
├── js/
│   ├── app.js                   # Orquestador general, contadores de KPIs y analítica SVG
│   ├── map.js                   # Motor Leaflet 1.9+, conmutador de capas y popups enriquecidos (carga bajo demanda)
│   ├── scrollytelling.js        # IntersectionObserver para narrativa territorial sincronizada
│   ├── elevation_profile.js     # Gráfico SVG interactivo de perfil altimétrico
│   └── tables_filter.js         # Búsqueda reactiva y filtros facetados para aves y flora
├── data/
│   ├── geojson/                 # 6 Capas cartográficas oficiales en WGS84 (< 700 KB c/u)
│   ├── js/                      # 11 Scripts de datos para funcionamiento local
│   ├── kpis_omec.json           # Tablero de indicadores de conservación y comunidad
│   ├── narrativa_editorial.json # Relato del corredor, vivero comunitario y testimonios
│   └── perfiles_elevacion.json  # Coordenadas y cotas de senderos 1 y 2
├── assets/
│   ├── img/                     # **24 Fotos de campo** en WebP progresivo (< 145 KB c/u)
│   └── docs/                    # PDFs oficiales del proyecto y paquete ZIP de geodatos
├── docs/
│   ├── metadatos_omec_anla_v4.md # Ficha técnica de metadatos bajo estándar ANLA-IGAC v4.0
│   └── metadatos_omec_iso19139.xml# Descriptor XML bajo estándar ISO 19139
├── informe_forense_auditoria_datos_v1.md # Dictamen pericial aprobado en Gateway 1 y 2
├── CHANGELOG.md                 # Keep a Changelog / historial SemVer
├── CITATION.cff                 # Archivo de citación académica
├── LICENSE-ATTRIBUTION.md       # Términos de uso de datos abiertos (CC BY-NC-SA 4.0)
└── README.es.md                 # Documentación en español
```

---

## ⚡ Ejecución y Consulta Local

El portal no exige herramientas de compilación ni servidores locales. Para explorarlo:

```powershell
# En Windows, abrir directamente con el navegador predeterminado:
Start-Process "F:\ProyectosFESC\2026\portal_omec_las_guacharacas\index.html"
```

O iniciar un servidor HTTP estático si se desea:
```powershell
python -m http.server 8000
# Abrir: http://localhost:8000
```

---

## 📄 Metadatos y Estándares Oficiales

Los geodatos se distribuyen acompañados de su **Ficha Técnica de Metadatos bajo el estándar ANLA-IGAC v4.0 e ISO 19139** disponible en:
* [docs/metadatos_omec_anla_v4.md](docs/metadatos_omec_anla_v4.md)
* [docs/metadatos_omec_iso19139.xml](docs/metadatos_omec_iso19139.xml)

---

## ⚖️ Términos de Licenciamiento

Los datos cartográficos y contenidos editoriales se distribuyen bajo la licencia internacional **Creative Commons Atribución-NoComercial-CompartirIgual 4.0 (CC BY-NC-SA 4.0)**. Queda prohibido su uso para fines comerciales o especulativos de tierras.