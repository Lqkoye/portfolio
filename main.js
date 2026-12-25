/* Nans Jullien, portfolio */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(pointer: fine)').matches;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Statistiques de visite (GoatCounter, sans cookies)
     Pour activer : crée un compte gratuit sur goatcounter.com, puis mets ton code ci-dessous.
     Exemple : const GOATCOUNTER = 'nansjullien'; */
  const GOATCOUNTER = '';
  if (GOATCOUNTER && location.hostname !== 'localhost') {
    const gc = document.createElement('script');
    gc.async = true;
    gc.src = 'https://gc.zgo.at/count.js';
    gc.dataset.goatcounter = `https://${GOATCOUNTER}.goatcounter.com/count`;
    document.head.append(gc);
  }

  /* Apparitions : images, étapes, feuille de route, nom du pied de page */
  $$('.row-imgs').forEach(g => [...g.children].forEach((f, i) => f.style.setProperty('--rd', `${i * 0.12}s`)));
  $$('.steps li, .phases li').forEach(li => li.style.setProperty('--i', [...li.parentElement.children].indexOf(li)));
  const targets = $$('.reveal, .steps, .phases, .foot-word');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    targets.forEach(el => io.observe(el));
  } else targets.forEach(el => el.classList.add('in'));

  /* Navigation : fond au défilement, menu mobile, section active */
  const nav = document.querySelector('.nav');
  if (nav) {
    const links = $$('.nav-links a', nav);
    const SECTION = { projets: 'projets', apropos: 'a-propos', contact: 'contact' };
    const spy = links.map(a => [a, document.getElementById(SECTION[a.dataset.nav])]).filter(x => x[1]);
    const onScroll = () => {
      nav.classList.toggle('is-scrolled', scrollY > 8);
      const mid = innerHeight * 0.4;
      spy.forEach(([a, sec]) => { const r = sec.getBoundingClientRect(); a.classList.toggle('is-active', r.top <= mid && r.bottom > mid); });
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const btn = nav.querySelector('.nav-toggle');
    const setOpen = open => { nav.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); btn.textContent = open ? 'Fermer' : 'Menu'; };
    btn.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    links.forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); btn.focus(); } });
    document.addEventListener('click', e => { if (!nav.contains(e.target)) setOpen(false); });
  }

  $$('[data-top]').forEach(b => b.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })));

  /* Bandeau : avance tout seul, accélère et change de sens avec le défilement */
  const tapes = document.querySelector('.tapes');
  if (tapes && !reduce) {
    tapes.classList.add('is-live');
    const track = tapes.querySelector('.tape-track');
    let x = 0, half = track.scrollWidth / 2, lastY = scrollY, vel = 0, dir = 1, visible = true, raf = 0;
    const measure = () => { half = track.scrollWidth / 2; };
    addEventListener('resize', measure);
    document.fonts && document.fonts.ready.then(measure);
    const run = () => {
      if (!visible) { raf = 0; return; }
      const dy = scrollY - lastY; lastY = scrollY;
      if (dy) dir = dy > 0 ? 1 : -1;
      vel += (Math.abs(dy) - vel) * 0.1;
      x -= (0.6 + Math.min(vel, 60) * 0.18) * dir;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      raf = requestAnimationFrame(run);
    };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { lastY = scrollY; raf = requestAnimationFrame(run); }
    }).observe(tapes);
  }

  /* Curseur */
  if (!reduce && mouse) {
    const c = document.createElement('div');
    c.className = 'cursor';
    c.setAttribute('aria-hidden', 'true');
    document.body.append(c);
    let tx = 0, ty = 0, kx = 0, ky = 0, raf = 0;
    const glide = () => {
      kx += (tx - kx) * 0.22; ky += (ty - ky) * 0.22;
      c.style.transform = `translate3d(${kx}px, ${ky}px, 0)`;
      raf = Math.abs(tx - kx) + Math.abs(ty - ky) > 0.3 ? requestAnimationFrame(glide) : 0;
    };
    addEventListener('mousemove', e => {
      tx = e.clientX; ty = e.clientY;
      if (!c.classList.contains('on')) { kx = tx; ky = ty; c.classList.add('on'); }
      if (!raf) raf = requestAnimationFrame(glide);
    }, { passive: true });
    document.addEventListener('mouseleave', () => c.classList.remove('on'));
    document.addEventListener('mouseover', e => c.classList.toggle('is-hover', !!e.target.closest('a, button')));
  }

  /* La voie : une prise monte le long de la page */
  const P = 'M104 14c34 4 70 28 78 64 8 36-14 70-40 90-26 20-62 26-90 12S8 132 10 100 22 40 48 24c18-11 36-12 56-10z';
  const marks = [0.2, 0.4, 0.6, 0.8, 1];
  const route = document.createElement('div');
  route.className = 'route';
  route.setAttribute('aria-hidden', 'true');
  route.innerHTML = '<span class="route-done"></span>' +
    marks.map(m => `<span class="route-mark" style="bottom:${m * 100}%"></span>`).join('') +
    `<span class="route-climber"><svg viewBox="0 0 200 200"><path d="${P}"/><circle class="rc-in" cx="100" cy="98" r="22"/></svg></span>`;
  document.body.append(route);
  const dots = $$('.route-mark', route);
  let ticking = false, wasTop = false;
  const climb = () => {
    ticking = false;
    const max = root.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    route.style.setProperty('--p', p.toFixed(4));
    dots.forEach((d, i) => d.classList.toggle('hit', p >= marks[i] - 0.001));
    const top = p > 0.995;
    if (top !== wasTop) route.classList.toggle('top', top);
    wasTop = top;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(climb); } }, { passive: true });
  addEventListener('resize', climb);
  climb();

  /* Nom du pied de page : occupe toute la largeur sans être coupé */
  const fw = document.querySelector('.foot-word');
  if (fw) {
    const inner = fw.querySelector('.fw-in');
    const fit = () => {
      fw.style.fontSize = '100px';
      const w = inner.getBoundingClientRect().width;
      if (w) fw.style.fontSize = Math.floor(99 * fw.clientWidth / w) + 'px';
    };
    fit();
    document.fonts && document.fonts.ready.then(fit);
    document.fonts && document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', fit);
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 120); });
  }
})();
