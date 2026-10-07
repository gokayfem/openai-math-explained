// The result panel: name, meta, its explainer video, the catalogue summary, manuscripts (PDF links) and related results.
import { el, thumb, metaLine } from './util.js';

const $ = (id) => document.getElementById(id);

export function createPanel(data, neighbors, colors, actions) {
  const R = data.results;
  const panel = $('panel'), video = $('p-video');
  const labelOf = Object.fromEntries(data.clusters.map((c) => [c.k, c.label]));

  function related(i) {
    return [...neighbors[i]].sort((a, b) => R.papers[b].length - R.papers[a].length || a - b).slice(0, 8);
  }

  function row(j) {
    return el('li', { onclick: () => actions.select(j), title: R.desc[j] }, [
      thumb(data, j, 72),
      el('div', {}, [el('div', { textContent: R.name[j] }), el('div', { className: 's', textContent: metaLine(data, j, labelOf) })]),
    ]);
  }

  function paper([title, url]) {
    return el('li', {}, url ? el('a', { href: url, target: '_blank', rel: 'noopener', textContent: `${title} ↗` }) : title);
  }

  function show(i) {
    $('p-rank').textContent = `result #${R.num[i]}`;
    $('p-name').replaceChildren(R.name[i], ...(R.lean[i] ? [el('span', { className: 'badge', textContent: 'Lean ✓' })] : []));
    const dot = el('i');
    dot.style.background = colors[R.c[i]] ?? colors[-1];
    $('p-meta').replaceChildren(dot, metaLine(data, i, labelOf).split(' · ').slice(1).join(' · '));
    $('p-desc').textContent = R.desc[i] || '';
    $('p-papers').replaceChildren(...R.papers[i].map(paper));
    $('p-cat').hidden = !data.meta.catalog;
    if (data.meta.catalog) $('p-cat').href = `${data.meta.catalog}CONTENTS.md`;
    const rel = related(i);
    $('p-rel-h').hidden = rel.length === 0;
    $('p-related').replaceChildren(...rel.map(row));
    $('p-novideo').hidden = R.video[i];
    video.hidden = !R.video[i];
    video.pause();
    if (R.video[i]) {
      video.src = `videos/${R.slug[i]}.mp4`;
      video.play().catch(() => {});            // autoplay can be refused before the first click; controls remain
    } else {
      video.removeAttribute('src');
      video.load();
    }
    panel.hidden = false;
    panel.scrollTop = 0;
    document.body.classList.add('open');
  }

  function hide() {
    video.pause();
    panel.hidden = true;
    document.body.classList.remove('open');
  }

  $('close').onclick = () => actions.close();
  $('prev').onclick = () => actions.step(-1);
  $('next').onclick = () => actions.step(1);
  return { show, hide };
}
