/**
 * SCROLLYTELLING.JS - Sincronización Narrativa Territorial (IntersectionObserver)
 * Portal Interactivo Oficial OMEC Las Guacharacas (Piojó, Atlántico)
 * Fundación Ecosistemas Secos de Colombia (FESC)
 */

document.addEventListener('DOMContentLoaded', () => {
  const steps = document.querySelectorAll('.scrolly-step');
  if (!steps.length) return;

  // Paradas georreferenciadas de la narrativa
  const SCROLLY_WAYPOINTS = {
    'step-1': { center: [10.7410, -75.1420], zoom: 13, pitch: 0 }, // Panorámica General
    'step-2': { center: [10.7475, -75.1490], zoom: 15, pitch: 15 }, // Vivero y Comunidad Hibácharo
    'step-3': { center: [10.7380, -75.1375], zoom: 15, pitch: 20 }, // Sendero Los Macondos
    'step-4': { center: [10.7415, -75.1335], zoom: 15, pitch: 20 }, // Cañada La Guacharaca y Fauna
    'step-5': { center: [10.7405, -75.1440], zoom: 14, pitch: 10 }  // Mosaico Predial y Gobernanza
  };

  let activeStepId = null;

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -40% 0px',
    threshold: 0.3
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const stepId = entry.target.id;
        if (stepId !== activeStepId) {
          activeStepId = stepId;

          // Actualizar estilos activos de los pasos
          steps.forEach(s => s.classList.remove('active'));
          entry.target.classList.add('active');

          // Mover la cámara del mapa suavemente (PQ-A1: sin vuelo animado si hay movimiento reducido)
          const waypoint = SCROLLY_WAYPOINTS[stepId];
          if (waypoint && typeof mapScrolly !== 'undefined' && mapScrolly) {
            const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (reduceMotion) {
              mapScrolly.setView(waypoint.center, waypoint.zoom, { animate: false });
            } else {
              mapScrolly.flyTo(waypoint.center, waypoint.zoom, {
                animate: true,
                duration: 1.8,
                easeLinearity: 0.25
              });
            }
          }
        }
      }
    });
  }, observerOptions);

  steps.forEach(step => observer.observe(step));
});
