/**
 * UX_PQC.JS - Ayudas de experiencia (PQ-C): progreso de lectura, volver
 * arriba y sección activa en la navegación principal.
 * Portal Interactivo Oficial OMEC Las Guacharacas (FESC)
 */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // --- Barra de progreso de lectura ---
  var progress = document.getElementById('scroll-progress');
  var backTop = document.getElementById('btn-back-top');
  var ticking = false;

  function updateOnScroll() {
    ticking = false;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.scrollY / max : 0;
    if (progress) {
      progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
    if (backTop) {
      var show = window.scrollY > 600;
      if (show && backTop.hidden) backTop.hidden = false;
      if (!show && !backTop.hidden) backTop.hidden = true;
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateOnScroll);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateOnScroll();

  // --- Volver arriba ---
  if (backTop) {
    backTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    });
  }

  // --- Sección activa en la navegación principal ---
  var navLinks = document.querySelectorAll('.nav-links .nav-link');
  var sectionIds = [];
  navLinks.forEach(function (link) {
    var href = link.getAttribute('href') || '';
    if (href.charAt(0) === '#') sectionIds.push(href.slice(1));
  });

  function setActive(id) {
    navLinks.forEach(function (link) {
      var isCurrent = link.getAttribute('href') === '#' + id;
      link.classList.toggle('active', isCurrent);
      if (isCurrent) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window && sectionIds.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-35% 0px -60% 0px', threshold: 0 });
    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }
})();
