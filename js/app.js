/**
 * APP.JS - Orquestador Principal de Interfaz y Analítica SVG
 * Portal Interactivo Oficial OMEC Las Guacharacas (Piojó, Atlántico)
 * Fundación Ecosistemas Secos de Colombia (FESC) | Estado del Arte 2026
 */

document.addEventListener('DOMContentLoaded', () => {
  initKPICounters();
  renderAnalyticsCharts();
  initLightbox();
  initThemeToggle();
  initAudioSim();
  highlightActiveNav();
  initMobileNav();
  initTabsA11y();
  initA11yPanel();
  initShortcutsDialog();
});

/**
 * 1. Animación fluida de contadores de KPIs
 */
function initKPICounters() {
  const kpiElements = document.querySelectorAll('.kpi-number');
  if (!kpiElements.length) return;

  // PQ-A1: con movimiento reducido el valor final aparece de inmediato, sin animación.
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    kpiElements.forEach(el => {
      const targetVal = parseFloat(el.getAttribute('data-target') || '0');
      el.textContent = (targetVal % 1 !== 0) ? targetVal.toFixed(1) : String(Math.round(targetVal));
    });
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const targetVal = parseFloat(el.getAttribute('data-target') || '0');
        const isDecimal = targetVal % 1 !== 0;
        let current = 0;
        const step = targetVal / 40;

        const timer = setInterval(() => {
          current += step;
          if (current >= targetVal) {
            current = targetVal;
            clearInterval(timer);
          }
          el.textContent = isDecimal ? current.toFixed(1) : Math.round(current);
        }, 25);

        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  kpiElements.forEach(el => observer.observe(el));
}

/**
 * 2. Renderizado de Gráficos Analíticos Donut SVG Ultraligeros
 */
function renderAnalyticsCharts() {
  if (typeof DATA_KPIS === 'undefined') return;

  // Dona unica de Zonificacion (ajuste Seccion 3): una sola dona con las
  // 4 zonas acompanada de leyenda numerada textual (nombre, % exacto,
  // hectareas y descripcion), para no depender solo del color ni del
  // angulo. Numeros sobre cada rebanada; la rebanada pequena lleva
  // llamada externa. El centro muestra el total zonificado y los
  // colores de texto usan variables de tema (validos en modo oscuro).
  function renderZonifDonut(zonas) {
    const cx = 120, cy = 120, r = 76, sw = 30;
    const C = 2 * Math.PI * r;
    const total = zonas.reduce((acc, z) => acc + z.area_ha, 0);
    let start = 0;
    let segs = '';
    let labels = '';
    zonas.forEach((z, i) => {
      const len = (z.porcentaje / 100) * C;
      const visLen = Math.max(len - Math.min(2, len * 0.3), 0.8);
      segs += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${z.color}" stroke-width="${sw}" stroke-dasharray="${visLen.toFixed(2)} ${(C - visLen).toFixed(2)}" stroke-dashoffset="${(C - start).toFixed(2)}" />`;
      const mid = ((start / C) * 360 + (z.porcentaje / 2) * 3.6 - 90) * Math.PI / 180;
      if (z.porcentaje >= 8) {
        const x = (cx + r * Math.cos(mid)).toFixed(1);
        const y = (cy + r * Math.sin(mid)).toFixed(1);
        labels += `<text class="zonif-seg-num" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="15">${i + 1}</text>`;
      } else {
        const x1 = (cx + (r + sw / 2 + 2) * Math.cos(mid)).toFixed(1);
        const y1 = (cy + (r + sw / 2 + 2) * Math.sin(mid)).toFixed(1);
        const x2 = (cx + (r + sw / 2 + 15) * Math.cos(mid)).toFixed(1);
        const y2 = (cy + (r + sw / 2 + 15) * Math.sin(mid)).toFixed(1);
        labels += `<line class="zonif-leader" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" /><text class="zonif-seg-num-out" x="${x2}" y="${y2}" text-anchor="middle" dominant-baseline="middle" font-size="14">${i + 1}</text>`;
      }
      start += len;
    });
    const aria = zonas.map(z => `${z.zona}: ${z.porcentaje}%, ${z.area_ha} ha`).join('. ');
    return `<svg class="zonif-donut" viewBox="0 0 240 240" role="img" aria-label="Dona de zonificacion agroambiental. ${aria}."><title>Zonificacion Agroambiental Concertada</title><g transform="rotate(-90 ${cx} ${cy})">${segs}</g>${labels}<text class="zonif-donut-center" x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="21">${total.toFixed(1)} ha</text><text class="zonif-donut-center-sub" x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="11">Total · ${zonas.length} zonas</text></svg>`;
  }

  // Contenedor Zonificacion: dona unica + leyenda numerada textual
  const contZonif = document.getElementById('chart-zonificacion-list');
  if (contZonif && DATA_KPIS.zonificacion_agroambiental) {
    const zonas = DATA_KPIS.zonificacion_agroambiental;
    let legend = '';
    zonas.forEach((z, i) => {
      legend += `
        <li class="zonif-legend-item">
          <span class="zonif-badge" style="background-color:${z.color};" aria-hidden="true">${i + 1}</span>
          <div>
            <div class="zonif-legend-title">${z.zona}</div>
            <div class="zonif-legend-sub"><strong>${z.porcentaje}%</strong> &bull; ${z.area_ha} ha &mdash; ${z.descripcion}</div>
          </div>
        </li>
      `;
    });
    contZonif.innerHTML = `<div class="zonif-chart">${renderZonifDonut(zonas)}<ol class="zonif-legend">${legend}</ol></div>`;
  }

  // Contenedor Coberturas CLC — Barras desplegables (ajuste Sección 3):
  // una sola fila por clase (barra proporcional + nombre + %). Al pulsarla
  // se despliega su tarjeta con ha, % del territorio, foto temporal y
  // descripción. Patrón APG: botones con aria-expanded/aria-controls y un
  // solo panel abierto a la vez. La Zonificación usa una sola dona con leyenda numerada textual.
  const contCob = document.getElementById('chart-coberturas-list');
  if (contCob && DATA_KPIS.coberturas_vegetales_clc) {
    const CLC_FOTOS = {
      BDB: 'clc-bdb.jpg', VSA: 'clc-vsa.jpg', VSB: 'clc-vsb.jpg',
      PArb: 'clc-parb.jpg', PL: 'clc-pl.jpg', MCP: 'clc-mcp.jpg', TDD: 'clc-tdd.jpg'
    };
    const CLC_DESC = {
      BDB: 'Formación boscosa de dosel continuo y estructura densa, propia de relictos conservados del bosque seco tropical.',
      VSA: 'Vegetación leñosa en recuperación con estratos altos, en tránsito hacia el bosque maduro.',
      VSB: 'Vegetación leñosa baja en etapas tempranas de sucesión, con predominio de arbustos y árboles jóvenes.',
      PArb: 'Pastizales con presencia dispersa de árboles, usados en sistemas ganaderos extensivos.',
      PL: 'Pastizales sin arbolado, dedicados a la ganadería y otras actividades agropecuarias.',
      MCP: 'Mosaico de cultivos, pastos y espacios naturales en parcelas campesinas.',
      TDD: 'Superficies sin cobertura vegetal o degradadas, candidatas a restauración activa.'
    };
    const maxPct = Math.max(...DATA_KPIS.coberturas_vegetales_clc.map(c => c.porcentaje));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let html = '';
    DATA_KPIS.coberturas_vegetales_clc.forEach((c, i) => {
      const foto = CLC_FOTOS[c.sigla] || '';
      const w = Math.round((c.porcentaje / maxPct) * 100);
      html += `
        <div class="clc-item">
          <h5 class="clc-head-wrap">
            <button type="button" class="clc-bar-btn clc-head" id="clc-btn-${i}" aria-expanded="false" aria-controls="clc-panel-${i}" aria-label="Ver ${c.cobertura}: ${c.area_ha} ha, ${c.porcentaje}%">
              <span class="clc-bar-name">${c.cobertura} (${c.sigla})</span>
              <span class="clc-bar-track" aria-hidden="true"><span class="clc-bar-fill" style="width:${w}%; background-color:${c.color};"></span></span>
              <span class="clc-bar-pct" aria-hidden="true">${c.porcentaje}%</span>
              <span class="clc-chevron" aria-hidden="true">&#9662;</span>
            </button>
          </h5>
          <div class="clc-panel" id="clc-panel-${i}" role="region" aria-labelledby="clc-btn-${i}" hidden>
            <figure class="clc-figure">
              <img class="clc-img" src="assets/img/coberturas/${foto}" alt="Vista de ${c.cobertura} en la OMEC Las Guacharacas (foto temporal)" width="900" height="600" loading="lazy" decoding="async">
              <figcaption class="clc-caption">Foto temporal — pendiente de validación del equipo técnico</figcaption>
            </figure>
            <div class="clc-data">
              <p class="clc-figures"><strong>${c.area_ha} ha</strong> &bull; ${c.porcentaje}% del territorio</p>
              <p class="clc-desc">${CLC_DESC[c.sigla] || 'Cobertura representativa del Bosque Seco Tropical.'}</p>
            </div>
          </div>
        </div>
      `;
    });
    contCob.innerHTML = html;

    const heads = contCob.querySelectorAll('.clc-head');
    heads.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        const willOpen = btn.getAttribute('aria-expanded') !== 'true';
        heads.forEach(b => {
          const panel = document.getElementById(b.getAttribute('aria-controls'));
          b.setAttribute('aria-expanded', 'false');
          b.classList.remove('open');
          if (panel) panel.hidden = true;
        });
        if (willOpen) {
          const panel = document.getElementById(btn.getAttribute('aria-controls'));
          btn.setAttribute('aria-expanded', 'true');
          btn.classList.add('open');
          if (panel) {
            panel.hidden = false;
            panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
          }
        }
      });
      // Teclas APG del acordeón: flechas, Inicio y Fin mueven el foco
      btn.addEventListener('keydown', (e) => {
        let target = null;
        if (e.key === 'ArrowDown') target = heads[(i + 1) % heads.length];
        if (e.key === 'ArrowUp') target = heads[(i - 1 + heads.length) % heads.length];
        if (e.key === 'Home') target = heads[0];
        if (e.key === 'End') target = heads[heads.length - 1];
        if (target) { e.preventDefault(); target.focus(); }
      });
    });
  }
}

/**
 * 3. Modal Lightbox para la Galería Curada WebP
 */
function initLightbox() {
  const cards = document.querySelectorAll('.gallery-card');
  const modal = document.getElementById('lightbox-modal');
  const modalImg = document.getElementById('lightbox-img');
  const modalCaption = document.getElementById('lightbox-caption');
  const btnClose = document.getElementById('lightbox-close');

  if (!modal || !modalImg) return;

  let lastFocusedCard = null;

  function openLightbox(card) {
    const img = card.querySelector('img');
    const cap = card.querySelector('.gallery-caption');
    const sub = card.querySelector('.gallery-sub');
    if (!img) return;
    lastFocusedCard = card;
    modalImg.src = img.src;
    modalImg.alt = img.alt || 'Ampliación de fotografía';
    if (modalCaption) {
      modalCaption.innerHTML = `<strong>${cap ? cap.textContent : ''}</strong><br><span style="font-size:0.85rem; color:#dfac5e;">${sub ? sub.textContent : ''}</span>`;
    }
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    if (btnClose) btnClose.focus();
  }

  function closeLightbox() {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    if (lastFocusedCard) lastFocusedCard.focus();
  }

  cards.forEach(card => {
    // PQ-A3: nombre accesible desde el pie de foto y activación por teclado (Enter/Espacio)
    const cap = card.querySelector('.gallery-caption');
    if (cap && cap.textContent.trim()) {
      card.setAttribute('aria-label', `Ampliar fotografía: ${cap.textContent.trim()}`);
    }
    card.addEventListener('click', () => openLightbox(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        openLightbox(card);
      }
    });
  });

  if (btnClose) {
    btnClose.addEventListener('click', closeLightbox);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeLightbox();
  });

  // PQ-A3: Escape cierra el visor y devuelve el foco a la tarjeta de origen
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeLightbox();
  });
}

/**
 * 4. Conmutador de Modo Oscuro (PQ-A1: respeta la preferencia del sistema y la persistencia)
 * El estado vive en <html data-theme>; el script del <head> ya aplicó la preferencia
 * guardada o del sistema operativo antes del primer pintado.
 */
function omecThemeStorage(action, value) {
  try {
    if (action === 'get') return window.localStorage.getItem('omec-theme');
    if (action === 'set') window.localStorage.setItem('omec-theme', value);
  } catch (e) { /* file:// o modo privado: el tema aplica solo a la visita actual */ }
  return null;
}

function applyOmecTheme(isDark, btnToggle) {
  const root = document.documentElement;
  if (isDark) root.setAttribute('data-theme', 'dark');
  else root.removeAttribute('data-theme');
  if (btnToggle) {
    btnToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    btnToggle.setAttribute('aria-label', isDark ? 'Desactivar modo oscuro (activar modo claro)' : 'Activar modo oscuro');
    btnToggle.innerHTML = isDark ? '☀️' : '🌙';
  }
}

function initThemeToggle() {
  const btnToggle = document.getElementById('theme-toggle');
  if (!btnToggle) return;

  const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const startsDark = document.documentElement.getAttribute('data-theme') === 'dark';
  applyOmecTheme(startsDark, btnToggle);

  btnToggle.addEventListener('click', () => {
    const nextDark = document.documentElement.getAttribute('data-theme') !== 'dark';
    applyOmecTheme(nextDark, btnToggle);
    omecThemeStorage('set', nextDark ? 'dark' : 'light');
  });

  // PQ-A1: sin elección guardada, el tema sigue los cambios del sistema operativo
  if (media && typeof media.addEventListener === 'function') {
    media.addEventListener('change', (e) => {
      if (!omecThemeStorage('get')) applyOmecTheme(!!e.matches, btnToggle);
    });
  }
}

/**
 * 5. Sintetizador de Bioacústica y Canto de Aves (Web Audio API)
 */
function initAudioSim() {
  const btnAudio = document.getElementById('btn-play-birdsong');
  if (!btnAudio) return;

  let audioCtx = null;
  let isPlaying = false;

  btnAudio.addEventListener('click', () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (isPlaying) {
      btnAudio.textContent = '🔊 Escuchar Canto (Ortalis garrula)';
      isPlaying = false;
      return;
    }

    isPlaying = true;
    btnAudio.textContent = '⏸ Pausar Sonido';

    // Sintetizar secuencia característica rítmica de la Guacharaca caribeña
    const now = audioCtx.currentTime;
    const notes = [
      { f: 580, dur: 0.12, del: 0 },
      { f: 720, dur: 0.15, del: 0.14 },
      { f: 640, dur: 0.22, del: 0.32 },
      { f: 580, dur: 0.12, del: 0.7 },
      { f: 720, dur: 0.15, del: 0.84 },
      { f: 640, dur: 0.25, del: 1.02 }
    ];

    notes.forEach(n => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(n.f, now + n.del);

      gain.gain.setValueAtTime(0.01, now + n.del);
      gain.gain.linearRampToValueAtTime(0.2, now + n.del + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.del + n.dur);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now + n.del);
      osc.stop(now + n.del + n.dur);
    });

    setTimeout(() => {
      btnAudio.textContent = '🔊 Escuchar Canto (Ortalis garrula)';
      isPlaying = false;
    }, 1600);
  });
}

/**
 * 6. Resaltado de enlace activo en navegación al scrollear
 */
function highlightActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset + 120;

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');

      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  });
}

/* ==========================================================================
   PQ-A · ACCESIBILIDAD (WCAG 2.2 AA)
   ========================================================================== */

/**
 * PQ-A2 · Menú móvil accesible.
 * El botón hamburguesa despliega/cierra la navegación; Escape y el cambio
 * de tamaño a escritorio lo cierran y devuelven el foco de forma segura.
 */
function initMobileNav() {
  const btnToggle = document.getElementById('nav-toggle');
  const navList = document.getElementById('primary-nav');
  if (!btnToggle || !navList) return;

  const setOpen = (open) => {
    navList.classList.toggle('open', open);
    btnToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    btnToggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    btnToggle.innerHTML = open ? '&#10005;' : '&#9776;';
  };
  const isOpen = () => navList.classList.contains('open');

  btnToggle.addEventListener('click', () => setOpen(!isOpen()));

  navList.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      setOpen(false);
      btnToggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && isOpen()) setOpen(false);
  });
}

/**
 * PQ-A3 · Patrón APG tabs sobre los tablists existentes.
 * Sincroniza aria-selected/tabindex con los handlers de clic ya definidos
 * (elevation_profile.js, tables_filter.js) y agrega navegación por flechas,
 * Inicio/Fin con activación automática (foco + clic en la pestaña destino).
 */
function initTabsA11y() {
  document.querySelectorAll('[role="tablist"]').forEach((tablist) => {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    if (tabs.length < 2) return;

    const sync = (selectedTab) => {
      tabs.forEach(t => {
        const selected = t === selectedTab;
        t.setAttribute('aria-selected', selected ? 'true' : 'false');
        t.tabIndex = selected ? 0 : -1;
      });
    };

    // Captura: corre antes que los handlers de clic específicos y mantiene el ARIA al día
    tablist.addEventListener('click', (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (tab) sync(tab);
    }, true);

    tablist.addEventListener('keydown', (e) => {
      const current = document.activeElement;
      const idx = tabs.indexOf(current);
      if (idx === -1) return;
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;
      else return;
      e.preventDefault();
      const nextTab = tabs[nextIdx];
      sync(nextTab);
      nextTab.focus();
      nextTab.click(); // reutiliza el handler de activación existente
    });

    const initial = tabs.find(t => t.getAttribute('class') && t.classList.contains('active')) || tabs[0];
    sync(initial);
  });
}

/**
 * PQ-A5 · Panel mapa+lista: réplica textual navegable de predios, puntos y árboles.
 * Cada fila incluye «Ver en el mapa», que desplaza el geovisor táctico, activa la
 * capa si estaba apagada, centra el elemento y abre su detalle emergente.
 */
function omecFeatureCentroid(feature) {
  const geom = feature && feature.geometry;
  if (!geom) return null;
  const polys = geom.type === 'MultiPolygon' ? geom.coordinates : [geom.coordinates];
  const ring = polys[0] && polys[0][0];
  if (!ring || !ring.length) return null;
  let lng = 0, lat = 0;
  ring.forEach(p => { lng += p[0]; lat += p[1]; });
  return [lat / ring.length, lng / ring.length];
}

function omecShowOnMap(kind, key, fallbackLatLng) {
  const section = document.getElementById('geovisor');
  if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (typeof mapTactical === 'undefined' || !mapTactical) return;

  const registry = window.OMEC_FEATURE_LAYERS || {};
  let layer = null;
  if (kind === 'predios' && registry.predios) layer = registry.predios[key] || null;
  if (kind === 'puntos' && Array.isArray(registry.puntos)) {
    layer = registry.puntos[key] || null;
  }
  if (kind === 'arboles' && registry.arboles) layer = registry.arboles[key] || null;

  // Activar la capa correspondiente y sincronizar su pill (PQ-A3)
  const pillIds = { predios: 'btn-layer-predios', puntos: 'btn-layer-puntos', arboles: 'btn-layer-arboles' };
  const pill = document.getElementById(pillIds[kind]);
  const layerGroup = { predios: layerPredios, puntos: layerPuntos, arboles: layerArboles }[kind];
  if (pill && layerGroup && !mapTactical.hasLayer(layerGroup)) {
    mapTactical.addLayer(layerGroup);
    pill.classList.add('active');
    pill.setAttribute('aria-pressed', 'true');
  }

  const target = layer ? layer.getLatLng() : fallbackLatLng;
  if (!target) return;
  mapTactical.flyTo(target, Math.max(mapTactical.getZoom(), 15), { duration: 0.9 });
  if (layer) {
    // Abrir el detalle tras el desplazamiento (Leaflet conserva la referencia abierta)
    window.setTimeout(() => layer.openPopup(), 950);
  }
}

function omecBuildA11yList(listEl, items) {
  if (!listEl) return;
  listEl.innerHTML = '';
  items.forEach(item => {
    const li = document.createElement('li');
    const textWrap = document.createElement('span');
    textWrap.className = 'a11y-item-text';
    const title = document.createElement('strong');
    title.textContent = item.title;
    const sub = document.createElement('span');
    sub.className = 'a11y-item-sub';
    sub.textContent = item.sub;
    textWrap.appendChild(title);
    textWrap.appendChild(sub);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-ver-mapa';
    btn.textContent = 'Ver en el mapa';
    btn.setAttribute('aria-label', `Centrar el mapa en ${item.title} y abrir su detalle`);
    btn.addEventListener('click', () => omecShowOnMap(item.kind, item.key, item.latlng));

    li.appendChild(textWrap);
    li.appendChild(btn);
    listEl.appendChild(li);
  });
  if (!items.length) {
    const li = document.createElement('li');
    li.textContent = 'Sin elementos disponibles.';
    listEl.appendChild(li);
  }
}

function initA11yPanel() {
  const btnToggle = document.getElementById('btn-a11y-panel');
  const panelBody = document.getElementById('a11y-panel-body');
  if (!btnToggle || !panelBody) return;

  let built = false;
  function buildLists() {
    if (built) return;
    built = true;

    if (typeof DATA_PREDIOS !== 'undefined' && DATA_PREDIOS.features) {
      const items = DATA_PREDIOS.features.map(f => {
        const c = omecFeatureCentroid(f);
        return {
          kind: 'predios',
          key: f.properties.codigo_parcela,
          latlng: c,
          title: `${f.properties.codigo_parcela} · ${f.properties.area_ha} ha`,
          sub: `${f.properties.zonificacion_predominante} — ${f.properties.cobertura_predominante}`
        };
      });
      omecBuildA11yList(document.getElementById('a11y-list-predios'), items);
    }

    if (typeof DATA_PUNTOS !== 'undefined' && DATA_PUNTOS.features) {
      const items = DATA_PUNTOS.features.map((f, i) => {
        const coords = f.geometry.coordinates;
        return {
          kind: 'puntos',
          key: i,
          latlng: [coords[1], coords[0]],
          title: f.properties.nombre,
          sub: f.properties.tipo
        };
      });
      omecBuildA11yList(document.getElementById('a11y-list-puntos'), items);
    }

    if (typeof DATA_ARBOLES !== 'undefined') {
      const withCoords = DATA_ARBOLES.filter(a => a.lat && a.lon);
      const items = withCoords.map(a => ({
        kind: 'arboles',
        key: a.id,
        latlng: [a.lat, a.lon],
        title: `${a.nombre_comun} (${a.id})`,
        sub: `${a.nombre_cientifico} — ${a.sendero}`
      }));
      omecBuildA11yList(document.getElementById('a11y-list-arboles'), items);
    }
  }

  btnToggle.addEventListener('click', () => {
    const willOpen = panelBody.hidden;
    panelBody.hidden = !willOpen;
    btnToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    if (willOpen) {
      buildLists();
      const firstList = panelBody.querySelector('.a11y-list');
      if (firstList) firstList.scrollTop = 0;
    }
  });
}

/**
 * PQ-A5 · Diálogo de atajos de teclado (<dialog> nativo: foco atrapado y Escape incluidos).
 * Se abre con el botón de la barra del geovisor o con la tecla ? fuera de campos de texto.
 */
function initShortcutsDialog() {
  const dialog = document.getElementById('shortcuts-dialog');
  const btnOpen = document.getElementById('btn-shortcuts');
  const btnClose = document.getElementById('btn-close-shortcuts');
  if (!dialog) return;

  function openDialog() {
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }
  function closeDialog() {
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
    if (btnOpen) btnOpen.focus();
  }

  if (btnOpen) btnOpen.addEventListener('click', openDialog);
  if (btnClose) btnClose.addEventListener('click', closeDialog);

  document.addEventListener('keydown', (e) => {
    if (e.key !== '?') return;
    const tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
    e.preventDefault();
    openDialog();
  });
}
