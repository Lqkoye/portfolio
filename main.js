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
  const targets = $$('h1, main h2, .reveal, .steps, .phases, .foot-word');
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

  /* ---------- la voie qui relie les projets, une couleur par métier ---------- */
  const wallEl = $('.wall');
  if (wallEl) {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), box = document.createElement('li');
    box.setAttribute('role', 'presentation'); box.className = 'gutter';
    svg.setAttribute('class', 'gutter'); svg.setAttribute('aria-hidden', 'true');
    box.append(svg); wallEl.append(box);
    let pts = [], paths = [];
    const grow = () => {
      if (!pts.length) return;
      const y = innerHeight * 0.68 - wallEl.getBoundingClientRect().top;
      paths.forEach(([el, a, b]) => { const t = reduce ? 1 : Math.min(1, Math.max(0, (y - a) / (b - a))); el.style.strokeDashoffset = 1 - t; el.style.opacity = t > 0 ? 1 : 0; });
      pts.forEach(q => q.el.classList.toggle('hit', reduce || y >= q.y));
    };
    const draw = () => {
      svg.innerHTML = ''; $$('.gutter-hold', box).forEach(h => h.remove()); pts = []; paths = [];
      if (innerWidth <= 760) return;
      const w = wallEl.clientWidth, mid = w / 2;
      const cards = $$(':scope > li[data-kind]:not([hidden]):not(.is-wide)', wallEl);
      if (cards.length < 2) return;
      cards.forEach((li, i) => {
        const left = li.offsetLeft + li.offsetWidth / 2 < mid, t = $('.thumb', li);
        const h = document.createElement('i');
        const color = li.dataset.kind === 'ux' ? '#E8420A' : '#2A40E0';
        h.className = `hold gutter-hold f${i % 3 + 1}`; h.style.setProperty('--h', color);
        const x = mid + (left ? -11 : 11), y = li.offsetTop + t.offsetHeight / 2;
        h.style.left = `${x}px`; h.style.top = `${y}px`; box.append(h);
        pts.push({ x, y, color, el: h });
      });
      const add = (d, c, stroke) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', d); e.setAttribute('class', c); if (stroke) { e.setAttribute('pathLength', 1); e.style.stroke = stroke; e.style.strokeDasharray = 1; } svg.append(e); return e; };
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], m = (a.y + b.y) / 2, d = `M${a.x},${a.y} C${a.x},${m} ${b.x},${m} ${b.x},${b.y}`;
        add(d, 'g0'); paths.push([add(d, 'g1', b.color), a.y, b.y]);
      }
      grow();
    };
    addEventListener('scroll', grow, { passive: true });
    addEventListener('resize', draw); addEventListener('load', draw);
    document.fonts && document.fonts.ready.then(draw);
    draw();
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

  /* ---------- curseur ---------- */
  if (!reduce && mouse) {
    const c = document.createElement('div');
    c.className = 'cursor'; c.setAttribute('aria-hidden', 'true');
    document.body.append(c);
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
    document.addEventListener('mouseover', e => c.classList.toggle('is-hover', !!e.target.closest('a, button')));
  }

  /* ---------- la voie : une prise par section ---------- */
  const stops = $$('[data-stop]');
  const route = document.createElement('nav');
  route.className = 'route'; route.setAttribute('aria-label', 'Sections de la page');
  route.innerHTML = '<span class="route-done"></span>' +
    stops.map((s, i) => { if (!s.id) s.id = `s${i + 1}`; return `<a href="#${s.id}" style="--hr:${i * 70}deg"><i></i><span>${s.dataset.stop}</span></a>`; }).join('') +
    '<span class="route-climber"></span>';
  const page = $('main');
  if (page && page.style.getPropertyValue('--pc')) route.style.setProperty('--pc', page.style.getPropertyValue('--pc'));
  document.body.append(route);
  const holds = $$('a', route);
  let ticking = false, wasTop = false, at = [], now = null, nowT, scale = [[0, 0], [1, 1]];
  const lift = p => { for (let i = 1; i < scale.length; i++) { const [a, x] = scale[i - 1], [b, y] = scale[i]; if (p <= b && b > a) return x + (y - x) * (p - a) / (b - a); } return 1; };
  const max = () => root.scrollHeight - innerHeight;
  /* sommaire du projet, dessiné comme un topo */
  const toc = $('.toc');
  const drawToc = () => {
    if (!toc || innerWidth <= 760) return;
    const list = stops.filter(s => s.offsetParent && !s.matches('.top')), w = toc.clientWidth, n = list.length;
    const X = i => i * w / Math.max(n, 3), Y = i => [16, 34, 10, 28, 14, 32][i % 6];
    let d = `M13,${Y(0)}`;
    for (let i = 1; i < n; i++) { const a = X(i - 1) + 13, b = X(i) + 13, m = (a + b) / 2; d += ` C${m},${Y(i - 1)} ${m},${Y(i)} ${b},${Y(i)}`; }
    toc.innerHTML = `<svg aria-hidden="true"><path pathLength="1" d="${d}"/></svg>` + list.map((s, i) => `<a href="#${s.id}" style="--x:${X(i)}px;--y:${Y(i)}px"><i class="hold f${i % 3 + 1}"></i>${s.dataset.stop}</a>`).join('');
  };
  const place = () => {
    const m = max();
    stops.forEach((s, i) => {
      holds[i].hidden = !s.offsetParent && getComputedStyle(s).position !== 'fixed';
      at[i] = m > 0 ? Math.min(1, Math.max(0, (s.getBoundingClientRect().top + scrollY - (100 + (parseFloat(getComputedStyle(s).scrollMarginTop) || 0))) / m)) : 0;
    });
    /* écart minimal entre deux prises, sinon elles se chevauchent en bas de page */
    const vis = stops.map((_, i) => i).filter(i => !holds[i].hidden), gap = 0.062, pos = {};
    vis.forEach((i, k) => { pos[i] = k ? Math.max(at[i], pos[vis[k - 1]] + gap) : at[i]; });
    let lim = 1 - gap; [...vis].reverse().forEach(i => { pos[i] = Math.min(pos[i], lim); pos[i] = Math.max(0, pos[i]); lim = pos[i] - gap; holds[i].style.setProperty('--at', Math.max(0, pos[i]).toFixed(4)); });
    /* la prise qui grimpe passe exactement par chaque prise */
    scale = [[0, 0], ...vis.map(i => [at[i], pos[i]]), [1, 1]];
    drawToc();
    climb();
  };
  const climb = () => {
    ticking = false;
    const m = max(), p = m > 0 ? Math.min(1, Math.max(0, scrollY / m)) : 0;
    route.style.setProperty('--p', lift(p).toFixed(4));
    let last = -1;
    holds.forEach((h, i) => { const hit = p >= at[i] - 0.004; h.classList.toggle('hit', hit); if (hit && !h.hidden) last = i; });
    if (last !== now) {
      if (now !== null) { holds.forEach((h, i) => h.classList.toggle('now', i === last)); clearTimeout(nowT); nowT = setTimeout(() => holds.forEach(h => h.classList.remove('now')), 1300); }
      now = last;
    }
    const top = p > 0.995;
    if (top !== wasTop) route.classList.toggle('is-end', top);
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
