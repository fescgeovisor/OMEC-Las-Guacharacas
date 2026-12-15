/**
 * ELEVATION_PROFILE.JS - Gráfico Interactivo SVG de Perfil Topográfico
 * Sincronización Bidireccional con el Geovisor Táctico
 * Portal Interactivo Oficial OMEC Las Guacharacas (Piojó, Atlántico)
 */

let currentSendero = 'sendero_1';

document.addEventListener('DOMContentLoaded', () => {
  renderElevationProfile('sendero_1');
  setupSenderoTabs();
});

function setupSenderoTabs() {
  const btnS1 = document.getElementById('tab-sendero-1');
  const btnS2 = document.getElementById('tab-sendero-2');

  if (btnS1 && btnS2) {
    btnS1.addEventListener('click', () => {
      btnS1.classList.add('active');
      btnS2.classList.remove('active');
      currentSendero = 'sendero_1';
      renderElevationProfile('sendero_1');
    });

    btnS2.addEventListener('click', () => {
      btnS2.classList.add('active');
      btnS1.classList.remove('active');
      currentSendero = 'sendero_2';
      renderElevationProfile('sendero_2');
    });
  }
}

function renderElevationProfile(senderoKey) {
  const container = document.getElementById('svg-profile-container');
  if (!container || typeof DATA_PERFILES === 'undefined') return;

  const data = DATA_PERFILES[senderoKey];
  if (!data || !data.length) return;

  const width = container.clientWidth || 900;
  const height = 240;
  const padding = { top: 25, right: 35, bottom: 40, left: 55 };

  const plotW = width - padding.left - padding.right;
  const plotH = height - padding.top - padding.bottom;

  const maxDist = data[data.length - 1].distancia_m;
  const elevs = data.map(d => d.elevacion_msnm);
  const minElev = Math.floor(Math.min(...elevs) - 5);
  const maxElev = Math.ceil(Math.max(...elevs) + 8);

  const getX = (dist) => padding.left + (dist / maxDist) * plotW;
  const getY = (elev) => padding.top + plotH - ((elev - minElev) / (maxElev - minElev)) * plotH;

  // Generar ruta del perfil
  let pathD = `M ${getX(data[0].distancia_m)} ${getY(data[0].elevacion_msnm)}`;
  data.forEach(d => {
    pathD += ` L ${getX(d.distancia_m)} ${getY(d.elevacion_msnm)}`;
  });

  const areaD = `${pathD} L ${getX(maxDist)} ${padding.top + plotH} L ${padding.left} ${padding.top + plotH} Z`;

  // Marcas de eje Y
  const numTicksY = 4;
  let yTicksSvg = '';
  for (let i = 0; i <= numTicksY; i++) {
    const val = minElev + Math.round((i / numTicksY) * (maxElev - minElev));
    const yPos = getY(val);
    yTicksSvg += `
      <line x1="${padding.left}" y1="${yPos}" x2="${width - padding.right}" y2="${yPos}" stroke="rgba(0,0,0,0.06)" stroke-dasharray="3,3" />
      <text x="${padding.left - 10}" y="${yPos + 4}" font-size="11" fill="#718096" text-anchor="end">${val}m</text>
    `;
  }

  // Marcas de eje X (distancia en km)
  const numTicksX = 5;
  let xTicksSvg = '';
  for (let i = 0; i <= numTicksX; i++) {
    const distVal = Math.round((i / numTicksX) * maxDist);
    const xPos = getX(distVal);
    const kmStr = (distVal / 1000).toFixed(1) + ' km';
    xTicksSvg += `
      <text x="${xPos}" y="${height - 12}" font-size="11" fill="#718096" text-anchor="middle">${kmStr}</text>
    `;
  }

  const svgHtml = `
    <svg width="100%" height="100%" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" id="elevation-svg">
      <defs>
        <linearGradient id="profileGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#E06D28" stop-opacity="0.4" />
          <stop offset="100%" stop-color="#2D5A27" stop-opacity="0.05" />
        </linearGradient>
      </defs>

      <!-- Ejes y grilla -->
      ${yTicksSvg}
      ${xTicksSvg}

      <!-- Área y Curva -->
      <path d="${areaD}" fill="url(#profileGradient)" />
      <path d="${pathD}" fill="none" stroke="#E06D28" stroke-width="3" stroke-linecap="round" />

      <!-- Línea guía vertical para hover -->
      <line id="hover-line" x1="0" y1="${padding.top}" x2="0" y2="${padding.top + plotH}" stroke="#2D5A27" stroke-width="2" stroke-dasharray="4,4" style="display:none;" />
      <circle id="hover-dot" cx="0" cy="0" r="6" fill="#2D5A27" stroke="#FFFFFF" stroke-width="2" style="display:none;" />
    </svg>
  `;

  container.innerHTML = svgHtml;

  // Interacción de hover sincronizada con el mapa
  const svg = document.getElementById('elevation-svg');
  const hoverLine = document.getElementById('hover-line');
  const hoverDot = document.getElementById('hover-dot');
  const hoverInfo = document.getElementById('elevation-hover-badge');

  svg.addEventListener('mousemove', (e) => {
    const rect = svg.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * width;

    if (mouseX >= padding.left && mouseX <= (width - padding.right)) {
      const distRatio = (mouseX - padding.left) / plotW;
      const targetDist = distRatio * maxDist;

      // Buscar punto más cercano
      let closest = data[0];
      let minDiff = Infinity;
      data.forEach(d => {
        const diff = Math.abs(d.distancia_m - targetDist);
        if (diff < minDiff) {
          minDiff = diff;
          closest = d;
        }
      });

      const cx = getX(closest.distancia_m);
      const cy = getY(closest.elevacion_msnm);

      hoverLine.setAttribute('x1', cx);
      hoverLine.setAttribute('x2', cx);
      hoverLine.style.display = 'block';

      hoverDot.setAttribute('cx', cx);
      hoverDot.setAttribute('cy', cy);
      hoverDot.style.display = 'block';

      if (hoverInfo) {
        hoverInfo.innerHTML = `<strong>Dist:</strong> ${(closest.distancia_m / 1000).toFixed(2)} km | <strong>Cota:</strong> ${closest.elevacion_msnm} msnm`;
      }

      // Sincronizar puntero dinámico en el mapa táctico
      if (typeof updateMapPointer === 'function') {
        const senderoNombre = senderoKey === 'sendero_1' ? 'Sendero 1 - Los Macondos' : 'Sendero 2 - La Guacharaca';
        updateMapPointer(closest.lat, closest.lon, `${senderoNombre}: ${closest.elevacion_msnm} msnm`);
      }
    }
  });

  svg.addEventListener('mouseleave', () => {
    hoverLine.style.display = 'none';
    hoverDot.style.display = 'none';
  });

  // PQ-A3/A5: el mismo recorrido con teclado desde el panel enfocado (←/→, Inicio/Fin)
  const panel = document.getElementById('panel-sendero');
  let profileIdx = 0;
  function showProfilePoint(idx) {
    const clamped = Math.max(0, Math.min(data.length - 1, idx));
    profileIdx = clamped;
    const point = data[clamped];
    const cx = getX(point.distancia_m);
    const cy = getY(point.elevacion_msnm);
    hoverLine.setAttribute('x1', cx);
    hoverLine.setAttribute('x2', cx);
    hoverLine.style.display = 'block';
    hoverDot.setAttribute('cx', cx);
    hoverDot.setAttribute('cy', cy);
    hoverDot.style.display = 'block';
    if (hoverInfo) {
      hoverInfo.innerHTML = `<strong>Dist:</strong> ${(point.distancia_m / 1000).toFixed(2)} km | <strong>Cota:</strong> ${point.elevacion_msnm} msnm`;
    }
    if (typeof updateMapPointer === 'function') {
      const senderoNombre = senderoKey === 'sendero_1' ? 'Sendero 1 - Los Macondos' : 'Sendero 2 - La Guacharaca';
      updateMapPointer(point.lat, point.lon, `${senderoNombre}: ${point.elevacion_msnm} msnm`);
    }
  }
  if (panel) {
    // Asignación (no addEventListener): cada render reemplaza el handler vigente
    panel.onkeydown = (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); showProfilePoint(profileIdx + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); showProfilePoint(profileIdx - 1); }
      else if (e.key === 'Home') { e.preventDefault(); showProfilePoint(0); }
      else if (e.key === 'End') { e.preventDefault(); showProfilePoint(data.length - 1); }
    };
  }
}
