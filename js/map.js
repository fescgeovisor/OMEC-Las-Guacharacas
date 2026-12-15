/**
 * MAP.JS - Motor Cartográfico Dual-Mode (Leaflet 1.9+)
 * Portal Interactivo Oficial OMEC Las Guacharacas (Piojó, Atlántico)
 * Fundación Ecosistemas Secos de Colombia (FESC)
 */

let mapTactical = null;
let mapScrolly = null;

// Grupos de capas para el mapa táctico
let layerLimite = null;
let layerZonificacion = null;
let layerPredios = null;
let layerCoberturas = null;
let layerSenderos = null;
let layerPuntos = null;
let layerArboles = null;

// Puntero de sincronización en mapa
let syncMarker = null;

// PQ-A4/A5: etiquetas de zona (refuerzo no cromático) y registro para el panel mapa+lista
let layerZoneLabels = null;
const ZONE_LABELS = [
  { name: 'Conservación', latlng: [10.73516, -75.13425] },
  { name: 'Restauración', latlng: [10.75469, -75.16794] },
  { name: 'Agrosistemas', latlng: [10.75557, -75.17140] }
];
window.OMEC_FEATURE_LAYERS = { predios: {}, puntos: [], arboles: {} };

// Paleta de colores Bio-Territorial
const COLORS = {
  limite: '#2D5A27',
  zpres: '#1b4d24',
  zrest: '#c28b38',
  zus: '#8c9b3e',
  zcc: '#e06d28',
  sendero1: '#e06d28',
  sendero2: '#c28b38'
};

// Mapas base
const TILES = {
  satellite: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
    maxZoom: 19
  }),
  osm: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
  }),
  topo: L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
    attribution: 'Map data: &copy; OpenStreetMap, SRTM | Map style: &copy; OpenTopoMap',
    maxZoom: 17
  })
};

// Coordenadas centro OMEC Las Guacharacas (Piojó)
const OMEC_CENTER = [10.7410, -75.1420];
const OMEC_DEFAULT_ZOOM = 14;

/**
 * PQ-A3: nombre accesible para el botón de cierre de los popups de Leaflet.
 * Leaflet genera el control con el carácter «×» sin etiqueta; lectores de
 * pantalla necesitan «Cerrar detalle». Escape ya cierra (closeOnEscape).
 */
function omecPopupA11y(map) {
  if (!map) return;
  map.on('popupopen', () => {
    const btn = document.querySelector('.leaflet-popup-close-button');
    if (btn && !btn.getAttribute('aria-label')) {
      btn.setAttribute('aria-label', 'Cerrar detalle');
      btn.setAttribute('role', 'button');
      btn.setAttribute('tabindex', '0');
    }
  });
}

/**
 * Inicialización de Mapas
 */
function initMaps() {
  initScrollyMap();
  initTacticalMap();
}

/**
 * 1. Inicializa el mapa para la narrativa Scrollytelling
 */
function initScrollyMap() {
  const container = document.getElementById('map-scrolly');
  if (!container) return;

  mapScrolly = L.map('map-scrolly', {
    center: OMEC_CENTER,
    zoom: 13,
    // PQ-B4: render en canvas (menos nodos DOM, mejor rendimiento en móvil)
    preferCanvas: true,
    zoomControl: false,
    scrollWheelZoom: false,
    doubleClickZoom: false,
    touchZoom: false,
    dragging: false
  });
  omecPopupA11y(mapScrolly);

  // Capa base satelital sutil
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 18,
    opacity: 0.95
  }).addTo(mapScrolly);

  // Agregar límite y senderos en scrolly
  if (typeof DATA_LIMITE !== 'undefined') {
    L.geoJSON(DATA_LIMITE, {
      style: {
        color: '#E06D28',
        weight: 3,
        dashArray: '6, 6',
        fillColor: '#2D5A27',
        fillOpacity: 0.25
      }
    }).addTo(mapScrolly);
  }

  if (typeof DATA_SENDEROS !== 'undefined') {
    L.geoJSON(DATA_SENDEROS, {
      style: function(feat) {
        // PQ-A4: Sendero 2 punteado — distinción por estilo de línea, no solo color
        const esSendero2 = (feat.properties.nombre || '').includes('Guacharaca');
        return {
          color: feat.properties.color || '#C28B38',
          weight: 4,
          opacity: 0.9,
          dashArray: esSendero2 ? '8, 6' : null
        };
      }
    }).addTo(mapScrolly);
  }
}

/**
 * 2. Inicializa el Geovisor Táctico Autónomo
 */
function initTacticalMap() {
  const container = document.getElementById('map-tactical');
  if (!container) return;

  mapTactical = L.map('map-tactical', {
    center: OMEC_CENTER,
    zoom: OMEC_DEFAULT_ZOOM,
    // PQ-B4: render en canvas (menos nodos DOM, mejor rendimiento en móvil)
    preferCanvas: true,
    zoomControl: true,
    minZoom: 11,
    maxZoom: 18
  });
  omecPopupA11y(mapTactical);

  // Capa base predeterminada (Satélite)
  TILES.satellite.addTo(mapTactical);

  // Cargar capas vectoriales si existen las variables globales
  setupTacticalLayers();

  // Control de escala métrica
  L.control.scale({ imperial: false, metric: true, position: 'bottomleft' }).addTo(mapTactical);

  // Configurar botones de selector de capas en toolbar
  setupLayerToggles();
}

/**
 * PQ-B1: carga bajo demanda de payloads pesados (zonificación 667 KB y
 * coberturas 440 KB). Las geometrías NO se modifican: solo cambia el momento
 * de descarga/parseo. La inyección dinámica de <script> relativo funciona
 * también en file:// (sin fetch, sin CORS).
 */
const OMEC_SCRIPT_PROMISES = {};
function omecLoadScript(src) {
  if (OMEC_SCRIPT_PROMISES[src]) return OMEC_SCRIPT_PROMISES[src];
  OMEC_SCRIPT_PROMISES[src] = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => {
      delete OMEC_SCRIPT_PROMISES[src];
      reject(new Error('No se pudo cargar ' + src));
    };
    document.head.appendChild(s);
  });
  return OMEC_SCRIPT_PROMISES[src];
}

let zonifWanted = true; // la pill de zonificación inicia activa en el HTML
let zonifLoading = null;
let coberturasLoading = null;

/** Construye la capa de zonificación desde DATA_ZONIFICACION (ya cargada) + etiquetas de zona. */
function buildZonificacionLayer() {
  layerZonificacion = L.geoJSON(DATA_ZONIFICACION, {
    style: function(feat) {
      const zona = (feat.properties.zona || '').toLowerCase();
      let color = '#8c9b3e';
      if (zona.includes('preserv') || zona.includes('zpres')) color = COLORS.zpres;
      else if (zona.includes('restaur') || zona.includes('zrest')) color = COLORS.zrest;
      else if (zona.includes('sosten') || zona.includes('zus')) color = COLORS.zus;
      else if (zona.includes('condic') || zona.includes('zcc')) color = COLORS.zcc;

      return {
        fillColor: color,
        fillOpacity: 0.55,
        color: color,
        weight: 1,
        opacity: 0.85
      };
    },
    onEachFeature: function(feat, layer) {
      const props = feat.properties;
      // PQ-A4: distintivo con contraste AA según la zona (texto blanco legible)
      const badgeBg = (props.zona || '').toLowerCase().includes('restaur') ? '#8A5E18'
        : (props.zona || '').toLowerCase().includes('agro') ? '#47551A'
        : COLORS.zpres;
      layer.bindPopup(`
        <div class="popup-custom">
          <span class="popup-badge" style="background:${badgeBg}; color:#fff;">Zonificación Agroambiental</span>
          <h4 style="margin:0.4rem 0; color:#1E3F1A;">${props.zona || 'Zona de Conservación'}</h4>
          <p><strong>Área:</strong> ${props.area_ha || 0} hectáreas</p>
          <p><strong>Régimen:</strong> ${props.regimen || 'OMEC Las Guacharacas'}</p>
        </div>
      `);
    }
  });

  // PQ-A4: etiquetas permanentes de zona (lectura sin depender del color),
  // visibles desde el zoom 13 y sincronizadas con el toggle de zonificación.
  layerZoneLabels = L.layerGroup();
  ZONE_LABELS.forEach(z => {
    L.marker(z.latlng, {
      interactive: false,
      icon: L.divIcon({ className: 'zone-label', html: z.name, iconSize: null })
    }).addTo(layerZoneLabels);
  });
  const syncZoneLabels = () => {
    if (!layerZonificacion || !mapTactical.hasLayer(layerZonificacion)) return;
    if (mapTactical.getZoom() >= 13) {
      if (!mapTactical.hasLayer(layerZoneLabels)) layerZoneLabels.addTo(mapTactical);
    } else if (mapTactical.hasLayer(layerZoneLabels)) {
      mapTactical.removeLayer(layerZoneLabels);
    }
  };
  mapTactical.on('zoomend', syncZoneLabels);
  window.OMEC_SYNC_ZONE_LABELS = syncZoneLabels;
  return layerZonificacion;
}

/** Construye la capa de coberturas CLC desde DATA_COBERTURAS (ya cargada); no la agrega al mapa. */
function buildCoberturasLayer() {
  layerCoberturas = L.geoJSON(DATA_COBERTURAS, {
    style: function(feat) {
      const cob = (feat.properties.cobertura || '').toLowerCase();
      let color = '#3f7a37';
      if (cob.includes('bosque')) color = '#205423';
      else if (cob.includes('alta')) color = '#3f7a37';
      else if (cob.includes('baja')) color = '#6e9e50';
      else if (cob.includes('pasto') || cob.includes('arbol')) color = '#b5ab53';
      else if (cob.includes('limpio')) color = '#d9cf7b';
      else if (cob.includes('mosaico')) color = '#c28b38';
      else if (cob.includes('desnud')) color = '#d97736';

      return {
        fillColor: color,
        fillOpacity: 0.6,
        color: color,
        weight: 1
      };
    },
    onEachFeature: function(feat, layer) {
      layer.bindPopup(`
        <div class="popup-custom">
          <span class="popup-badge" style="background:#3f7a37; color:#fff;">Cobertura Vegetal CLC</span>
          <h4 style="margin:0.4rem 0;">${feat.properties.cobertura}</h4>
          <p><strong>Área:</strong> ${feat.properties.area_ha} ha</p>
        </div>
      `);
    }
  });
  return layerCoberturas;
}

/** Carga el payload de zonificación si falta y la construye; la agrega si la pill la quiere activa. */
function omecLoadLayerZonificacion() {
  if (layerZonificacion) return Promise.resolve(layerZonificacion);
  if (!zonifLoading) {
    zonifLoading = omecLoadScript('data/js/data_zonificacion.js')
      .then(() => {
        zonifLoading = null;
        buildZonificacionLayer();
        if (zonifWanted && layerZonificacion && !mapTactical.hasLayer(layerZonificacion)) {
          layerZonificacion.addTo(mapTactical);
          if (window.OMEC_SYNC_ZONE_LABELS) window.OMEC_SYNC_ZONE_LABELS();
        }
        return layerZonificacion;
      })
      .catch(err => {
        zonifLoading = null;
        console.warn('PQ-B1: zonificación no disponible:', err.message);
        return null;
      });
  }
  return zonifLoading;
}

/** Carga el payload de coberturas si falta y la construye (sin agregarla: decide el toggle). */
function omecLoadLayerCoberturas() {
  if (layerCoberturas) return Promise.resolve(layerCoberturas);
  return omecLoadScript('data/js/data_coberturas.js')
    .then(() => {
      buildCoberturasLayer();
      return layerCoberturas;
    })
    .catch(err => {
      console.warn('PQ-B1: coberturas no disponibles:', err.message);
      return null;
    });
}

/** PQ-B1: la zonificación se descarga en idle, tras el primer pintado del mapa. */
function scheduleZonificacionLoad() {
  const kick = () => omecLoadLayerZonificacion();
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(kick, { timeout: 2000 });
  } else {
    setTimeout(kick, 800);
  }
}

/**
 * Carga y simbolización de capas vectoriales
 */
function setupTacticalLayers() {
  // A. Zonificación Agroambiental: PQ-B1 carga bajo demanda (ver buildZonificacionLayer)

  // B. Capa de Predios Anonimizados (PARCELA-01 a PARCELA-44)
  if (typeof DATA_PREDIOS !== 'undefined') {
    layerPredios = L.geoJSON(DATA_PREDIOS, {
      style: {
        fillColor: '#FFFFFF',
        fillOpacity: 0.15,
        color: '#FFFFFF',
        weight: 1.5,
        dashArray: '3, 3'
      },
      onEachFeature: function(feat, layer) {
        const props = feat.properties;
        // PQ-A5: registro para el panel mapa+lista («Ver en el mapa»)
        window.OMEC_FEATURE_LAYERS.predios[props.codigo_parcela] = layer;
        layer.bindPopup(`
          <div class="popup-custom">
            <span class="popup-badge" style="background:#2D5A27; color:#fff;">Unidad Predial Campesina</span>
            <h4 style="margin:0.4rem 0; color:#2D5A27;">${props.codigo_parcela}</h4>
            <p><strong>Extensión:</strong> ${props.area_ha} ha</p>
            <p><strong>Municipio / Vereda:</strong> ${props.municipio} (${props.corregimiento})</p>
            <p><strong>Zonificación:</strong> ${props.zonificacion_predominante}</p>
            <p><strong>Cobertura Principal:</strong> ${props.cobertura_predominante}</p>
            <p><strong>Estatus:</strong> ${props.compromiso_conservacion}</p>
            <p style="font-size:0.75rem; color:#6b7280; margin-top:0.4rem;">* Información anonimizada en cumplimiento del protocolo de datos abiertos FESC.</p>
          </div>
        `);
      }
    }).addTo(mapTactical);
  }

  // C. Capa de Límite Exterior OMEC
  if (typeof DATA_LIMITE !== 'undefined') {
    layerLimite = L.geoJSON(DATA_LIMITE, {
      style: {
        color: '#E06D28',
        weight: 3.5,
        fillColor: 'transparent',
        opacity: 0.95
      },
      onEachFeature: function(feat, layer) {
        const p = feat.properties;
        layer.bindPopup(`
          <div class="popup-custom">
            <span class="popup-badge" style="background:#B34A0E; color:#fff;">Perímetro Institucional</span>
            <h4 style="margin:0.4rem 0; color:#E06D28;">${p.nombre}</h4>
            <p><strong>Área Oficial:</strong> ${p.area_oficial_ha} ha</p>
            <p><strong>Categoría:</strong> ${p.categoria}</p>
            <p><strong>Marco:</strong> ${p.marco_legal}</p>
          </div>
        `);
      }
    }).addTo(mapTactical);
  }

  // D. Coberturas de la Tierra (CLC): PQ-B1 carga en la primera activación del toggle

  // E. Senderos Ecoturísticos
  if (typeof DATA_SENDEROS !== 'undefined') {
    layerSenderos = L.geoJSON(DATA_SENDEROS, {
      style: function(feat) {
        // PQ-A4: Sendero 2 (La Guacharaca) punteado; Sendero 1 continuo
        const esSendero2 = (feat.properties.nombre || '').includes('Guacharaca');
        return {
          color: feat.properties.color || '#E06D28',
          weight: 4.5,
          opacity: 0.95,
          dashArray: esSendero2 ? '8, 6' : null
        };
      },
      onEachFeature: function(feat, layer) {
        const p = feat.properties;
        const esSendero2 = (p.nombre || '').includes('Guacharaca');
        const badgeBg = esSendero2 ? '#8A5E18' : '#B34A0E';
        layer.bindPopup(`
          <div class="popup-custom">
            <span class="popup-badge" style="background:${badgeBg}; color:#fff;">Ruta Ecoturística</span>
            <h4 style="margin:0.4rem 0;">${p.nombre}</h4>
            <p><strong>Distancia:</strong> ${p.distancia_km} km</p>
            <p><strong>Desnivel:</strong> +${p.desnivel_positivo_m} m (${p.cota_min_m} - ${p.cota_max_m} msnm)</p>
            <p><strong>Dificultad:</strong> ${p.dificultad}</p>
            <p><strong>Tiempo:</strong> ${p.tiempo_estimado}</p>
          </div>
        `);
      }
    }).addTo(mapTactical);
  }

  // F. Puntos de Monitoreo e Interés
  if (typeof DATA_PUNTOS !== 'undefined') {
    layerPuntos = L.geoJSON(DATA_PUNTOS, {
      pointToLayer: function(feat, latlng) {
        return L.circleMarker(latlng, {
          radius: 6,
          fillColor: '#E06D28',
          color: '#FFFFFF',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.9
        });
      },
      onEachFeature: function(feat, layer) {
        const p = feat.properties;
        // PQ-A5: registro en orden de DATA_PUNTOS para el panel mapa+lista
        window.OMEC_FEATURE_LAYERS.puntos.push(layer);
        layer.bindPopup(`
          <div class="popup-custom">
            <span class="popup-badge" style="background:#B34A0E; color:#fff;">Punto de Monitoreo</span>
            <h4 style="margin:0.4rem 0;">${p.nombre}</h4>
            <p>${p.tipo}</p>
          </div>
        `);
      }
    }).addTo(mapTactical);
  }

  // G. Árboles Censados en Rutas (con coordenadas)
  if (typeof DATA_ARBOLES !== 'undefined') {
    const arbolesConCoords = DATA_ARBOLES.filter(a => a.lat && a.lon);
    const arbolesFeatures = arbolesConCoords.map(a => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [a.lon, a.lat] },
      properties: a
    }));

    layerArboles = L.geoJSON({ type: "FeatureCollection", features: arbolesFeatures }, {
      pointToLayer: function(feat, latlng) {
        return L.circleMarker(latlng, {
          radius: 5,
          fillColor: '#2D5A27',
          color: '#C28B38',
          weight: 1.5,
          opacity: 1,
          fillOpacity: 0.85
        });
      },
      onEachFeature: function(feat, layer) {
        const p = feat.properties;
        // PQ-A5: registro por identificador para el panel mapa+lista
        if (p && p.id) window.OMEC_FEATURE_LAYERS.arboles[p.id] = layer;
        layer.bindPopup(`
          <div class="popup-custom">
            <span class="popup-badge" style="background:#2D5A27; color:#fff;">Flora Censada</span>
            <h4 style="margin:0.3rem 0; color:#1E3F1A;">${p.nombre_comun}</h4>
            <p style="font-style:italic; font-size:0.85rem; color:#4a5568;">${p.nombre_cientifico}</p>
            <p><strong>Familia:</strong> ${p.familia}</p>
            <p><strong>Sendero:</strong> ${p.sendero}</p>
            <p><strong>Uso:</strong> ${p.usos_tradicionales}</p>
            <p><strong>UICN:</strong> ${p.categoria_uicn}</p>
          </div>
        `);
      }
    }); // No agregada por defecto para control por botón
  }

  // PQ-B1: etiquetas de zona viven en buildZonificacionLayer; aquí solo se
  // programa la descarga diferida de la zonificación (idle tras primer pintado).
  scheduleZonificacionLoad();
}

/**
 * Controladores de botones de capas (Layer Toggles)
 */
function setupLayerToggles() {
  // PQ-A3: aria-pressed refleja el estado real de cada capa; extras acompaña a la capa principal
  const setLayerState = (btn, layer, extras, on) => {
    const all = [layer, ...(extras || [])].filter(Boolean);
    all.forEach(l => {
      if (on && !mapTactical.hasLayer(l)) mapTactical.addLayer(l);
      if (!on && mapTactical.hasLayer(l)) mapTactical.removeLayer(l);
    });
    if (btn) {
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (window.OMEC_SYNC_ZONE_LABELS) window.OMEC_SYNC_ZONE_LABELS();
  };

  const toggleBtn = (id, layer, extras) => {
    const btn = document.getElementById(id);
    if (!btn || !layer) return;
    const onNow = mapTactical.hasLayer(layer);
    btn.classList.toggle('active', onNow);
    btn.setAttribute('aria-pressed', onNow ? 'true' : 'false');
    btn.addEventListener('click', () => {
      setLayerState(btn, layer, extras, !mapTactical.hasLayer(layer));
    });
  };

  // PQ-B1: zonificación se precarga en idle; coberturas en su primera activación.
  // Ambos botones existen antes de que la capa esté construida: se cablean aparte.
  const btnZonif = document.getElementById('btn-layer-zonif');
  if (btnZonif) {
    btnZonif.addEventListener('click', () => {
      zonifWanted = !zonifWanted;
      if (layerZonificacion) {
        setLayerState(btnZonif, layerZonificacion, layerZoneLabels ? [layerZoneLabels] : null, zonifWanted);
      } else {
        // Aún descargando: la pill refleja la intención y se aplica al llegar la capa
        btnZonif.classList.toggle('active', zonifWanted);
        btnZonif.setAttribute('aria-pressed', zonifWanted ? 'true' : 'false');
        if (zonifWanted) omecLoadLayerZonificacion();
      }
    });
  }

  const btnCob = document.getElementById('btn-layer-coberturas');
  if (btnCob) {
    btnCob.addEventListener('click', () => {
      if (layerCoberturas) {
        setLayerState(btnCob, layerCoberturas, null, !mapTactical.hasLayer(layerCoberturas));
      } else if (!coberturasLoading) {
        // Primera activación: descargar el payload y encender al estar listo
        btnCob.classList.add('active');
        btnCob.setAttribute('aria-pressed', 'true');
        coberturasLoading = omecLoadLayerCoberturas()
          .then(() => {
            coberturasLoading = null;
            if (layerCoberturas) setLayerState(btnCob, layerCoberturas, null, true);
          })
          .catch(() => { coberturasLoading = null; });
      }
    });
  }

  toggleBtn('btn-layer-predios', layerPredios);
  toggleBtn('btn-layer-limite', layerLimite);
  toggleBtn('btn-layer-senderos', layerSenderos);
  toggleBtn('btn-layer-puntos', layerPuntos);
  toggleBtn('btn-layer-arboles', layerArboles);

  // Selector de mapa base
  const selectBase = document.getElementById('select-basemap');
  if (selectBase) {
    selectBase.addEventListener('change', (e) => {
      const mode = e.target.value;
      Object.values(TILES).forEach(tile => mapTactical.removeLayer(tile));
      if (TILES[mode]) TILES[mode].addTo(mapTactical);
    });
  }
}

/**
 * Sincronización de cursor del perfil de elevación al mapa
 */
function updateMapPointer(lat, lon, title = '') {
  if (!mapTactical) return;

  if (!syncMarker) {
    syncMarker = L.circleMarker([lat, lon], {
      radius: 9,
      fillColor: '#E06D28',
      color: '#FFFFFF',
      weight: 3,
      opacity: 1,
      fillOpacity: 1
    }).addTo(mapTactical);
  } else {
    syncMarker.setLatLng([lat, lon]);
  }

  if (title) {
    syncMarker.bindTooltip(title, { permanent: false, direction: 'top' }).openTooltip();
  }
}

// Inicializar mapas al cargar el DOM
document.addEventListener('DOMContentLoaded', initMaps);
