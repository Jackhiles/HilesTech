// Mobile navigation
(function () {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (!hamburger || !navLinks) return;

  const setOpen = (open) => {
    navLinks.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  };
  hamburger.addEventListener('click', () => setOpen(!navLinks.classList.contains('open')));
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
})();

// Footer year
(function () {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();

// Mobile download fallback for autounattend.xml
(function () {
  const dl = document.getElementById('download-autounattend');
  if (!dl) return;
  dl.addEventListener('click', async (e) => {
    const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isMobile && 'download' in HTMLAnchorElement.prototype) return;
    e.preventDefault();
    try {
      const resp = await fetch(dl.getAttribute('href'), { cache: 'no-cache' });
      if (!resp.ok) throw new Error();
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement('a'), { href: blobUrl, download: dl.getAttribute('download') || 'autounattend.xml' });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    } catch { window.open(dl.getAttribute('href'), '_blank', 'noopener'); }
  });
})();

// Project gallery
(function () {
  const wrap = document.getElementById('projects-gallery');
  if (!wrap) return;
  const stage = wrap.querySelector('.gallery-stage');
  const thumbsEl = document.getElementById('gallery-thumbs');
  const counterEl = document.getElementById('gallery-counter');
  const count = parseInt(wrap.dataset.count || '18', 10);
  const path = wrap.dataset.path || 'assets/img/Gallery/';
  const pattern = wrap.dataset.pattern || '{n}.jpg';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slides = [];
  const thumbs = [];
  let idx = 0, timer = null, userPaused = false, inView = false;

  for (let i = 0; i < count; i++) {
    const src = path + pattern.replace('{n}', i + 1);

    const img = document.createElement('img');
    img.alt = `3D printed project ${i + 1} of ${count}`;
    img.decoding = 'async';
    if (i === 0) { img.src = src; img.classList.add('visible'); } else { img.dataset.src = src; }
    stage.insertBefore(img, stage.firstChild);
    slides.push(img);

    const btn = document.createElement('button');
    btn.className = 'gallery-thumb' + (i === 0 ? ' active' : '');
    btn.setAttribute('aria-label', `Show project ${i + 1}`);
    btn.innerHTML = `<img src="${src}" alt="" loading="lazy" decoding="async">`;
    btn.addEventListener('click', () => { show(i); pause(); });
    thumbsEl.appendChild(btn);
    thumbs.push(btn);
  }

  function load(i) {
    const img = slides[i];
    if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
  }

  function show(i) {
    i = (i + count) % count;
    if (i === idx) return;
    load(i);
    load((i + 1) % count);
    slides[idx].classList.remove('visible');
    thumbs[idx].classList.remove('active');
    slides[i].classList.add('visible');
    thumbs[i].classList.add('active');
    thumbs[i].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
    idx = i;
    counterEl.textContent = `${idx + 1} / ${count}`;
  }

  function sync() {
    const shouldRun = inView && !userPaused && !reducedMotion && !document.hidden;
    if (shouldRun && !timer) timer = setInterval(() => show(idx + 1), 5000);
    if (!shouldRun && timer) { clearInterval(timer); timer = null; }
  }
  function pause() { userPaused = true; sync(); }

  document.getElementById('gallery-prev').addEventListener('click', () => { show(idx - 1); pause(); });
  document.getElementById('gallery-next').addEventListener('click', () => { show(idx + 1); pause(); });

  wrap.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { show(idx - 1); pause(); }
    if (e.key === 'ArrowRight') { show(idx + 1); pause(); }
  });

  let tx = null;
  stage.addEventListener('touchstart', e => { tx = e.changedTouches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 30) { show(dx > 0 ? idx - 1 : idx + 1); pause(); }
    tx = null;
  }, { passive: true });

  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }, { threshold: 0.4 }).observe(stage);
  document.addEventListener('visibilitychange', sync);
})();
