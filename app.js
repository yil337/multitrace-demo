// MultiTrace: one investigation, twelve steps, seven AI specialists, three stops for human sign-off.
// The page is a link chart with a profile of whatever is selected. All of the case content is in data.js.
//   →  Space   next step            ←   previous step            A  Enter   sign at a stop
//   ?step=N  open at step N (earlier stops count as signed)      &signed=1  that step's stop is signed too
//   &sel=id  open with an entity selected                        &still=1   no motion (for taking pictures)
(() => {
  'use strict';
  const { CASE, AGENTS, NODES, LINKS, STEPS, RISK } = window;
  const Q = new URLSearchParams(location.search);
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (id) => document.getElementById(id);
  const put = (el, kids) => { for (const k of kids.flat(9)) if (k != null && k !== false) el.append(k); return el; };
  const set = (el, at) => {
    for (const [k, v] of Object.entries(at || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
    }
    return el;
  };
  const h = (tag, at, ...kids) => put(set(document.createElement(tag), at), kids);
  const s = (tag, at, ...kids) => put(set(document.createElementNS(NS, tag), at), kids);

  // ---------- pictograms, drawn as strokes in a 24 box ----------
  const C = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const ICON = {
    person: C(12, 8.6, 3.4) + 'M5.2 19.2c0-3.5 3-5.4 6.8-5.4s6.8 1.9 6.8 5.4',
    company: 'M5 20V4.5h9V20M14 9.5h5V20M3.5 20h17M8 8h3M8 11.5h3M8 15h3M16.5 13h.01M16.5 16.5h.01',
    contract: 'M7 3.5h6.5l4 4v13H7zM13.5 3.5v4h4M9.8 12h4.9M9.8 15.5h4.9',
    expense: 'M6.5 3.5h11v17l-2.75-1.9L12 20.5l-2.75-1.9L6.5 20.5zM9.5 8.5h5M9.5 12h5',
    email: C(12, 12, 3.2) + 'M15.2 8.8v4.3a2.3 2.3 0 0 0 4.6 0V12a7.8 7.8 0 1 0-3.1 6.2',
    log: C(12, 12, 8) + 'M4 12h16M12 4c2.7 2.5 2.7 13.5 0 16M12 4c-2.7 2.5-2.7 13.5 0 16',
    case: 'M3.5 7.5A1.5 1.5 0 0 1 5 6h4l2 2.2h8a1.5 1.5 0 0 1 1.5 1.5v8.3a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z',
    lead: C(12, 12, 7.5) + C(12, 12, 2.2) + 'M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3',
    docs: 'M8.5 3.5H15l4 4V17H8.5zM15 3.5v4h4M5.5 7v13.5h10',
    graph: C(12, 5.6, 2.3) + C(5.6, 18, 2.3) + C(18.4, 18, 2.3) + 'M10.9 7.6 6.7 16M13.1 7.6l4.2 8.4M7.9 18h8.2',
    stats: 'M4 20h16M7.5 20v-6M12 20V5.5M16.5 20v-9.5',
    conduct: 'M2.5 12h4.2l2.6-6.5 4.4 13 2.6-6.5h5.2',
    theory: 'M12 4.5V20M8 20h8M5.5 7.5h13M5.5 7.5 3 13.6a2.7 2.7 0 0 0 5 0zM18.5 7.5 16 13.6a2.7 2.7 0 0 0 5 0z',
    report: 'M5 20.5h14M14.6 4.6l3.8 3.8L9 17.8l-4.3.5.5-4.3z',
    chevron: 'M6 9l6 6 6-6', arrow: 'M5 12h14M13 6l6 6-6 6', check: 'M5 12.5l4.5 4.5L19 7.5', lock: 'M7.5 11V8a4.5 4.5 0 0 1 9 0v3M5.5 11h13v9h-13z', back: 'M19 12H5M11 6l-6 6 6 6',
  };
  const icon = (name, size = 24) => s('svg', { class: 'ic', viewBox: '0 0 24 24', width: size, height: size, 'aria-hidden': 'true' }, s('path', { d: ICON[name] }));
  const mini = (kind, glyph, cls = '') => h('span', { class: `mini k-${kind} ${cls}` }, icon(glyph, cls.includes('s') ? 13 : 16));

  const KIND = {
    person: { name: 'Person', r: 22 }, company: { name: 'Company', r: 22 }, contract: { name: 'Contract', r: 15 }, expense: { name: 'Expense claim', key: 'Expense', r: 15 },
    email: { name: 'Email', r: 18 }, log: { name: 'System log', key: 'Log', r: 18 }, case: { name: 'Case' },
  };
  const TIER = { 1: 'Stops for sign-off', 2: 'Reviewed by a person', 3: 'Automatic, logged' };
  const GATES = STEPS.filter((x) => x.tier === 1).map((x) => x.n);
  const NOTES = STEPS.flatMap((x) => x.notes.map((n, i) => ({ ...n, step: x.n, i })));
  const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));

  // ---------- state ----------
  const st = { step: 1, from: 0, sel: 'case', signed: new Set(), back: new Set(), still: Q.has('still') };
  const cur = () => STEPS[st.step - 1];
  const held = () => cur().tier === 1 && !st.signed.has(st.step);
  const shown = (x) => x.from <= st.step;
  const drawn = (id) => !!byId[id] && id !== 'case' && shown(byId[id]);
  const pad = (n) => String(n).padStart(2, '0');

  /** What the profile shows for an id: an entity on the chart, the case itself, or one of the specialists. */
  function entity(id) {
    if (id.startsWith('agent:')) { const a = AGENTS[id.slice(6)]; return { id, kind: 'agent', glyph: id.slice(6), label: a.name, type: `AI specialist · ${a.mark}`, sub: a.does }; }
    const n = byId[id];
    return { id, kind: n.kind, glyph: n.kind, label: n.label, type: KIND[n.kind].name, sub: n.sub, clear: n.clear };
  }
  const notesFor = (id) => NOTES.filter((n) => n.step <= st.step && (id.startsWith('agent:') ? n.by === id.slice(6) : n.about.includes(id))).sort((a, b) => b.step - a.step || a.i - b.i);

  // ---------- top bar and rail ----------
  function drawTop() {
    $('caseName').textContent = CASE.name;
    $('stepTitle').textContent = `Step ${st.step} · ${cur().name}`;
    if (!$('stepBtn').querySelector('svg')) $('stepBtn').append(icon('chevron', 22));
    $('whoName').textContent = CASE.auditor; $('whoRole').textContent = CASE.auditorRole;
    $('whoMark').textContent = CASE.auditor.split(' ').map((w) => w[0]).join('');
    $('stepMenu').replaceChildren(...STEPS.map((x) => h('button', { class: x.n === st.step ? 'on' : '', onclick: () => { menu(false); go(x.n); } },
      h('span', { class: 'n' }, pad(x.n)), h('span', {}, x.name),
      h('span', { class: 't' + (x.tier === 1 ? ' gate' : '') }, x.tier === 1 ? icon(st.signed.has(x.n) ? 'check' : 'lock', 13) : null, x.tier === 1 ? (st.signed.has(x.n) ? 'Signed' : 'Sign-off') : x.by.map((b) => AGENTS[b].mark).join(' ')))));
  }
  function menu(open) { $('stepMenu').hidden = !open; $('stepBtn').setAttribute('aria-expanded', String(open)); }
  function drawRail() {
    $('rail').replaceChildren(...STEPS.map((x) => h('button', {
      class: [x.n === st.step && 'on', x.n < st.step && 'done', x.tier === 1 && 'gate', st.signed.has(x.n) && 'signed'].filter(Boolean).join(' '),
      'data-tip': `${x.name}${x.tier === 1 ? ' · sign-off' : ''}`, 'aria-label': `Step ${x.n}: ${x.name}`, 'aria-current': x.n === st.step ? 'step' : null, onclick: () => go(x.n),
    }, h('span', {}, String(x.n)))));
  }

  // ---------- the chart ----------
  function drawStrip() {
    const nodes = NODES.filter((n) => drawn(n.id)), links = LINKS.filter(shown);
    const kinds = Object.keys(KIND).filter((k) => nodes.some((n) => n.kind === k));
    $('strip').replaceChildren(
      h('div', { class: 'keys' }, kinds.map((k) => h('span', { class: `key k-${k}` }, h('i', { class: 'dot' }), KIND[k].key || KIND[k].name)),
        h('i', { class: 'sep' }), h('span', { class: 'key' }, h('i', { class: 'ln' }), 'On record'),
        links.some((l) => l.tone === 'soft') ? h('span', { class: 'key' }, h('i', { class: 'ln soft' }), 'Inferred') : null),
      h('span', { class: 'count' }, `${nodes.length} entities · ${links.length} links`));
  }
  function curve(l) { // a straight line, or one bent sideways by l.bend
    const a = byId[l.a], b = byId[l.b], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len, ny = dx / len;
    const k = l.bend || 0, cx = (a.x + b.x) / 2 + nx * k, cy = (a.y + b.y) / 2 + ny * k;
    const mid = { x: (a.x + 2 * cx + b.x) / 4, y: (a.y + 2 * cy + b.y) / 4 };
    if (nx < 0 || (nx === 0 && ny > 0)) { nx = -nx; ny = -ny; } // the label always sits to the right of, or above, its line
    return { d: k ? `M${a.x} ${a.y}Q${cx} ${cy} ${b.x} ${b.y}` : `M${a.x} ${a.y}L${b.x} ${b.y}`, mid, nx, ny };
  }
  function drawChart() {
    const fresh = (x) => !st.still && st.from === st.step - 1 && x.from === st.step;
    const edges = s('g', { class: 'edges' }), labels = s('g', {}), nodes = s('g', { class: 'nodes' });
    for (const l of LINKS.filter(shown)) {
      const c = curve(l), soft = l.tone === 'soft';
      edges.append(s('path', { class: `edge${soft ? ' soft' : ''}${fresh(l) ? ' new' : ''}`, d: c.d, 'data-a': l.a, 'data-b': l.b }));
      if (soft) {
        const side = Math.abs(c.nx) > 0.6;
        labels.append(s('text', { class: 'elab' + (fresh(l) ? ' new' : ''), x: c.mid.x + c.nx * 10, y: c.mid.y + c.ny * 10 + (side ? 4 : 0), 'text-anchor': side ? 'start' : 'middle' }, l.rel));
      }
    }
    for (const n of NODES.filter((x) => drawn(x.id))) {
      const r = KIND[n.kind].r, k = r / 20.5;
      const g = s('g', {
        class: `node k-${n.kind}${n.clear ? ' clear' : ''}${fresh(n) ? ' new' : ''}`, transform: `translate(${n.x} ${n.y})`, 'data-id': n.id, tabindex: 0, role: 'button',
        'aria-label': `${n.label}, ${KIND[n.kind].name}`, onclick: (e) => { e.stopPropagation(); select(n.id); }, onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); select(n.id); } },
      }, s('g', { class: 'pop' },
        s('circle', { class: 'ring', r: r + 8.5 }), s('circle', { class: 'gap', r: r + 4 }), s('circle', { class: 'disc', r }),
        s('path', { class: 'glyph', d: ICON[n.kind], transform: `translate(${-12 * k} ${-12 * k}) scale(${k})` }),
        s('text', { class: 'lab' + (r < 18 ? ' sm' : '') }, n.label)), s('circle', { class: 'hit', r: r + 8 }), s('title', {}, `${n.label} · ${n.sub}`));
      nodes.append(g);
    }
    $('chart').replaceChildren(edges, labels, nodes);
    mark();
  }
  /** Show the selection on the chart: a ring on the entity, its links in full, the rest set back. */
  function mark() {
    const on = drawn(st.sel), svg = $('chart'), edges = svg.querySelector('.edges');
    for (const p of [...svg.querySelectorAll('.edge')]) {
      const hit = on && (p.dataset.a === st.sel || p.dataset.b === st.sel);
      p.classList.toggle('lite', on && !hit); p.classList.toggle('hit', hit);
      if (hit) edges.append(p); // on top of the ones set back
    }
    for (const g of svg.querySelectorAll('.node')) {
      const n = byId[g.dataset.id], r = KIND[n.kind].r, sel = on && n.id === st.sel, small = r < 18;
      g.classList.toggle('sel', sel);
      const out = r + (sel ? 9 : 0);
      g.querySelector('.lab').setAttribute('y', n.lp === 't' ? -(out + (small ? 6 : 9)) : out + (sel ? (small ? 15 : 19) : small ? 13 : 17));
    }
  }

  // ---------- the specialists ----------
  function drawPalette() {
    $('palette').replaceChildren(...Object.entries(AGENTS).map(([id, a]) => h('button', {
      class: [cur().by.includes(id) && 'on', st.sel === 'agent:' + id && 'sel'].filter(Boolean).join(' '), 'aria-label': `${a.name}: ${a.does}`, 'aria-pressed': String(st.sel === 'agent:' + id), onclick: () => select('agent:' + id),
    }, icon(id, 23), h('span', { class: 'tip' }, h('b', {}, `${a.mark} · ${a.name}${cur().by.includes(id) ? ' · working now' : ''}`), h('span', {}, a.does)))));
  }

  // ---------- now ----------
  function drawNow() {
    const x = cur(), stop = x.tier === 1, isHeld = held(), last = st.step === STEPS.length;
    const state = !stop ? h('span', { class: 'state' }, TIER[x.tier])
      : isHeld ? h('span', { class: 'state' }, icon('lock', 13), st.back.has(st.step) ? 'Sent back · still held' : 'Held for sign-off')
        : h('span', { class: 'state ok' }, icon('check', 13), `Signed · ${CASE.auditor}`);
    const btns = isHeld
      ? [h('button', { class: 'btn ghost', onclick: sendBack }, 'Send back'), h('button', { class: 'btn hot', id: 'sign', onclick: sign }, x.ask)]
      : [st.step > 1 ? h('button', { class: 'btn ghost', 'aria-label': 'Previous step', onclick: () => go(st.step - 1) }, icon('back', 17)) : null,
        h('button', { class: 'btn go', onclick: next }, last ? 'Start over' : 'Next step', last ? null : icon('arrow', 17))];
    const el = $('now');
    el.className = 'now' + (isHeld ? ' held' : '');
    el.replaceChildren(
      h('div', { class: 'num' }, pad(x.n)),
      h('div', {}, h('h2', {}, x.name, h('span', { class: 'by' }, x.by.map((b) => h('span', {}, mini('agent', b, 's'), AGENTS[b].name)))), h('p', {}, x.lede)),
      h('div', { class: 'ctl' }, state, h('div', { class: 'btns' }, btns)));
  }

  // ---------- the profile ----------
  function noteEl(n, card) {
    const a = AGENTS[n.by];
    return h('article', { class: 'note ' + (card ? 'card' : 'row') },
      card ? h('div', { class: 'by' }, mini('agent', n.by), a.name, h('small', {}, `${a.mark} · Step ${n.step}`)) : null,
      h('h4', {}, n.title), h('p', {}, n.text),
      h('div', { class: 'src' }, `Source: ${n.source}`, card ? null : h('b', {}, ` · ${a.name}, step ${n.step}`)),
      h('div', { class: 'tags' }, n.tags.map((t) => h('span', { class: 'tag' + (RISK.includes(t) ? ' hot' : '') }, t))));
  }
  function drawProfile() {
    const e = entity(st.sel), notes = notesFor(st.sel), fresh = notes.filter((n) => n.step === st.step), old = notes.filter((n) => n.step !== st.step);
    const onChart = drawn(st.sel);
    const links = onChart ? LINKS.filter(shown).filter((l) => l.a === st.sel || l.b === st.sel).map((l) => ({ other: byId[l.a === st.sel ? l.b : l.a], rel: l.rel, soft: l.tone === 'soft' })) : [];
    const body = h('div', { class: 'pbody' },
      fresh.length ? [h('h3', {}, 'New at this step'), fresh.map((n) => noteEl(n, true))] : null,
      old.length ? [h('h3', {}, fresh.length ? 'Earlier on file' : 'On file', h('span', {}, String(old.length))), old.map((n) => noteEl(n, false))] : null,
      !notes.length ? [h('h3', {}, 'On file'), h('p', { class: 'none' }, 'Nothing on file yet. Findings appear here as the specialists work.')] : null,
      links.length ? [h('h3', {}, 'Links', h('span', {}, String(links.length))), h('div', { class: 'links' }, links.map((l) => h('button', { onclick: () => select(l.other.id) },
        mini(l.other.kind, l.other.kind, l.other.clear ? 'clear' : ''), h('span', { class: 'what' }, l.other.label, h('small', {}, l.other.sub)), h('span', { class: 'rel' + (l.soft ? ' soft' : '') }, l.rel))))] : null,
      st.sel === 'case' ? [h('h3', {}, 'Specialists on this case', h('span', {}, '7')), h('div', { class: 'links' }, Object.entries(AGENTS).map(([id, a]) => h('button', { onclick: () => select('agent:' + id) },
        mini('agent', id), h('span', { class: 'what' }, a.name, h('small', {}, a.does)), h('span', { class: 'rel' }, a.mark))))] : null);
    $('profile').replaceChildren(
      h('header', { class: 'phead' },
        h('div', { class: `avatar k-${e.kind}${onChart ? '' : ' plain'}${e.clear ? ' clear' : ''}` }, h('div', { class: 'gap' }, h('div', { class: 'disc' }, icon(e.glyph, 40)))),
        h('div', {}, h('h1', {}, e.label), h('div', { class: 'type' }, e.type), h('div', { class: 'sub' }, st.sel === 'case' ? `${CASE.subject} · ${CASE.matter}` : e.sub))),
      body);
  }

  // ---------- moving through the case ----------
  function draw() { drawTop(); drawRail(); drawStrip(); drawChart(); drawPalette(); drawNow(); drawProfile(); }
  function select(id) { st.sel = id; mark(); drawPalette(); drawProfile(); }
  function nudge() { const el = $('now'); el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); const b = $('sign'); if (b) b.focus({ preventScroll: true }); }
  function go(n) {
    n = Math.max(1, Math.min(STEPS.length, n));
    const stop = GATES.find((g) => g < n && !st.signed.has(g)); // nothing passes a stop that has not been signed
    if (stop != null) n = stop;
    if (n !== st.step) { st.from = st.step; st.step = n; st.sel = cur().select; draw(); url(); }
    if (stop != null) nudge();
  }
  function next() { if (held()) return nudge(); if (st.step === STEPS.length) { st.signed.clear(); st.back.clear(); st.from = 0; st.step = 1; st.sel = cur().select; draw(); url(); return; } go(st.step + 1); }
  function sign() { if (!held()) return; st.signed.add(st.step); st.back.delete(st.step); drawTop(); drawRail(); drawNow(); }
  function sendBack() { if (!held()) return; st.back.add(st.step); drawNow(); }
  function url() { const q = new URLSearchParams(); q.set('step', st.step); if (st.still) q.set('still', '1'); history.replaceState(null, '', '?' + q); }

  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const onButton = e.target instanceof Element && e.target.closest('button, [role="button"]');
    if (e.key === 'Escape') return menu(false);
    if (e.key === 'ArrowRight' || (e.key === ' ' && !onButton)) { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(st.step - 1); }
    else if ((e.key === 'a' || e.key === 'A' || (e.key === 'Enter' && !onButton)) && held()) { e.preventDefault(); sign(); }
  });
  $('stepBtn').addEventListener('click', (e) => { e.stopPropagation(); menu($('stepMenu').hidden); });
  addEventListener('click', (e) => { if (!$('stepMenu').hidden && !e.target.closest('.menu')) menu(false); });
  $('chart').addEventListener('click', () => select(cur().select)); // a click on empty canvas goes back to what this step is about

  // ---------- start ----------
  const first = Math.max(1, Math.min(STEPS.length, parseInt(Q.get('step'), 10) || 1));
  for (const g of GATES) if (g < first || (g === first && Q.has('signed'))) st.signed.add(g);
  st.step = first; st.from = first; st.sel = cur().select;
  const want = Q.get('sel');
  if (want && (drawn(want) || want === 'case' || AGENTS[want.replace('agent:', '')])) st.sel = want;
  if (st.still) document.body.classList.add('still');
  draw();
  window.__mt = { go, next, sign, select, state: st };
})();
