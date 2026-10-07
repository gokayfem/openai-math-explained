// Search box: ranked matches on result number, name, manuscript titles, subject and summary; keyboard navigable.
import { el, thumb } from './util.js';

const LIMIT = 8;

export function rank(data, query) {
  const q = query.trim().toLowerCase().replace(/^#/, '');
  if (!q) return [];
  const R = data.results, subject = Object.fromEntries(data.clusters.map((c) => [c.k, `${c.label} ${c.full}`.toLowerCase()]));
  const scored = [];
  for (let i = 0; i < R.name.length; i++) {
    const name = R.name[i].toLowerCase();
    let s = 0;
    if (R.num[i] === q.padStart(3, '0') && /^\d{1,3}$/.test(q)) s = 6;
    else if (name === q) s = 5;
    else if (name.startsWith(q)) s = 4;
    else if (name.includes(q) || R.title[i].toLowerCase().includes(q)) s = 3;
    else if (R.papers[i].some(([t]) => t.toLowerCase().includes(q))) s = 2.5;
    else if ((subject[R.c[i]] || '').includes(q)) s = 2;
    else if (R.desc[i].toLowerCase().includes(q)) s = 1;
    if (s) scored.push([s, i]);
  }
  return scored.sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[1]);
}

export function createSearch(data, onPick) {
  const input = document.getElementById('q'), list = document.getElementById('results');
  let hits = [], cursor = 0;

  function render() {
    list.hidden = hits.length === 0;
    list.replaceChildren(...hits.slice(0, LIMIT).map((i, k) => {
      const li = el('li', { role: 'option', onmousedown: (e) => { e.preventDefault(); choose(i); } }, [
        thumb(data, i, 64),
        el('div', { className: 't' }, [el('div', { className: 'n', textContent: data.results.name[i] }),
          el('div', { className: 's', textContent: `#${data.results.num[i]} · ${data.results.desc[i]}`.slice(0, 80) })]),
      ]);
      li.setAttribute('aria-selected', String(k === cursor));
      return li;
    }));
  }

  function choose(i) {
    hits = [];
    render();
    input.blur();
    onPick(i);
  }

  input.addEventListener('input', () => { hits = rank(data, input.value); cursor = 0; render(); });
  input.addEventListener('keydown', (e) => {
    const shown = Math.min(LIMIT, hits.length);
    if (e.key === 'ArrowDown' && shown) { cursor = (cursor + 1) % shown; render(); e.preventDefault(); }
    else if (e.key === 'ArrowUp' && shown) { cursor = (cursor - 1 + shown) % shown; render(); e.preventDefault(); }
    else if (e.key === 'Enter' && shown) choose(hits[cursor]);
    else if (e.key === 'Escape') { input.value = ''; hits = []; render(); input.blur(); }
  });
  input.addEventListener('blur', () => setTimeout(() => { list.hidden = true; }, 120));
  input.addEventListener('focus', () => { if (hits.length) render(); });

  return { set(text) { input.value = text; hits = rank(data, text); cursor = 0; render(); input.focus(); } };
}
