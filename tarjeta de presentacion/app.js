document.addEventListener('DOMContentLoaded', () => {
  const carousel = document.getElementById('carousel');
  if (!carousel) return;

  const track = carousel.querySelector('.carousel-track');
  if (!track) return;

  let slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
  const btnPrev = carousel.querySelector('[data-carousel-control="prev"]');
  const btnNext = carousel.querySelector('[data-carousel-control="next"]');
  const indicatorsContainer = carousel.querySelector('.carousel-indicators');

  // Crear indicadores si no existen o están incompletos
  if (indicatorsContainer) {
    const existing = Array.from(indicatorsContainer.querySelectorAll('[data-slide-to]'));
    if (existing.length !== slides.length) {
      indicatorsContainer.innerHTML = '';
      slides.forEach((_, i) => {
        const btn = document.createElement('button');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('data-slide-to', String(i));
        btn.setAttribute('aria-controls', `slide-${i}`);
        btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        btn.tabIndex = i === 0 ? 0 : -1;
        indicatorsContainer.appendChild(btn);
      });
    }
  }

  let indicators = indicatorsContainer
    ? Array.from(indicatorsContainer.querySelectorAll('[data-slide-to]'))
    : [];

  // inicializar ids y aria-hidden de slides
  const total = slides.length;
  slides.forEach((s, i) => {
    s.id = `slide-${i}`;
    s.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');
  });

  let current = 0;
  const intervalMs = parseInt(carousel.dataset.interval, 10) || 4000;
  const autoplay = carousel.dataset.autoplay === 'true';
  let timer = null;
  let isPaused = false;
  let startX = null;

  function updateIndicators(index) {
    if (!indicators.length) return;
    indicators.forEach((btn, i) => {
      const selected = i === index;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
    });
  }

  function goTo(index) {
    if (!track) return;
    index = (index + total) % total;
    const offset = -index * 100;
    track.style.transform = `translateX(${offset}%)`;
    slides.forEach((s, i) => s.setAttribute('aria-hidden', i === index ? 'false' : 'true'));
    updateIndicators(index);
    current = index;
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  // Eventos controles (si existen)
  if (btnNext) btnNext.addEventListener('click', () => { next(); restartAutoplay(); });
  if (btnPrev) btnPrev.addEventListener('click', () => { prev(); restartAutoplay(); });

  // Eventos indicadores
  indicators.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-slide-to'));
      if (!Number.isNaN(idx)) {
        goTo(idx);
        restartAutoplay();
      }
    });
  });

  // Keyboard navigation
  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { next(); restartAutoplay(); }
    if (e.key === 'ArrowLeft') { prev(); restartAutoplay(); }
  });

  // Pause on hover / focus
  carousel.addEventListener('mouseenter', () => { isPaused = true; stopAutoplay(); });
  carousel.addEventListener('mouseleave', () => { isPaused = false; if (autoplay) startAutoplay(); });
  carousel.addEventListener('focusin', () => { isPaused = true; stopAutoplay(); });
  carousel.addEventListener('focusout', () => { isPaused = false; if (autoplay) startAutoplay(); });

  // Touch support (swipe)
  carousel.addEventListener('touchstart', (e) => {
    startX = e.touches && e.touches[0] ? e.touches[0].clientX : null;
    stopAutoplay();
  }, { passive: true });

  carousel.addEventListener('touchend', (e) => {
    if (startX == null) { if (autoplay) startAutoplay(); return; }
    const endX = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0].clientX : null;
    if (endX != null) {
      const diff = endX - startX;
      if (Math.abs(diff) > 40) {
        if (diff < 0) next(); else prev();
      }
    }
    startX = null;
    restartAutoplay();
  });

  function startAutoplay() {
    if (!autoplay || timer) return;
    timer = setInterval(() => { next(); }, intervalMs);
  }
  function stopAutoplay() {
    if (timer) { clearInterval(timer); timer = null; }
  }
  function restartAutoplay() {
    stopAutoplay();
    if (!isPaused && autoplay) startAutoplay();
  }

  // Si sólo hay una diapositiva, ocultar controles/indicadores
  if (total <= 1) {
    if (btnNext) btnNext.style.display = 'none';
    if (btnPrev) btnPrev.style.display = 'none';
    if (indicatorsContainer) indicatorsContainer.style.display = 'none';
  }

  // Initialize
  goTo(0);
  if (autoplay) startAutoplay();

  // Make carousel focusable for keyboard users
  carousel.tabIndex = 0;

});