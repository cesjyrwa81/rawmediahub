(() => {
  const isImg = e => e.composedPath().some(n => n.tagName === 'IMG' || n.tagName === 'IMAGE-SLOT' || n.tagName === 'PICTURE' || (n.nodeType === 1 && n.style && n.style.backgroundImage && n.style.backgroundImage !== 'none'));
  document.addEventListener('contextmenu', e => { if (isImg(e)) e.preventDefault(); }, true);
  document.addEventListener('dragstart', e => { if (isImg(e)) e.preventDefault(); }, true);
  const css = 'img,image-slot{-webkit-user-drag:none;user-drag:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}';
  const add = root => { const s = document.createElement('style'); s.textContent = css; root.appendChild(s); };
  add(document.head);
  const patch = () => document.querySelectorAll('image-slot').forEach(el => { if (el.shadowRoot && !el.shadowRoot.__rmhP) { el.shadowRoot.__rmhP = 1; add(el.shadowRoot); el.shadowRoot.querySelectorAll('img').forEach(i => i.draggable = false); } });
  new MutationObserver(patch).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(patch, 1500);
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') e.preventDefault(); });
})();
