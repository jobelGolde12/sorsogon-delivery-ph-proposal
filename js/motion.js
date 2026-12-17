// Motion (formerly Framer Motion), vanilla JS build. Content stays visible if this fails.
(() => {
  if (!window.Motion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { animate, inView, stagger } = window.Motion;
  const ease = [0.22, 1, 0.36, 1];

  // One entrance on load
  animate('[data-enter]', { opacity: [0, 1], y: [12, 0] }, { duration: 0.5, delay: stagger(0.06), ease });

  // The route draws itself once, from pickup to drop-off
  animate('#routeReveal', { pathLength: [0, 1] }, { duration: 1.4, delay: 0.3, ease });

  // Sections below the fold fade in as they arrive
  const below = [...document.querySelectorAll('[data-reveal]')]
    .filter((node) => node.getBoundingClientRect().top > window.innerHeight);
  below.forEach((node) => { node.style.opacity = '0'; });
  below.forEach((node) => {
    const stop = inView(node, () => {
      animate(node, { opacity: [0, 1], y: [12, 0] }, { duration: 0.45, ease });
      stop();
    }, { amount: 0.08 });
  });

  window.addEventListener('beforeprint', () => {
    below.forEach((node) => { node.style.opacity = '1'; node.style.transform = 'none'; });
  });
})();
