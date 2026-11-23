# Ficha Técnica de Metadatos Geográficos — Perfil ANLA-IGAC v4.0 / ISO 19139
**Proyecto:** Otras Medidas Efectivas de Conservación Basadas en Áreas (OMEC) Las Guacharacas  
**Jurisdicción:** Corregimientos de Hibácharo y El Cerrito, Municipio de Piojó, Departamento del Atlántico, Colombia  
**Entidad Custodia y Productora:** Fundación Ecosistemas Secos de Colombia (FESC)  
**Iniciativa Financiadora:** Programa Conserva Aves Colombia &bull; Convenio 075/2023  
**Fecha de Consolidación:** Noviembre de 2026  
**Versión de Metadatos:** v1.0.0  
**Perfil de Aplicación:** Perfil Colombiano de Metadatos Geográficos (ANLA-IGAC v4.0 / ISO 19115 / ISO 19139)  

---

## 1. Identificación del Recurso Espacial

* **Título del Conjunto de Datos:** Cartografía Oficial, Zonificación Agroambiental y Línea Base Biocultural de la OMEC Las Guacharacas.
* **Fecha de Creación:** 2024-12-13 (Ajustes Diciembre 2024).
* **Fecha de Publicación Digital:** 2026-11-23.
* **Forma de Presentación:** Mapa digital vectorial (GeoJSON, Shapefile, KML) y modelo tabular relacional.
* **Resumen Ejecutivo (Abstract):**  
  Conjunto de datos geoespaciales y tablas temáticas que delimitan y caracterizan las **609,30 hectáreas** de la primera OMEC comunitaria reconocida en el departamento del Atlántico. Integra el límite exterior, la zonificación agroambiental concertada (Preservación, Restauración, Uso Sostenible y Conservación Condicionada), la parcelación catastral rural anonimizada de 44 unidades campesinas, la cobertura vegetal bajo metodología Corine Land Cover adaptada, la traza de senderos ecoturísticos (Los Macondos y La Guacharaca) y el censo georreferenciado de 96 especies arbóreas y 130 especies de aves registradas bajo el Convenio 075/2023.
* **Propósito:**  
  Servir como instrumento vinculante de ordenamiento ambiental comunitario, monitoreo de la biodiversidad, divulgación científica y rendición de cuentas en el marco del Convenio de Diversidad Biológica (Meta 3 Kunming-Montreal).
* **Estado del Recurso:** Completado y formalmente validado.
* **Frecuencia de Mantenimiento:** Trimestral (asociada a los monitoreos comunitarios de avifauna y fenología).

---

## 2. Puntos de Contacto y Custodia de Datos

* **Organización Responsable:** Fundación Ecosistemas Secos de Colombia (FESC).
* **Rol:** Custodio, Propietario Intelectual y Autor Técnico.
* **Página Web Corporativa:** [https://ecosistemassecos.org/es/](https://ecosistemassecos.org/es/)
* **Correo Electrónico de Contacto:** `contacto@ecosistemassecos.org`
* **Localización Física:** Barranquilla, Atlántico, Colombia.
* **Organizaciones Aliadas:**  
  - Alianza Conserva Aves (National Audubon Society, BirdLife International, Fondo Acción, RedLAC).
  - Corporación Autónoma Regional del Atlántico (CRA).
  - Asociación Campesina de Conservación de Hibácharo y El Cerrito.

---

## 3. Cobertura Espacial y Temporal

### Cobertura Espacial (Bounding Box WGS84 - EPSG:4326)
* **Longitud Oeste (Oeste Bounding):** -75.1698° W
* **Longitud Este (Este Bounding):** -75.1220° W
* **Latitud Sur (Sur Bounding):** 10.7250° N
* **Latitud Norte (Norte Bounding):** 10.7580° N
* **Altitud:** 90 msnm a 210 msnm (Lomerío de la Serranía de Piojó).

### Cobertura Temporal
* **Periodo de Levantamiento:** 10 de mayo de 2023 &ndash; 10 de julio de 2026.
* **Hito Histórico de Base:** Diagnóstico inicial y Plan de Manejo RFP El Palomar (USAID / EcoSecos 2011).

---

## 4. Sistema de Referencia Espacial

* **Sistema de Coordenadas de Publicación Web:**  
  - Sistema de Referencia Geodésico: WGS84 (World Geodetic System 1984).
  - Código EPSG: `EPSG:4326`.
  - Formato de Almacenamiento: GeoJSON conforme al RFC 7946 (coordenadas en grados decimales con 5 decimales de precisión).
* **Sistema de Coordenadas de Fuente Cartográfica:**  
  - Proyección Oficial de Colombia: MAGNA-SIRGAS Origen Nacional (CTM12).
  - Código EPSG: `EPSG:9377`.
  - Elipsoide: GRS80.
  - Meridiano Central: 73° 00' W &bull; Latitud de Origen: 4° 00' N.

---

## 5. Linaje, Calidad y Trazabilidad de los Datos (Genealogy)

1. **Levantamiento Predial y Concertación Comunitaria (2023 - 2024):**  
   Deslinde participativo en campo con receptores GPS submétricos y teléfonos móviles calibrados, cruzando la información con salidas catastrales del Instituto Geográfico Agustín Codazzi (IGAC). Se formalizaron acuerdos voluntarios con 34 familias campesinas sobre 44 predios.
2. **Fotointerpretación de Coberturas Vegetales:**  
   Interpretación multitemporal sobre mosaicos PlanetScope (3m) y ortofotos satelitales a escala 1:10.000, validada con inventarios florísticos y muestreos de campo en 12 estaciones.
3. **Anonimización Forense de Datos Personales (Noviembre 2026):**  
   Cumpliendo la Ley 1581 de 2012 de Protección de Datos Personales, se eliminaron los nombres, cédulas y folios de matrícula, asignando la codificación determinista `PARCELA-01` a `PARCELA-44`.
4. **Reproyección y Simplificación Topológica:**  
   Ejecutada con el motor ArcPy 3.4.2 en ArcGIS Pro. Se aplicó simplificación topológica (algoritmo Douglas-Peucker con tolerancia calibrada a 4 metros) asegurando que ninguna capa supere los 2 MB para carga web ultrarrápida.

---

## 6. Diccionario de Datos del Paquete Geoespacial

### Capa 1: `predios_omec_anonimizados.geojson`
* `codigo_parcela` (String, 10): Identificador público de la parcela (`PARCELA-01` .. `PARCELA-44`).
* `area_ha` (Double, 2 decimales): Extensión de la unidad calculada geodésicamente en hectáreas.
* `municipio` (String, 50): Municipio sede ("Piojó").
* `corregimiento` (String, 50): Vereda o corregimiento ("Hibácharo / El Cerrito").
* `zonificacion_predominante` (String, 50): Zona agroambiental mayoritaria (ZPres, ZRest, ZUS, ZCC).
* `cobertura_predominante` (String, 50): Tipo de cobertura vegetal CLC dominante.
* `compromiso_conservacion` (String, 60): Modalidad del acuerdo voluntario firmado.
* `tipo_tenencia` (String, 60): Naturaleza de la tenencia comunitaria privada.

### Capa 2: `zonificacion_agroambiental.geojson`
* `zona` (String, 60): Nombre de la zona de manejo concertada.
* `area_ha` (Double): Superficie en hectáreas de cada polígono.
* `regimen` (String, 40): Régimen normativo ("OMEC Las Guacharacas").

### Capa 3: `coberturas_tierra_clc.geojson`
* `cobertura` (String, 60): Nombre de la cobertura CLC nivel 3 adaptada (ej. "Bosque Denso Bajo", "Pastos Arbolados").
* `area_ha` (Double): Superficie calculada en hectáreas.
* `metodologia` (String, 50): "Corine Land Cover Adaptada Colombia".

### Capa 4: `senderos_ecoturisticos.geojson`
* `id` (String, 15): Código del sendero (`SENDERO-01`, `SENDERO-02`).
* `nombre` (String, 50): Nombre oficial de la ruta.
* `distancia_km` (Double): Longitud total del trazado en kilómetros.
* `desnivel_positivo_m` (Integer): Ganancia altimétrica en metros.
* `cota_min_m` / `cota_max_m` (Integer): Rango altitudinal sobre el nivel del mar.
* `tiempo_estimado` (String, 20): Duración recomendada de la caminata.
* `dificultad` (String, 20): Nivel técnico exigido al visitante.

---

## 7. Términos de Uso, Acceso y Distribución

* **Licencia de Datos Abiertos:** Creative Commons Atribución &ndash; NoComercial &ndash; CompartirIgual 4.0 Internacional (CC BY-NC-SA 4.0).
* **Restricciones de Uso:**  
  Queda prohibida la comercialización no autorizada de las geometrías o su utilización con fines especulativos de tierras. Toda publicación científica, cartográfica o académica debe atribuir formalmente la fuente:  
  *Fundación Ecosistemas Secos de Colombia (FESC) & Conserva Aves Colombia (2026). Cartografía Oficial y Monitoreo Biocultural OMEC Las Guacharacas.*
