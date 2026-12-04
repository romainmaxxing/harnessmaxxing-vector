// Vector: the workspace as a living map (projects, topics, memories, plans, skills, recent sessions).
import { CSS, EXTRA } from './style.js';
import { html } from './view.js';
import { tr, setLang } from './i18n.js';
import { start } from './graph.js';
import { presentationOn, maskData } from './mask.js';

// 1 hub (the workspace) and its children, linked one after the other
const LOADER = (() => {
  const pts = [[75, 50, 'hub'], [38, 28, 'p'], [112, 24, ''], [124, 64, 'p'], [92, 86, ''], [46, 80, 'p'], [20, 52, ''], [64, 14, ''], [138, 40, '']];
  const links = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [1, 7], [2, 8], [3, 8], [5, 6], [4, 3]];
  const ln = links.map(([a, b], i) => `<line pathLength="1" x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" style="animation-delay:${(i * .09).toFixed(2)}s"/>`).join('');
  const ci = pts.map(([x, y, c], i) => `<circle class="${c}" cx="${x}" cy="${y}" r="${c === 'hub' ? 6 : c ? 4 : 3}" style="animation-delay:${i ? (i * .11).toFixed(2) + 's' : '0s'}"/>`).join('');
  return `<svg class="gv-ld" viewBox="0 0 150 100" aria-hidden="true">${ln}${ci}</svg>`;
})();

export function mount(el, ctx) {
  setLang(ctx.lang);
  if (!document.getElementById('vector-style')) {
    const s = document.createElement('style');
    s.id = 'vector-style';
    s.textContent = CSS + EXTRA;
    document.head.append(s);
  }
  let stop = null, alive = true;
  const box = document.createElement('div');
  box.className = 'gv';
  el.replaceChildren(box);

  // edge to edge: cancel the padding of the page body, and take all the height left down to its bottom
  const fitHeight = () => {
    const host = el.parentElement;
    if (host) {
      const cs = getComputedStyle(host);
      box.style.margin = `-${cs.paddingTop} -${cs.paddingRight} -${cs.paddingBottom} -${cs.paddingLeft}`;
    }
    let sc = el.parentElement;
    while (sc && sc !== document.body && !/(auto|scroll|hidden)/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
    const bottom = sc && sc !== document.body ? sc.getBoundingClientRect().bottom : window.innerHeight;
    const h = Math.max(420, Math.floor(bottom - box.getBoundingClientRect().top));
    if (Math.abs(h - box.clientHeight) > 1) box.style.height = h + 'px';
  };
  window.addEventListener('resize', fitHeight);

  // loading: a small constellation that draws itself, with the steps of the server's work
  const STEPS = ['Reading the projects and topics…', 'Linking memories, plans and skills…', 'Placing the recent sessions…', 'Drawing the map…'].map((s) => tr(s));
  let stepT = null;
  const stopSteps = () => { clearInterval(stepT); stepT = null; };
  const wait = () => {
    stopSteps();
    box.classList.add('gv-wait');
    const ld = document.createElement('div'); ld.innerHTML = LOADER; ld.style.display = 'contents';
    const p = document.createElement('div'); p.className = 'step'; p.textContent = STEPS[0];
    const sub = document.createElement('div'); sub.className = 'sub'; sub.textContent = tr('Map of the workspace');
    box.replaceChildren(ld, p, sub);
    fitHeight();
    let i = 0;
    stepT = setInterval(() => {
      if (i >= STEPS.length - 1) return stopSteps();
      p.classList.add('out');
      setTimeout(() => { p.textContent = STEPS[++i]; p.classList.remove('out'); }, 250);
    }, 900);
  };
  // a period change or a fresh recompute: the map stays, dimmed, under a small card
  const busy = (text) => {
    box.classList.add('gv-loading');
    const main = box.querySelector('main');
    if (!main || main.querySelector('.gv-busy')) return;
    const c = document.createElement('div'); c.className = 'gv-busy glass';
    c.innerHTML = LOADER;
    const t = document.createElement('div'); t.textContent = text;
    c.append(t); main.append(c);
  };

  let raw = null, priv = presentationOn();
  const render = (keep) => {
    if (stop) stop();
    box.classList.remove('gv-wait', 'gv-loading');
    box.innerHTML = html();          // static markup only: every data value goes through esc()/textContent in graph.js
    fitHeight();
    stop = start(box, priv ? maskData(raw) : raw, ctx, (o) => load(o), keep);
  };
  // "hide info" (presentation mode) switched: redraw in place with or without the real names
  const privT = setInterval(() => {
    const p = presentationOn();
    if (p === priv) return;
    priv = p;
    if (raw && !box.classList.contains('gv-wait')) render(box.__gv && box.__gv.snap ? box.__gv.snap() : null);
  }, 400);

  let days = 21;
  try { const d = localStorage.getItem('vector.days'); if (d !== null && ['0', '21', '60'].includes(d)) days = +d; } catch {}
  async function load({ fresh = false, days: d } = {}) {
    if (d !== undefined) { days = d; try { localStorage.setItem('vector.days', String(d)); } catch {} }
    const rb = box.querySelector('#reload');
    if (rb) { rb.classList.add('spin'); busy(d !== undefined ? tr('Changing the period…') : tr('Recomputing the map…')); } else wait();
    let data;
    try {
      data = await ctx.api('graph', { query: fresh ? { days, fresh: 1 } : { days } });
    } catch (e) {
      if (!alive) return;
      stopSteps();
      box.classList.remove('gv-loading');
      box.classList.add('gv-wait');
      const p = document.createElement('div');
      p.textContent = tr('Could not read the workspace: ') + (e && e.message || e);
      const b = document.createElement('button');
      b.className = 'ui-btn ui-sm'; b.textContent = tr('Try again'); b.onclick = () => load({ fresh: true });
      box.replaceChildren(p, b);
      return;
    }
    if (!alive) return;
    stopSteps();
    raw = data;
    render();
  }
  load();

  return () => {
    alive = false;
    stopSteps();
    clearInterval(privT);
    window.removeEventListener('resize', fitHeight);
    if (stop) stop();
  };
}
