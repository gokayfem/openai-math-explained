// Small shared helpers: number formatting, thumbnails from the sheets, element creation.

export const thousands = (n) => n.toLocaleString('en-US');

export function el(tag, props = {}, children = []) {
  const node = Object.assign(document.createElement(tag), props);
  for (const child of [].concat(children)) node.append(child);
  return node;
}

// A CSS thumbnail for result i, cut from its sheet: width w px, 16:9.
export function thumb(data, i, w = 64) {
  const { grid, cell, sheets } = data.meta;
  const per = grid * grid, local = i % per, sheet = Math.floor(i / per);
  const rows = Math.ceil(Math.min(per, data.meta.count - sheet * per) / grid);
  const h = w * cell[1] / cell[0];
  const div = el('div', { className: 'thumb' });
  Object.assign(div.style, {
    width: `${w}px`, height: `${h}px`,
    backgroundImage: `url(${sheets[sheet]})`,
    backgroundSize: `${grid * w}px ${rows * h}px`,
    backgroundPosition: `${-(local % grid) * w}px ${-Math.floor(local / grid) * h}px`,
  });
  return div;
}

// "#003 · Number theory · theorem · 2 papers · Lean" for result i
export function metaLine(data, i, labelOf) {
  const R = data.results, n = R.papers[i].length;
  const kind = data.meta.kinds[R.kind[i]].replace(/s$/, '');
  return [`#${R.num[i]}`, labelOf[R.c[i]], kind, `${n} ${n === 1 ? 'paper' : 'papers'}`, R.lean[i] && 'Lean'].filter(Boolean).join(' · ');
}
