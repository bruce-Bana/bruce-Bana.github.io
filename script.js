/* Bruce Bana portfolio interactions — vanilla JS, no dependencies */
(() => {
  const nav = document.querySelector('.nav-wrap');
  const links = document.querySelector('.navlinks');
  if (nav && links) {
    let toggle = nav.querySelector('.nav-toggle');
    if (!toggle) {
      toggle = document.createElement('button');
      toggle.className = 'nav-toggle'; toggle.type = 'button';
      toggle.setAttribute('aria-label', 'Open navigation');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', links.id || 'primary-links');
      toggle.innerHTML = '<span></span><span></span>';
      if (!links.id) links.id = 'primary-links';
      nav.appendChild(toggle);
    }
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      links.classList.toggle('is-open', open);
    });
    links.addEventListener('click', event => {
      if (event.target.closest('a')) {
        links.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation');
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        links.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
  const canvas = document.getElementById('stars');
  if (canvas) {
    const context = canvas.getContext('2d', { alpha: true });
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowPower = matchMedia('(max-width: 680px)').matches || navigator.connection?.saveData ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    let width = 0, height = 0, particles = [], frame = 0, animation = 0;
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(lowPower ? 24 : 76, Math.floor(width * height / (lowPower ? 30000 : 17000)));
      particles = Array.from({ length: count }, () => ({ x: Math.random() * width, y: Math.random() * height,
        radius: .35 + Math.random() * 1.15, phase: Math.random() * 6.28, speed: .15 + Math.random() * .45,
        alpha: .2 + Math.random() * .55 }));
      draw();
    };
    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (const p of particles) {
        const shimmer = reduceMotion || lowPower ? 1 : .62 + .38 * Math.sin(frame * .014 + p.phase);
        context.fillStyle = 'rgba(132,205,255,' + p.alpha * shimmer + ')';
        context.beginPath(); context.arc(p.x, p.y, p.radius, 0, Math.PI * 2); context.fill();
        if (!reduceMotion && !lowPower) { p.y -= p.speed * .12; if (p.y < -3) { p.y = height + 3; p.x = Math.random() * width; } }
      }
      frame++;
      if (!reduceMotion && !lowPower && !document.hidden) animation = requestAnimationFrame(draw);
    };
    let resizeTimer;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 140); }, { passive: true });
    document.addEventListener('visibilitychange', () => { cancelAnimationFrame(animation); if (!document.hidden && !reduceMotion && !lowPower) draw(); });
    resize();
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: .08 });
    document.querySelectorAll('.work-card,.section-heading,.about-band-inner,.connect-section,.project-row,.about-layout,.contact-layout')
      .forEach(element => { element.classList.add('reveal-on-scroll'); observer.observe(element); });
  }
  const progress = document.createElement('div'); progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true'); document.body.appendChild(progress);
  let scheduled = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + '%'; scheduled = false;
  };
  window.addEventListener('scroll', () => { if (!scheduled) { requestAnimationFrame(updateProgress); scheduled = true; } }, { passive: true });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
  const year = document.querySelector('.footer-inner > span');
  if (year) year.textContent = year.textContent.replace(/©\s*\d{4}/, '© ' + new Date().getFullYear());
})();