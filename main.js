/* Nans Jullien, portfolio */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = {
    get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };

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

  /* ---------- titres mot à mot, apparitions ---------- */
  $$('h1, main h2').forEach(h => {
    let i = 0;
    [...h.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/([ \n]+)/).forEach(t => {
          if (!t) return;
          if (/^[ \n]+$/.test(t)) { f.append(' '); return; }
          const s = document.createElement('span');
          s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = t; f.append(s);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1) { n.classList.add('w'); n.style.setProperty('--i', i++); }
    });
  });
  $$('.row-imgs').forEach(g => [...g.children].forEach((f, i) => f.style.setProperty('--rd', `${i * 0.13}s`)));
  $$('.steps li, .phases li').forEach(li => li.style.setProperty('--i', [...li.parentElement.children].indexOf(li)));
  const targets = $$('h1, main h2, .reveal, .steps, .phases, .pile, .foot-word');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    targets.forEach(el => io.observe(el));
  } else targets.forEach(el => el.classList.add('in'));

  /* ---------- navigation ---------- */
  const nav = $('.nav');
  if (nav) {
    const links = $$('.nav-links a[data-nav]', nav), ind = $('.nav-ind', nav), btn = $('.nav-toggle', nav);
    const SECTION = { projets: 'projets', apropos: 'a-propos', contact: 'contact' };
    const spy = links.map(a => [a, document.getElementById(SECTION[a.dataset.nav])]).filter(x => x[1]);
    const moveTo = a => {
      ind.classList.toggle('on', !!a);
      if (!a) return;
      ind.style.setProperty('--ix', `${a.offsetLeft + a.offsetWidth / 2 - 5}px`);
      ind.style.setProperty('--ir', `${links.indexOf(a) * 120}deg`);
    };
    const current = () => links.find(a => a.classList.contains('is-active') || a.getAttribute('aria-current') === 'page');
    const onScroll = () => {
      const mid = innerHeight * 0.4;
      spy.forEach(([a, sec]) => { const r = sec.getBoundingClientRect(); a.classList.toggle('is-active', r.top <= mid && r.bottom > mid); });
      moveTo(current());
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    document.fonts && document.fonts.ready.then(onScroll);
    onScroll();
    links.forEach(a => { a.addEventListener('mouseenter', () => moveTo(a)); a.addEventListener('mouseleave', () => moveTo(current())); });
    const setOpen = o => { nav.classList.toggle('is-open', o); btn.setAttribute('aria-expanded', String(o)); btn.textContent = o ? 'Fermer' : 'Menu'; };
    btn.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    $$('.nav-links a', nav).forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); btn.focus(); } });
    document.addEventListener('click', e => { if (!nav.contains(e.target)) setOpen(false); });
  }
  $$('[data-top]').forEach(b => b.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })));

  /* ---------- copier mail et téléphone ---------- */
  $$('[data-copy]').forEach(b => {
    const label = b.textContent;
    let t;
    b.addEventListener('click', async () => {
      let ok = true;
      try { await navigator.clipboard.writeText(b.dataset.copy); }
      catch (e) {
        const a = document.createElement('textarea');
        a.value = b.dataset.copy; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
        ok = document.execCommand('copy'); a.remove();
      }
      b.textContent = ok ? (b.dataset.done || 'Copié') : b.dataset.copy;
      b.classList.add('is-ok');
      clearTimeout(t); t = setTimeout(() => { b.textContent = label; b.classList.remove('is-ok'); }, 2200);
    });
  });

  /* ---------- visuels à déplacer ---------- */
  const pile = $('.pile');
  if (pile) {
    let top = 10;
    $$('.card', pile).forEach(c => {
      let sx = 0, sy = 0, x = 0, y = 0, moved = false, down = false;
      c.addEventListener('dragstart', e => e.preventDefault());
      c.addEventListener('pointerdown', e => {
        if (e.button || e.pointerType === 'touch') return;
        down = true; moved = false; sx = e.clientX - x; sy = e.clientY - y;
        c.setPointerCapture(e.pointerId);
        c.style.setProperty('--z', ++top);
      });
      c.addEventListener('pointermove', e => {
        if (!down) return;
        const nx = e.clientX - sx, ny = e.clientY - sy;
        if (!moved && Math.hypot(nx - x, ny - y) < 5) return;
        moved = true; x = nx; y = ny;
        c.classList.add('is-drag'); pile.classList.add('was-moved');
        c.style.setProperty('--dx', `${x}px`); c.style.setProperty('--dy', `${y}px`);
      });
      const up = () => { down = false; c.classList.remove('is-drag'); };
      c.addEventListener('pointerup', up);
      c.addEventListener('pointercancel', up);
      c.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } });
    });
  }

  /* ---------- bandeau ---------- */
  const tapes = $('.tapes');
  if (tapes && !reduce) {
    tapes.classList.add('is-live');
    const track = $('.tape-track', tapes);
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
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { lastY = scrollY; raf = requestAnimationFrame(run); } }).observe(tapes);
  }

  /* ---------- ce que je fais : chaque ligne montre son projet ---------- */
  const rows = $$('.does-list a'), views = $$('.does-view picture');
  if (rows.length) {
    const show = i => { rows.forEach((r, k) => r.classList.toggle('on', k === i)); views.forEach((v, k) => v.classList.toggle('on', k === i)); };
    rows.forEach((r, i) => { r.addEventListener('mouseenter', () => show(i)); r.addEventListener('focus', () => show(i)); });
    show(0);
  }

  /* ---------- filtre des projets, mémorisé dans l'adresse ---------- */
  const filter = $('.filter');
  if (filter) {
    const items = $$('.wall > li'), status = $('#filter-status');
    const apply = kind => {
      let n = 0, col = 0;
      items.forEach(li => {
        const ok = !li.dataset.kind || kind === 'tous' || li.dataset.kind === kind;
        li.hidden = !ok;
        if (!ok) return;
        if (li.dataset.kind) n++;
        if (li.classList.contains('is-wide')) { li.classList.remove('is-low'); return; }
        li.classList.toggle('is-low', col++ % 2 === 1);
      });
      $$('button', filter).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === kind)));
      status.textContent = `${n} projets affichés`;
      dispatchEvent(new Event('resize'));
    };
    $$('button', filter).forEach(b => b.addEventListener('click', () => {
      const kind = b.dataset.filter;
      const u = new URL(location.href);
      kind === 'tous' ? u.searchParams.delete('projets') : u.searchParams.set('projets', kind);
      u.hash = kind === 'tous' ? '' : 'projets';
      history.replaceState(null, '', u);
      if (!document.startViewTransition || reduce) { apply(kind); return; }
      items.forEach((li, i) => { li.style.viewTransitionName = `card-${i}`; });
      document.startViewTransition(() => apply(kind)).finished.finally(() => items.forEach(li => { li.style.viewTransitionName = ''; }));
    }));
    const q = new URLSearchParams(location.search).get('projets');
    apply(q === 'ux' || q === 'print' ? q : 'tous');
  }

  /* ---------- parcours : la corde monte avec le défilement ---------- */
  const topo = $('.topo');
  if (topo) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'rope'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path class="r0"/><path class="r1" pathLength="1"/>';
    topo.prepend(svg);
    const lis = $$('li', topo), [r0, r1] = $$('path', svg);
    let pts = [];
    const draw = () => {
      pts = lis.map(li => [(parseFloat(getComputedStyle(li).getPropertyValue('--hx')) || 8) + 9.5, li.offsetTop + 12]);
      let d = `M${pts[0]}`;
      for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], m = (y0 + y1) / 2; d += ` C${x0},${m} ${x1},${m} ${x1},${y1}`; }
      r0.setAttribute('d', d); r1.setAttribute('d', d);
      r1.style.strokeDasharray = 1;
      grow();
    };
    const grow = () => {
      const r = topo.getBoundingClientRect(), y0 = pts[0][1], y1 = pts[pts.length - 1][1];
      const y = innerHeight * 0.72 - r.top, p = reduce ? 1 : Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
      r1.style.strokeDashoffset = 1 - p;
      lis.forEach((li, i) => li.classList.toggle('hit', p >= (pts[i][1] - y0) / (y1 - y0) - 0.01 && y > y0 - 40 || reduce));
    };
    draw();
    addEventListener('scroll', grow, { passive: true });
    addEventListener('resize', draw);
    document.fonts && document.fonts.ready.then(draw);
  }

  /* ---------- pages projet : en bref / en détail ---------- */
  const mode = $('.mode');
  if (mode) {
    const main = $('main');
    const set = m => {
      main.classList.toggle('is-brief', m === 'bref');
      $$('button', mode).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
      store.set('mode', m);
      dispatchEvent(new Event('resize'));
    };
    $$('button', mode).forEach(b => b.addEventListener('click', () => set(b.dataset.mode)));
    set(store.get('mode') === 'bref' ? 'bref' : 'detail');
  }

  /* ---------- audit : repères et constats liés ---------- */
  const audit = $('.audit');
  if (audit) {
    const pins = $$('.pin', audit), items = $$('.finds li', audit);
    const open = (id, toggle) => {
      items.forEach(li => {
        const on = li.dataset.id === id && !(toggle && li.classList.contains('open'));
        li.classList.toggle('open', on);
        $('button', li).setAttribute('aria-expanded', String(on));
        const pin = pins.find(p => p.dataset.id === li.dataset.id);
        if (pin) pin.setAttribute('aria-pressed', String(on));
      });
    };
    pins.forEach(p => p.addEventListener('click', () => { audit.classList.add('touched'); open(p.dataset.id); }));
    items.forEach(li => $('button', li).addEventListener('click', () => { audit.classList.add('touched'); open(li.dataset.id, true); }));
    open('1');
  }

  /* ---------- essayer l'outil dans la page ---------- */
  $$('[data-try]').forEach(b => b.addEventListener('click', e => {
    if (innerWidth <= 760) return;
    e.preventDefault();
    const box = b.closest('.try'), f = document.createElement('iframe');
    f.src = b.getAttribute('href'); f.title = b.dataset.try;
    $('figure', box).replaceWith(f);
    b.textContent = 'Ouvrir en plein écran'; b.removeAttribute('data-try');
    const clone = b.cloneNode(true); b.replaceWith(clone);
    f.focus();
  }));

  /* ---------- Collection Couleurs : la page prend la couleur du livre ---------- */
  const shades = $('.shades');
  if (shades) $$('button', shades).forEach(b => b.addEventListener('click', () => {
    const t = $('.top');
    t.style.setProperty('--pc', b.dataset.c); t.style.setProperty('--on', b.dataset.on);
    $$('button', shades).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));

  /* ---------- agrandir les images, jamais au-delà de leur définition ---------- */
  const zooms = $$('.zoom');
  if (zooms.length && window.HTMLDialogElement) {
    const d = document.createElement('dialog');
    d.className = 'zoomer'; d.setAttribute('aria-label', 'Image agrandie');
    d.innerHTML = '<figure><img alt=""></figure><div class="zoomer-bar"><button type="button" data-go="-1">Précédente</button><button type="button" data-go="1">Suivante</button><button type="button" data-go="0">Fermer</button></div>';
    document.body.append(d);
    const img = $('img', d);
    let cur = 0, list = zooms;
    const show = i => {
      cur = (i + list.length) % list.length;
      const src = $('source', list[cur]).srcset.split(', ').pop().split(' '), im = $('img', list[cur]);
      const natural = parseInt(src[1], 10), ratio = im.getAttribute('width') / im.getAttribute('height');
      const max = natural / Math.min(devicePixelRatio || 1, 2);
      const fit = Math.min(innerWidth - 48, (innerHeight - 156) * ratio);
      img.src = src[0]; img.alt = im.alt;
      img.style.width = `${Math.round(innerWidth <= 760 ? Math.min(max, innerWidth * 2) : Math.min(max, fit))}px`;
      img.style.maxWidth = 'none';
      d.scrollTo(0, 0);
    };
    zooms.forEach(z => z.addEventListener('click', () => {
      list = zooms.filter(x => x.offsetParent);
      show(list.indexOf(z)); d.showModal(); root.style.overflow = 'hidden';
      $$('[data-go="-1"],[data-go="1"]', d).forEach(b => { b.hidden = list.length < 2; });
    }));
    d.addEventListener('close', () => { root.style.overflow = ''; });
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-go]');
      if (b && +b.dataset.go) show(cur + +b.dataset.go); else d.close();
    });
    d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
  }

  /* ---------- curseur : dit ce qui va se passer ---------- */
  if (!reduce && mouse) {
    const c = document.createElement('div');
    c.className = 'cursor'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<span></span>';
    document.body.append(c);
    const lab = $('span', c);
    let tx = 0, ty = 0, kx = 0, ky = 0, raf = 0;
    const glide = () => {
      kx += (tx - kx) * 0.24; ky += (ty - ky) * 0.24;
      c.style.transform = `translate3d(${kx}px, ${ky}px, 0)`;
      raf = Math.abs(tx - kx) + Math.abs(ty - ky) > 0.3 ? requestAnimationFrame(glide) : 0;
    };
    addEventListener('mousemove', e => {
      tx = e.clientX; ty = e.clientY;
      if (!c.classList.contains('on')) { kx = tx; ky = ty; c.classList.add('on'); }
      if (!raf) raf = requestAnimationFrame(glide);
    }, { passive: true });
    document.addEventListener('mouseleave', () => c.classList.remove('on'));
    document.addEventListener('mouseover', e => {
      const l = e.target.closest('[data-cursor]'), a = e.target.closest('a, button');
      if (l) lab.textContent = l.dataset.cursor;
      c.classList.toggle('has-label', !!l);
      c.classList.toggle('is-hover', !l && !!a);
    });
  }

  /* ---------- la voie : une prise par section ---------- */
  const stops = $$('[data-stop]');
  const route = document.createElement('nav');
  route.className = 'route'; route.setAttribute('aria-label', 'Sections de la page');
  route.innerHTML = '<span class="route-done"></span>' +
    stops.map((s, i) => { if (!s.id) s.id = `s${i + 1}`; return `<a href="#${s.id}" style="--hr:${i * 70}deg"><i></i><span>${s.dataset.stop}</span></a>`; }).join('') +
    '<span class="route-climber"></span>';
  document.body.append(route);
  const holds = $$('a', route);
  let ticking = false, wasTop = false, at = [];
  const max = () => root.scrollHeight - innerHeight;
  const place = () => {
    const m = max();
    stops.forEach((s, i) => {
      holds[i].hidden = !s.offsetParent && getComputedStyle(s).position !== 'fixed';
      at[i] = m > 0 ? Math.min(1, Math.max(0, (s.getBoundingClientRect().top + scrollY - (s.matches('main > section') ? 0 : 100)) / m)) : 0;
      holds[i].style.setProperty('--at', at[i].toFixed(4));
    });
    climb();
  };
  const climb = () => {
    ticking = false;
    const m = max(), p = m > 0 ? Math.min(1, Math.max(0, scrollY / m)) : 0;
    route.style.setProperty('--p', p.toFixed(4));
    holds.forEach((h, i) => h.classList.toggle('hit', p >= at[i] - 0.004));
    const top = p > 0.995;
    if (top !== wasTop) route.classList.toggle('top', top);
    wasTop = top;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(climb); } }, { passive: true });
  addEventListener('resize', place);
  addEventListener('load', place);
  document.fonts && document.fonts.ready.then(place);
  if ('ResizeObserver' in window) new ResizeObserver(place).observe(document.body);
  place();

  /* ---------- nom du pied de page : toute la largeur, jamais coupé ---------- */
  const fw = $('.foot-word');
  if (fw) {
    const inner = $('.fw-in', fw);
    const fit = () => {
      fw.style.fontSize = '100px';
      const w = inner.getBoundingClientRect().width;
      if (w) fw.style.fontSize = Math.floor(99 * fw.clientWidth / w) + 'px';
    };
    fit();
    document.fonts && document.fonts.ready.then(fit);
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 120); });
  }
})();
