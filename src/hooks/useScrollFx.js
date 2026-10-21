import { useEffect } from 'react';

// Content stays visible if observers are unavailable. Motion is event-driven.
export default function useScrollFx() {
  useEffect(() => {
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const revealTargets = Array.from(document.querySelectorAll('.reveal, .steps-section, .corvinum-path'));
    const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
    const tiltEls = Array.from(document.querySelectorAll('[data-parallax-tilt]'));
    const originalStyles = [
      ...parallaxEls.map((element) => [element, 'transform']),
      ...tiltEls.flatMap((element) => [[element, '--tilt-deg'], [element, '--tilt-y']]),
    ].map(([element, property]) => ({ element, property, value: element.style.getPropertyValue(property), priority: element.style.getPropertyPriority(property) }));
    let observer = null;
    let frame = 0;
    let disposed = false;
    const reducedMotion = () => motionQuery?.matches ?? false;
    const isNarrow = () => window.innerWidth < 700;
    const hasMotion = parallaxEls.length > 0 || tiltEls.length > 0;

    function stopFrame() {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }

    function restoreStyles() {
      originalStyles.forEach(({ element, property, value, priority }) => {
        if (value) element.style.setProperty(property, value, priority);
        else element.style.removeProperty(property);
      });
    }

    function update() {
      frame = 0;
      if (disposed || document.hidden || reducedMotion() || isNarrow()) return;
      const vh = window.innerHeight;
      parallaxEls.forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        const parsedSpeed = Number.parseFloat(element.dataset.parallax);
        const speed = Number.isFinite(parsedSpeed) ? parsedSpeed : 0.1;
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        element.style.transform = `translate3d(0, ${(centerOffset * speed * -1).toFixed(1)}px, 0)`;
      });
      tiltEls.forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        const progress = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
        element.style.setProperty('--tilt-deg', `${((0.5 - progress) * 6).toFixed(2)}deg`);
        element.style.setProperty('--tilt-y', `${((0.5 - progress) * 16).toFixed(1)}px`);
      });
    }

    function schedule() {
      if (!frame && !disposed && hasMotion && !document.hidden && !reducedMotion() && !isNarrow()) frame = window.requestAnimationFrame(update);
    }

    function configureMotion() {
      stopFrame();
      observer?.disconnect();
      observer = null;
      restoreStyles();
      document.body.classList.remove('fx-ready');
      if (reducedMotion()) {
        revealTargets.forEach((element) => element.classList.add('is-visible'));
        return;
      }
      if (typeof IntersectionObserver !== 'undefined') {
        try {
          observer = new IntersectionObserver((entries) => {
            if (disposed) return;
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer?.unobserve(entry.target);
              }
            });
          }, { threshold: 0.05, rootMargin: '0px 0px -4% 0px' });
          revealTargets.forEach((element) => {
            if (!element.classList.contains('is-visible')) observer.observe(element);
          });
          document.body.classList.add('fx-ready');
        } catch {
          observer?.disconnect();
          observer = null;
          document.body.classList.remove('fx-ready');
        }
      }
      schedule();
    }

    function onResize() {
      if (isNarrow()) { stopFrame(); restoreStyles(); }
      else schedule();
    }

    function onVisibilityChange() {
      if (document.hidden) stopFrame();
      else schedule();
    }

    function onFocus(event) {
      // Keyboard focus must never land in a visually hidden reveal section.
      revealTargets.forEach((element) => {
        if (element.contains(event.target)) {
          element.classList.add('is-visible');
          observer?.unobserve(element);
        }
      });
    }

    configureMotion();
    if (hasMotion) {
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      document.addEventListener('visibilitychange', onVisibilityChange);
    }
    document.addEventListener('focusin', onFocus);
    motionQuery?.addEventListener?.('change', configureMotion);
    return () => {
      disposed = true;
      stopFrame();
      observer?.disconnect();
      restoreStyles();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('focusin', onFocus);
      motionQuery?.removeEventListener?.('change', configureMotion);
      document.body.classList.remove('fx-ready');
    };
  }, []);
}
