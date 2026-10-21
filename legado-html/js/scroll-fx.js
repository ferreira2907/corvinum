// Camadas de profundidade e revelação progressiva ao rolar a página.
// Falha de forma segura: se algo der errado aqui, o CSS mantém o conteúdo visível
// porque os estados "escondidos" só existem sob body.fx-ready (ver style.css).
(function () {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isNarrow = () => window.innerWidth < 700;

  if (reduceMotion || typeof IntersectionObserver === 'undefined') return;

  document.body.classList.add('fx-ready');

  const revealTargets = document.querySelectorAll('.reveal, .steps-section, .corvinum-path');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  revealTargets.forEach((el) => io.observe(el));

  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
  const tiltEls = Array.from(document.querySelectorAll('[data-parallax-tilt]'));
  let ticking = false;

  function update() {
    ticking = false;
    if (isNarrow()) return;
    const vh = window.innerHeight;
    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.1;
      const rect = el.getBoundingClientRect();
      const centerOffset = rect.top + rect.height / 2 - vh / 2;
      el.style.transform = `translate3d(0, ${(centerOffset * speed * -1).toFixed(1)}px, 0)`;
    });
    tiltEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const progress = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
      const rotate = (0.5 - progress) * 6;
      const translateY = (0.5 - progress) * 16;
      el.style.setProperty('--tilt-deg', `${rotate.toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${translateY.toFixed(1)}px`);
    });
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  if (parallaxEls.length || tiltEls.length) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }
})();
