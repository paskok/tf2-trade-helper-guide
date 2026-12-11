// Guide site: phone menu, search over the page index, full-size screenshots, current section in the page outline.
(function () {
  const $ = s => document.querySelector(s);
  const body = document.body, side = $('#side'), scrim = $('#scrim'), burger = $('#burger');

  function menu(open) {
    body.classList.toggle('menu', open);
    scrim.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  burger.addEventListener('click', () => menu(!body.classList.contains('menu')));
  scrim.addEventListener('click', () => menu(false));
  const current = side.querySelector('a.on');
  if (current) current.scrollIntoView({ block: 'center' });

  // Search: every word must appear in the title, headings or text of a page.
  const q = $('#q'), box = $('#results');
  let hits = [], pick = -1;
  const norm = s => s.toLowerCase().replace(/ё/g, 'е');
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function snippet(text, words) {
    const low = norm(text);
    let at = -1;
    for (const w of words) { at = low.indexOf(w); if (at >= 0) break; }
    if (at < 0) return '';
    const start = Math.max(0, at - 50), piece = text.slice(start, at + 110);
    let html = esc((start ? '…' : '') + piece + '…');
    for (const w of words) html = html.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>');
    return html;
  }
  function search() {
    const words = norm(q.value).split(/\s+/).filter(w => w.length > 1);
    pick = -1;
    if (!words.length) { box.hidden = true; return; }
    hits = (window.GUIDE_INDEX || []).map(p => {
      const title = norm(p.t), heads = norm(p.h.join(' ')), text = norm(p.x);
      let score = 0;
      for (const w of words) {
        if (title.includes(w)) score += 10; else if (heads.includes(w)) score += 4; else if (text.includes(w)) score += 1; else return null;
      }
      return { p, score };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 8);
    box.replaceChildren();
    if (!hits.length) { box.innerHTML = '<div class="none">Ничего не нашлось. Попробуйте другое слово.</div>'; box.hidden = false; return; }
    hits.forEach(({ p }) => {
      const a = document.createElement('a');
      a.href = p.u;
      a.innerHTML = '<small>' + esc(p.g || 'Гайд') + '</small>' + esc(p.t) + '<p>' + snippet(p.x, words) + '</p>';
      box.append(a);
    });
    box.hidden = false;
  }
  function mark() { [...box.querySelectorAll('a')].forEach((a, n) => a.classList.toggle('on', n === pick)); }
  q.addEventListener('input', search);
  q.addEventListener('focus', search);
  q.addEventListener('keydown', e => {
    const links = box.querySelectorAll('a');
    if (e.key === 'ArrowDown' && links.length) { pick = (pick + 1) % links.length; mark(); e.preventDefault(); }
    else if (e.key === 'ArrowUp' && links.length) { pick = (pick - 1 + links.length) % links.length; mark(); e.preventDefault(); }
    else if (e.key === 'Enter' && links.length) { location.href = links[Math.max(0, pick)].href; }
    else if (e.key === 'Escape') { q.value = ''; box.hidden = true; q.blur(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) box.hidden = true; });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement !== q && !e.ctrlKey && !e.metaKey) { e.preventDefault(); menu(true); q.focus(); }
    if (e.key === 'Escape') { closeShot(); menu(false); }
  });

  // Screenshots open full size.
  const lb = $('#lightbox'), lbImg = lb.querySelector('img');
  function closeShot() { lb.hidden = true; lbImg.removeAttribute('src'); }
  document.querySelectorAll('.shot').forEach(b => b.addEventListener('click', () => {
    lbImg.src = b.dataset.full; lbImg.alt = (b.querySelector('img') || {}).alt || ''; lb.hidden = false;
  }));
  lb.addEventListener('click', closeShot);

  // The page outline follows the section being read.
  const toc = [...document.querySelectorAll('.toc a')];
  if (toc.length && 'IntersectionObserver' in window) {
    const byId = new Map(toc.map(a => [decodeURIComponent(a.hash.slice(1)), a]));
    const seen = new Set();
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id));
      const first = [...document.querySelectorAll('.doc h2')].find(h => seen.has(h.id));
      if (first) toc.forEach(a => a.classList.toggle('on', a === byId.get(first.id)));
    }, { rootMargin: '0px 0px -70% 0px' });
    document.querySelectorAll('.doc h2').forEach(h => io.observe(h));
  }

  const up = $('#totop');
  window.addEventListener('scroll', () => { up.hidden = window.scrollY < 600; }, { passive: true });
  up.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();
