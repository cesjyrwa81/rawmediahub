(() => {
  const key = 'rmh-arrange:' + location.pathname.split('/').pop();
  let sec, cells = [], tray;
  const load = () => { try { return JSON.parse(localStorage.getItem(key)) || null; } catch (e) { return null; } };
  const save = st => localStorage.setItem(key, JSON.stringify(st));
  const idOf = c => c.querySelector('image-slot').id;
  const ratio = c => parseFloat(c.style.flex) || 1;
  const btn = (txt, title, fn) => { const b = document.createElement('button'); b.textContent = txt; b.title = title;
    b.style.cssText = 'all:unset;cursor:pointer;width:30px;height:30px;display:grid;place-items:center;background:#201e1d;color:#f3f2f2;font:600 14px/1 Archivo,system-ui,sans-serif';
    b.onmouseenter = () => b.style.background = '#ec3013'; b.onmouseleave = () => b.style.background = '#201e1d';
    b.onclick = e => { e.stopPropagation(); e.preventDefault(); fn(); }; return b; };
  function state() { const st = load(); const all = cells.map(idOf);
    if (!st) return { order: all, removed: [] };
    const order = st.order.filter(i => all.includes(i)); all.forEach(i => { if (!order.includes(i) && !st.removed.includes(i)) order.push(i); });
    return { order, removed: st.removed.filter(i => all.includes(i)) }; }
  function render() {
    const st = state(), byId = Object.fromEntries(cells.map(c => [idOf(c), c]));
    sec.querySelectorAll('[data-r="jrow"]').forEach(r => r.remove());
    const rows = []; let cur = [], sum = 0;
    st.order.forEach(id => { const c = byId[id], r = ratio(c); if (c.hasAttribute('data-solo')) { if (cur.length) rows.push(cur); rows.push([c]); cur = []; sum = 0; return; } if (cur.length && (sum + r > 3.3 || cur.length === 3)) { rows.push(cur); cur = []; sum = 0; } cur.push(c); sum += r; });
    if (cur.length) rows.push(cur);
    rows.forEach(r => { const row = document.createElement('div'); row.setAttribute('data-r', 'jrow'); row.style.cssText = 'display:flex;gap:24px';
      r.forEach(c => { c.style.maxWidth = (r.length === 1 && ratio(c) < 1) ? 'calc((100% - 48px) / 3)' : ''; row.appendChild(c); }); sec.insertBefore(row, tray); });
    cells.forEach(c => c.querySelector('.rmh-ctl').style.display = '');
    st.order.forEach((id, k) => { const ctl = byId[id].querySelector('.rmh-ctl'); ctl.querySelector('.n').textContent = k + 1; });
    cells.forEach(c => { const sl = c.querySelector('image-slot'); const src = sl.getAttribute('src'); sl.removeAttribute('src'); requestAnimationFrame(() => sl.setAttribute('src', src)); });
    tray.querySelector('.list').innerHTML = '';
    st.removed.forEach(id => { const src = byId[id].querySelector('image-slot').getAttribute('src');
      const t = document.createElement('div'); t.style.cssText = 'position:relative;width:96px;height:96px;background:#ddd url(' + src + ') center/cover';
      const b = btn('↺', 'Restore', () => { const s = state(); s.removed = s.removed.filter(x => x !== id); s.order.push(id); save(s); render(); });
      b.style.position = 'absolute'; b.style.top = '4px'; b.style.right = '4px'; t.appendChild(b); tray.querySelector('.list').appendChild(t); });
    tray.style.display = st.removed.length ? 'flex' : 'none';
    tray.querySelector('.count').textContent = 'Removed (' + st.removed.length + ') — click ↺ to restore';
  }
  function move(id, d) { const s = state(), i = s.order.indexOf(id), j = i + d; if (j < 0 || j >= s.order.length) return; [s.order[i], s.order[j]] = [s.order[j], s.order[i]]; save(s); render(); }
  function init() {
    const rows = [...document.querySelectorAll('[data-r="jrow"]')]; if (!rows.length) return;
    sec = rows[0].parentElement; cells = rows.flatMap(r => [...r.children]).filter(c => c.querySelector('image-slot'));
    tray = document.createElement('div'); tray.style.cssText = 'display:none;flex-direction:column;gap:12px;padding-top:24px;border-top:2px dashed #b9b6b4';
    tray.innerHTML = '<span class="count" style="font:600 12px/1 Archivo,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase"></span><div class="list" style="display:flex;flex-wrap:wrap;gap:12px"></div>';
    sec.appendChild(tray);
    cells.forEach(c => { const id = idOf(c); c.style.position = 'relative';
      const ctl = document.createElement('div'); ctl.className = 'rmh-ctl';
      ctl.style.cssText = 'position:absolute;left:8px;top:8px;z-index:20;display:flex;gap:2px;opacity:0;transition:opacity .15s';
      const n = document.createElement('span'); n.className = 'n'; n.style.cssText = 'min-width:30px;height:30px;display:grid;place-items:center;background:#f3f2f2;color:#201e1d;font:700 13px/1 Archivo,system-ui,sans-serif';
      ctl.append(n, btn('←', 'Move earlier', () => move(id, -1)), btn('→', 'Move later', () => move(id, 1)),
        btn('×', 'Remove from gallery', () => { const s = state(); s.order = s.order.filter(x => x !== id); s.removed.push(id); save(s); render(); }));
      c.appendChild(ctl); c.addEventListener('mouseenter', () => ctl.style.opacity = 1); c.addEventListener('mouseleave', () => ctl.style.opacity = 0); });
    const st = state(); if (st.removed.length || st.order.join() !== cells.map(idOf).join()) render(); else st.order.forEach((id, k) => cells.find(c => idOf(c) === id).querySelector('.rmh-ctl .n').textContent = k + 1);
  }
  const wait = setInterval(() => { if (document.querySelector('[data-r="jrow"] image-slot')) { clearInterval(wait); setTimeout(init, 300); } }, 200);
})();
