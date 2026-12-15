/**
 * TABLES_FILTER.JS - Tablas Dinámicas de Biodiversidad con Filtros Reactivos
 * Portal Interactivo Oficial OMEC Las Guacharacas (Piojó, Atlántico)
 * Fundación Ecosistemas Secos de Colombia (FESC)
 */

let activeBioTab = 'aves'; // 'aves' | 'flora'

document.addEventListener('DOMContentLoaded', () => {
  setupBioTabs();
  initAvesTable();
  initFloraTable();
  setupFilterListeners();
});

function setupBioTabs() {
  const btnAves = document.getElementById('tab-bio-aves');
  const btnFlora = document.getElementById('tab-bio-flora');
  const contAves = document.getElementById('container-bio-aves');
  const contFlora = document.getElementById('container-bio-flora');

  if (btnAves && btnFlora) {
    btnAves.addEventListener('click', () => {
      btnAves.classList.add('active');
      btnFlora.classList.remove('active');
      contAves.style.display = 'block';
      contFlora.style.display = 'none';
      activeBioTab = 'aves';
    });

    btnFlora.addEventListener('click', () => {
      btnFlora.classList.add('active');
      btnAves.classList.remove('active');
      contFlora.style.display = 'block';
      contAves.style.display = 'none';
      activeBioTab = 'flora';
    });
  }
}

/**
 * 1. Inicialización y Renderizado de Aves (130 especies)
 */
function initAvesTable() {
  if (typeof DATA_AVES === 'undefined') return;

  // Llenar select de gremios y estatus
  const selectEstatus = document.getElementById('select-ave-estatus');
  const selectGremio = document.getElementById('select-ave-gremio');

  const gremios = [...new Set(DATA_AVES.map(a => a.gremio_trofico))].sort();
  if (selectGremio) {
    gremios.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g;
      opt.textContent = g;
      selectGremio.appendChild(opt);
    });
  }

  renderAvesRows(DATA_AVES, false);
}

function renderAvesRows(avesList, announce = true) {
  const tbody = document.getElementById('tbody-aves');
  const countBadge = document.getElementById('count-aves-result');
  if (!tbody) return;

  tbody.innerHTML = '';
  if (countBadge) countBadge.textContent = `${avesList.length} especies`;

  // PQ-A3: anuncia el resultado del filtro a tecnologías asistivas (solo tras filtrar)
  const live = document.getElementById('bio-live');
  if (live && announce) live.textContent = `Aves: ${avesList.length} especies visibles tras aplicar los filtros.`;

  if (!avesList.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:2rem; color:#718096;">No se encontraron especies con los filtros seleccionados.</td></tr>`;
    return;
  }

  avesList.forEach(a => {
    let badgeClass = 'badge-resident';
    if (a.endemismo === 'Endémica') badgeClass = 'badge-endemic';
    else if (a.endemismo === 'Casi Endémica') badgeClass = 'badge-casi-endemic';
    else if (a.estatus_residencia.includes('Migratoria')) badgeClass = 'badge-migratory';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${a.id}</strong></td>
      <td>
        <strong>${a.nombre_comun}</strong>
        ${a.priorizada_conserva_aves ? '<span aria-hidden="true" title="Especie Priorizada Conserva Aves" style="color:#B34A0E; font-weight:800; margin-left:4px;">★</span><span class="visually-hidden">(prioritaria Conserva Aves)</span>' : ''}
      </td>
      <td style="font-style:italic; color:#4a5568;">${a.nombre_cientifico}</td>
      <td>${a.familia}</td>
      <td><span class="badge-tag ${badgeClass}">${a.estatus_residencia}</span></td>
      <td>${a.gremio_trofico}</td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * 2. Inicialización y Renderizado de Flora (96 especies)
 */
function initFloraTable() {
  if (typeof DATA_ARBOLES === 'undefined') return;

  // Llenar select de familias y senderos
  const selectFamilia = document.getElementById('select-flora-familia');
  const familias = [...new Set(DATA_ARBOLES.map(f => f.familia))].filter(f => f && f !== 'Indeterminada').sort();
  
  if (selectFamilia) {
    familias.forEach(fam => {
      const opt = document.createElement('option');
      opt.value = fam;
      opt.textContent = fam;
      selectFamilia.appendChild(opt);
    });
  }

  renderFloraRows(DATA_ARBOLES, false);
}

function renderFloraRows(floraList, announce = true) {
  const tbody = document.getElementById('tbody-flora');
  const countBadge = document.getElementById('count-flora-result');
  if (!tbody) return;

  tbody.innerHTML = '';
  if (countBadge) countBadge.textContent = `${floraList.length} especies`;

  // PQ-A3: anuncia el resultado del filtro a tecnologías asistivas (solo tras filtrar)
  const live = document.getElementById('bio-live');
  if (live && announce) live.textContent = `Flora: ${floraList.length} especies visibles tras aplicar los filtros.`;

  if (!floraList.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:2rem; color:#718096;">No se encontraron árboles con los filtros seleccionados.</td></tr>`;
    return;
  }

  floraList.forEach(f => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${f.id}</strong></td>
      <td><strong>${f.nombre_comun}</strong></td>
      <td style="font-style:italic; color:#4a5568;">${f.nombre_cientifico}</td>
      <td>${f.familia}</td>
      <td><span style="font-size:0.8rem; background:rgba(194, 139, 56, 0.15); color:#8a5e18; padding:0.2rem 0.6rem; border-radius:999px; font-weight:700;">${f.sendero}</span></td>
      <td style="font-size:0.82rem;">${f.usos_tradicionales}</td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Filtros reactivos en tiempo real
 */
function setupFilterListeners() {
  // Búsqueda y filtros para Aves
  const inputAves = document.getElementById('search-aves');
  const selectEstatus = document.getElementById('select-ave-estatus');
  const selectGremio = document.getElementById('select-ave-gremio');

  const filterAves = () => {
    if (typeof DATA_AVES === 'undefined') return;
    const q = (inputAves ? inputAves.value.toLowerCase().trim() : '');
    const est = (selectEstatus ? selectEstatus.value : '');
    const grem = (selectGremio ? selectGremio.value : '');

    const filtered = DATA_AVES.filter(a => {
      const matchQ = !q || a.nombre_comun.toLowerCase().includes(q) || a.nombre_cientifico.toLowerCase().includes(q) || a.familia.toLowerCase().includes(q);
      const matchEst = !est || (est === 'Endémica' ? a.endemismo === 'Endémica' : (est === 'Casi Endémica' ? a.endemismo === 'Casi Endémica' : (est === 'Migratoria' ? a.estatus_residencia.includes('Migratoria') : a.estatus_residencia === est)));
      const matchGrem = !grem || a.gremio_trofico === grem;
      return matchQ && matchEst && matchGrem;
    });

    renderAvesRows(filtered);
  };

  if (inputAves) inputAves.addEventListener('input', filterAves);
  if (selectEstatus) selectEstatus.addEventListener('change', filterAves);
  if (selectGremio) selectGremio.addEventListener('change', filterAves);

  // Búsqueda y filtros para Flora
  const inputFlora = document.getElementById('search-flora');
  const selectSendero = document.getElementById('select-flora-sendero');
  const selectFamilia = document.getElementById('select-flora-familia');

  const filterFlora = () => {
    if (typeof DATA_ARBOLES === 'undefined') return;
    const q = (inputFlora ? inputFlora.value.toLowerCase().trim() : '');
    const send = (selectSendero ? selectSendero.value : '');
    const fam = (selectFamilia ? selectFamilia.value : '');

    const filtered = DATA_ARBOLES.filter(f => {
      const matchQ = !q || f.nombre_comun.toLowerCase().includes(q) || f.nombre_cientifico.toLowerCase().includes(q) || f.familia.toLowerCase().includes(q) || f.usos_tradicionales.toLowerCase().includes(q);
      const matchSend = !send || f.sendero.includes(send);
      const matchFam = !fam || f.familia === fam;
      return matchQ && matchSend && matchFam;
    });

    renderFloraRows(filtered);
  };

  if (inputFlora) inputFlora.addEventListener('input', filterFlora);
  if (selectSendero) selectSendero.addEventListener('change', filterFlora);
  if (selectFamilia) selectFamilia.addEventListener('change', filterFlora);
}
