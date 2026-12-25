/* Nans Jullien — animations du portfolio */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 0. Statistiques de visite (GoatCounter, sans cookies)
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

  /* 1. Découpe des titres en mots (révélation masquée) */
  const makeWord = (content, i) => {
    const w = document.createElement('span');
    w.className = 'word';
    const inner = document.createElement('span');
    inner.style.setProperty('--i', i);
    inner.append(content);
    w.append(inner);
    return w;
  };
  document.querySelectorAll('[data-split]').forEach(el => {
    let i = 0;
    const nodes = [...el.childNodes];
    el.textContent = '';
    nodes.forEach(n => {
      if (n.nodeType === Node.TEXT_NODE) {
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { el.append(' '); return; }
          el.append(makeWord(document.createTextNode(part), i++));
        });
      } else {
        el.append(makeWord(n, i++));
      }
    });
  });

  /* 2. Apparition au scroll */
  const auto = [
    '.hero-kicker', '.hero-sub', '.topo-kicker', '.topo-text', '.reach-sub', '.reach-row', '.hero-facts', '.hero-actions', '.section-head', '.pindex li',
    '.link-arrow', '.skills-intro', '.skill', '.stats > div', '.pfeat', '.offduty',
    '.project-back', '.project-tags', '.project-hero-visual', '.project-block',
    '.project-images > *', '.project-nav', '.project-lead', '.pv', '.pb-wide', '.pipe', '.roadmap-w', '.foot-word', '.about-grid > *', '.about-section', '.about-cta', '.reach-portrait'
  ].join(',');
  document.querySelectorAll(auto).forEach(el => el.classList.add('reveal'));
  document.querySelectorAll('.reach-row').forEach(row => row.style.setProperty('--rd', `${[...row.parentElement.children].indexOf(row) * 0.08}s`));

  document.querySelectorAll('.pgal').forEach(g => [...g.children].forEach((f, i) => f.style.setProperty('--rd', `${i * 0.12}s`)));
  document.querySelectorAll('.pipe li, .roadmap-w li').forEach(li => li.style.setProperty('--i', [...li.parentElement.children].indexOf(li)));
  const targets = document.querySelectorAll('.reveal, [data-split], .hold, .topo');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    targets.forEach(el => io.observe(el));
  } else {
    targets.forEach(el => el.classList.add('in'));
  }

  /* 3. Barre de progression */
  const bar = document.createElement('div');
  bar.className = 'progress';
  const nav = document.querySelector('.nav');
  (nav || document.body).append(bar);
  const onScroll = () => {
    const h = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    nav && nav.classList.toggle('is-scrolled', scrollY > 30);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();


  /* 3a. Menu mobile */
  const navLinks = nav && nav.querySelector('.nav-links');
  if (nav && navLinks) {
    navLinks.id = 'nav-menu';
    const tg = document.createElement('button');
    tg.type = 'button'; tg.className = 'nav-toggle';
    tg.setAttribute('aria-expanded', 'false'); tg.setAttribute('aria-controls', 'nav-menu');
    tg.innerHTML = '<span class="nt-label">Menu</span><span class="nt-icon" aria-hidden="true"><i></i><i></i></span>';
    nav.querySelector('.nav-end').prepend(tg);
    const mail = nav.querySelector('.nav-cta');
    if (mail) {
      const m = document.createElement('a');
      m.href = mail.getAttribute('href'); m.className = 'nav-menu-mail'; m.textContent = 'Écris-moi ↗';
      navLinks.append(m);
    }
    const setOpen = open => {
      nav.classList.toggle('is-open', open);
      tg.setAttribute('aria-expanded', String(open));
    };
    tg.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    navLinks.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); tg.focus(); } });
    document.addEventListener('click', e => { if (!nav.contains(e.target)) setOpen(false); });
    matchMedia('(min-width: 761px)').addEventListener('change', () => setOpen(false));
  }

  /* 3b. Fond du hero : pause hors écran */
  const hero = document.querySelector('.hero');
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => hero.classList.toggle('is-off', !e.isIntersecting)).observe(hero);
  }

  /* 3c. Retour en haut */
  document.querySelectorAll('[data-top]').forEach(b => b.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* 3d. Sangles : défilement lié au scroll */
  const tapes = document.querySelector('.tapes');
  if (tapes && !reduce) {
    tapes.classList.add('is-live');
    const tracks = [...tapes.querySelectorAll('.tape-track')].map(el => ({
      el, dir: +el.dataset.dir || 1, x: 0, half: el.scrollWidth / 2
    }));
    let lastY = scrollY, vel = 0, scrollDir = 1, visible = true, raf = 0;
    const measure = () => tracks.forEach(t => { t.half = t.el.scrollWidth / 2; });
    addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      tapes.classList.toggle('is-off', !visible);
      if (visible && !raf) raf = requestAnimationFrame(run);
    }).observe(tapes);
    const run = () => {
      if (!visible) { raf = 0; return; }
      const dy = scrollY - lastY; lastY = scrollY;
      if (dy !== 0) scrollDir = dy > 0 ? 1 : -1;
      vel += (Math.abs(dy) - vel) * 0.1;
      const speed = 0.6 + Math.min(vel, 60) * 0.18;
      tracks.forEach(t => {
        t.x -= speed * t.dir * scrollDir;
        if (t.x <= -t.half) t.x += t.half;
        if (t.x > 0) t.x -= t.half;
        t.el.style.transform = `translate3d(${t.x.toFixed(2)}px,0,0)`;
      });
      raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
  }

  /* 3e. Navigation : prise qui suit la section active */
  const ind = document.querySelector('.nav-ind');
  if (ind) {
    const links = [...document.querySelectorAll('.nav-links a[data-nav]')];
    const moveTo = a => {
      if (!a) { ind.classList.remove('on'); return; }
      const box = a.parentElement.getBoundingClientRect(), r = a.getBoundingClientRect();
      ind.style.setProperty('--ix', `${r.left - box.left + r.width / 2 - 4.5}px`);
      ind.style.setProperty('--ir', `${(links.indexOf(a) + 1) * 70}deg`);
      ind.classList.add('on');
    };
    const current = () => links.find(a => a.classList.contains('is-active') || a.getAttribute('aria-current') === 'page');
    // sur l'accueil, chaque lien suit sa section (même si le lien mène à la page dédiée)
    const SECTION = { projets: 'projets', apropos: 'a-propos', contact: 'contact' };
    const sections = links.map(a => document.getElementById(SECTION[a.dataset.nav])).filter(Boolean);
    const keyOf = sec => Object.keys(SECTION).find(k => SECTION[k] === sec.id);
    if (sections.length) {
      const spyScroll = () => {
        const mid = innerHeight * 0.4;
        let hit = null;
        sections.forEach(sec => { const r = sec.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) hit = sec; });
        links.forEach(a => a.classList.toggle('is-active', !!hit && a.dataset.nav === keyOf(hit)));
        moveTo(current());
      };
      addEventListener('scroll', spyScroll, { passive: true });
      spyScroll();
    } else {
      moveTo(current());
    }
    links.forEach(a => {
      a.addEventListener('mouseenter', () => moveTo(a));
      a.addEventListener('mouseleave', () => moveTo(current()));
    });
    addEventListener('resize', () => moveTo(current()));
    document.fonts && document.fonts.ready.then(() => moveTo(current()));
  }


  /* 3f. Index des projets : aperçu qui suit la souris */
  const pf = document.querySelector('.pfloat');
  if (pf && matchMedia('(pointer: fine)').matches) {
    let px = 0, py = 0, fx = 0, fy = 0, active = false, raf2 = 0;
    const follow = () => {
      fx += (px - fx) * 0.18; fy += (py - fy) * 0.18;
      pf.style.transform = `translate3d(${fx + 36}px, ${fy - 96}px, 0)`;
      raf2 = active || Math.abs(px - fx) > .5 ? requestAnimationFrame(follow) : 0;
    };
    document.querySelectorAll('.prow').forEach(row => {
      row.addEventListener('mouseenter', e => {
        pf.innerHTML = row.querySelector('.prow-thumb').innerHTML;
        ['--pc', '--pc-on'].forEach(v => pf.style.setProperty(v, row.style.getPropertyValue(v)));
        if (!active) { fx = px = e.clientX; fy = py = e.clientY; }
        active = true; pf.classList.add('on');
        if (!raf2) raf2 = requestAnimationFrame(follow);
      });
      row.addEventListener('mousemove', e => { px = e.clientX; py = e.clientY; });
      row.addEventListener('mouseleave', () => { active = false; pf.classList.remove('on'); });
    });
  }

  /* 3g. Curseur : pastille en mode différence qui grossit sur les liens */
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    const cursor = document.createElement('div');
    cursor.className = 'cursor';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.append(cursor);
    let tx = innerWidth / 2, ty = innerHeight / 2, kx = tx, ky = ty, rafC = 0;
    const glide = () => {
      kx += (tx - kx) * 0.22; ky += (ty - ky) * 0.22;
      cursor.style.transform = `translate3d(${kx}px, ${ky}px, 0)`;
      rafC = Math.abs(tx - kx) + Math.abs(ty - ky) > 0.3 ? requestAnimationFrame(glide) : 0;
    };
    addEventListener('mousemove', e => {
      tx = e.clientX; ty = e.clientY;
      cursor.classList.add('on');
      if (!rafC) rafC = requestAnimationFrame(glide);
    }, { passive: true });
    document.addEventListener('mouseleave', () => cursor.classList.remove('on'));
    document.addEventListener('mouseover', e => cursor.classList.toggle('is-hover', !!e.target.closest('a, button')));
  }

  /* 4. Parallaxe des prises (souris uniquement, s'arrête au repos) */
  const holds = [...document.querySelectorAll('.hold')];
  if (reduce || !holds.length || !matchMedia('(pointer: fine)').matches) return;
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, rafP = 0;
  const step = () => {
    cx += (mx - cx) * 0.12; cy += (my - cy) * 0.12;
    const nx = cx / innerWidth - 0.5, ny = cy / innerHeight - 0.5;
    holds.forEach(h => {
      const d = +h.dataset.depth || 24;
      h.style.transform = `translate3d(${(-nx * d).toFixed(1)}px, ${(-ny * d).toFixed(1)}px, 0)`;
    });
    rafP = Math.abs(mx - cx) + Math.abs(my - cy) > 0.5 ? requestAnimationFrame(step) : 0;
  };
  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (!rafP) rafP = requestAnimationFrame(step);
  }, { passive: true });
})();

/* Barre de progression : une prise grimpe la voie au fil du défilement */
(() => {
  const P = 'M104 14c34 4 70 28 78 64 8 36-14 70-40 90-26 20-62 26-90 12S8 132 10 100 22 40 48 24c18-11 36-12 56-10z';
  const route = document.createElement('div');
  route.className = 'route';
  route.setAttribute('aria-hidden', 'true');
  const marks = [0.2, 0.4, 0.6, 0.8, 1];
  route.innerHTML = '<span class="route-done"></span>' +
    marks.map(m => `<span class="route-mark" style="bottom:${m * 100}%"></span>`).join('') +
    `<span class="route-climber"><svg viewBox="0 0 200 200"><path d="${P}"/><circle class="rc-in" cx="100" cy="98" r="22"/></svg></span>`;
  document.body.append(route);
  const dots = route.querySelectorAll('.route-mark');
  let ticking = false, wasTop = false;
  const update = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    route.style.setProperty('--p', p.toFixed(4));
    dots.forEach((d, i) => d.classList.toggle('hit', p >= marks[i] - 0.001));
    const top = p > 0.995;
    if (top && !wasTop) { route.classList.remove('top'); void route.offsetWidth; route.classList.add('top'); }
    wasTop = top;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();


/* Nom du pied de page : la taille s'ajuste pour tenir en entier sur la largeur */
(() => {
  const fw = document.querySelector('.foot-word');
  const inner = fw && fw.querySelector('.fw-in');
  if (!inner) return;
  const fit = () => {
    fw.style.fontSize = '100px';
    const avail = fw.clientWidth, w = inner.scrollWidth;
    if (avail && w) fw.style.fontSize = Math.min(240, Math.floor(100 * avail * 0.99 / w)) + 'px';
  };
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 120); });
})();
