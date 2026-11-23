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
    zoomControl: false,
    scrollWheelZoom: false,
    doubleClickZoom: false,
    touchZoom: false,
    dragging: false
  });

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
        return {
          color: feat.properties.color || '#C28B38',
          weight: 4,
          opacity: 0.9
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
    zoomControl: true,
    minZoom: 11,
    maxZoom: 18
  });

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
 * Carga y simbolización de capas vectoriales
 */
function setupTacticalLayers() {
  // A. Capa de Zonificación Agroambiental
  if (typeof DATA_ZONIFICACION !== 'undefined') {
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
        layer.bindPopup(`
          <div class="popup-custom">
            <span class="popup-badge" style="background:${COLORS.zpres}; color:#fff;">Zonificación Agroambiental</span>
            <h4 style="margin:0.4rem 0; color:#1E3F1A;">${props.zona || 'Zona de Conservación'}</h4>
            <p><strong>Área:</strong> ${props.area_ha || 0} hectáreas</p>
            <p><strong>Régimen:</strong> ${props.regimen || 'OMEC Las Guacharacas'}</p>
          </div>
        `);
      }
    }).addTo(mapTactical);
  }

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
            <span class="popup-badge" style="background:#E06D28; color:#fff;">Perímetro Institucional</span>
            <h4 style="margin:0.4rem 0; color:#E06D28;">${p.nombre}</h4>
            <p><strong>Área Oficial:</strong> ${p.area_oficial_ha} ha</p>
            <p><strong>Categoría:</strong> ${p.categoria}</p>
            <p><strong>Marco:</strong> ${p.marco_legal}</p>
          </div>
        `);
      }
    }).addTo(mapTactical);
  }

  // D. Coberturas de la Tierra (CLC)
  if (typeof DATA_COBERTURAS !== 'undefined') {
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
    }); // No agregada de inicio para no saturar visualmente
  }

  // E. Senderos Ecoturísticos
  if (typeof DATA_SENDEROS !== 'undefined') {
    layerSenderos = L.geoJSON(DATA_SENDEROS, {
      style: function(feat) {
        return {
          color: feat.properties.color || '#E06D28',
          weight: 4.5,
          opacity: 0.95
        };
      },
      onEachFeature: function(feat, layer) {
        const p = feat.properties;
        layer.bindPopup(`
          <div class="popup-custom">
            <span class="popup-badge" style="background:${p.color}; color:#fff;">Ruta Ecoturística</span>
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
        layer.bindPopup(`
          <div class="popup-custom">
            <span class="popup-badge" style="background:#E06D28; color:#fff;">Punto de Monitoreo</span>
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
}

/**
 * Controladores de botones de capas (Layer Toggles)
 */
function setupLayerToggles() {
  const toggleBtn = (id, layer) => {
    const btn = document.getElementById(id);
    if (!btn || !layer) return;
    btn.addEventListener('click', () => {
      if (mapTactical.hasLayer(layer)) {
        mapTactical.removeLayer(layer);
        btn.classList.remove('active');
      } else {
        mapTactical.addLayer(layer);
        btn.classList.add('active');
      }
    });
  };

  toggleBtn('btn-layer-zonif', layerZonificacion);
  toggleBtn('btn-layer-predios', layerPredios);
  toggleBtn('btn-layer-limite', layerLimite);
  toggleBtn('btn-layer-coberturas', layerCoberturas);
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
