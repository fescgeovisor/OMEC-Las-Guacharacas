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
});

/**
 * 1. Animación fluida de contadores de KPIs
 */
function initKPICounters() {
  const kpiElements = document.querySelectorAll('.kpi-number');
  if (!kpiElements.length) return;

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

  // Donut SVG Generator
  function renderDonutSVG(pct, size = 44, color = '#2D5A27') {
    const strokeWidth = 6;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const clampedPct = Math.min(Math.max(pct, 0), 100);
    const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

    return `
      <div style="position:relative; width:${size}px; height:${size}px; flex-shrink:0;">
        <svg width="${size}" height="${size}" style="transform: rotate(-90deg);">
          <circle cx="${size/2}" cy="${size/2}" r="${radius}" stroke="rgba(0,0,0,0.08)" stroke-width="${strokeWidth}" fill="transparent" />
          <circle cx="${size/2}" cy="${size/2}" r="${radius}" stroke="${color}" stroke-width="${strokeWidth}" 
                  stroke-dasharray="${circumference}" stroke-dashoffset="${strokeDashoffset}" 
                  stroke-linecap="round" fill="transparent" />
        </svg>
        <div style="position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:800; color:#1F2922;">
          ${Math.round(clampedPct)}%
        </div>
      </div>
    `;
  }

  // Contenedor Zonificación
  const contZonif = document.getElementById('chart-zonificacion-list');
  if (contZonif && DATA_KPIS.zonificacion_agroambiental) {
    let html = '';
    DATA_KPIS.zonificacion_agroambiental.forEach(z => {
      html += `
        <div class="donut-item">
          ${renderDonutSVG(z.porcentaje, 44, z.color)}
          <div class="donut-info">
            <div class="donut-info-title">${z.zona}</div>
            <div class="donut-info-sub">${z.area_ha} ha &bull; ${z.descripcion}</div>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${z.porcentaje}%; background-color: ${z.color};"></div>
            </div>
          </div>
        </div>
      `;
    });
    contZonif.innerHTML = html;
  }

  // Contenedor Coberturas
  const contCob = document.getElementById('chart-coberturas-list');
  if (contCob && DATA_KPIS.coberturas_vegetales_clc) {
    let html = '';
    DATA_KPIS.coberturas_vegetales_clc.forEach(c => {
      html += `
        <div class="donut-item">
          ${renderDonutSVG(c.porcentaje, 44, c.color)}
          <div class="donut-info">
            <div class="donut-info-title">${c.cobertura} (${c.sigla})</div>
            <div class="donut-info-sub">${c.area_ha} ha &bull; Cobertura representativa Bosque Seco</div>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${c.porcentaje}%; background-color: ${c.color};"></div>
            </div>
          </div>
        </div>
      `;
    });
    contCob.innerHTML = html;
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

  cards.forEach(card => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      const cap = card.querySelector('.gallery-caption');
      const sub = card.querySelector('.gallery-sub');

      if (img) {
        modalImg.src = img.src;
        if (modalCaption) {
          modalCaption.innerHTML = `<strong>${cap ? cap.textContent : ''}</strong><br><span style="font-size:0.85rem; color:#dfac5e;">${sub ? sub.textContent : ''}</span>`;
        }
        modal.classList.add('active');
      }
    });
  });

  if (btnClose) {
    btnClose.addEventListener('click', () => modal.classList.remove('active'));
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
  });
}

/**
 * 4. Conmutador de Modo Oscuro
 */
function initThemeToggle() {
  const btnToggle = document.getElementById('theme-toggle');
  if (!btnToggle) return;

  btnToggle.addEventListener('click', () => {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.body.removeAttribute('data-theme');
      btnToggle.innerHTML = '🌙';
    } else {
      document.body.setAttribute('data-theme', 'dark');
      btnToggle.innerHTML = '☀️';
    }
  });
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
