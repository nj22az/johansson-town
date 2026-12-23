/* Presentation aliases for the public Town. Save fields, game keys, URLs,
   model names, input values, and data attributes remain untouched. */
(() => {
  'use strict';
  const original = /(^|[^\p{L}\p{M}\p{N}_./\\-])(Thuận|Thuan|Ruta|THUẬN|THUAN|RUTA)(?![\p{L}\p{M}\p{N}_/\\-]|\.[\p{L}\p{N}])/gu;
  const aliases = Object.freeze({Ruta:'Elisabeth',RUTA:'ELISABETH',THUẬN:'SUE',THUAN:'SUE'});
  const display = text => typeof text === 'string'
    ? text.replace(original, (_matched, prefix, name) => prefix + (aliases[name] || 'Sue'))
    : text;
  Object.defineProperty(window, 'JOHANSSON_PUBLIC_NAME', {value:display});

  // Existing meshes draw resident nameplates and shop notices with a 2D
  // canvas. Mirror the text in measurement and painting so labels still fit.
  const surfaces = new Set([window.CanvasRenderingContext2D?.prototype, window.OffscreenCanvasRenderingContext2D?.prototype]);
  for (const surface of surfaces) {
    if (!surface) continue;
    for (const key of ['measureText', 'fillText', 'strokeText']) {
      const own = Object.getOwnPropertyDescriptor(surface, key);
      if (typeof own?.value !== 'function' || !own.writable) continue;
      const draw = own.value;
      Object.defineProperty(surface, key, {...own, value: function(text, ...args) {
        return draw.call(this, display(text), ...args);
      }});
    }
  }

  // Existing modules put prose and accessibility labels into the interface
  // asynchronously. Observe only rendered UI, never script/style data,
  // user-editable fields, links, data attributes, or authored file paths.
  const attributeNames = ['alt', 'aria-label', 'aria-description', 'title', 'placeholder'];
  const excluded = 'script,style,noscript,template,code,pre,textarea,input,select,[contenteditable="true"],[data-public-name-literal]';
  const inUi = node => {
    const element = node.nodeType === 1 ? node : node.parentElement;
    return !!element && !element.closest(excluded);
  };
  function textNode(node) {
    const next = display(node.data);
    if (node.data !== next && inUi(node)) node.data = next;
  }
  function attributes(element, names = attributeNames) {
    if (!inUi(element)) return;
    for (const name of names) {
      const old = element.getAttribute(name);
      const next = display(old);
      if (old !== next) element.setAttribute(name, next);
    }
  }
  function subtree(node) {
    if (node.nodeType === 3) { textNode(node); return; }
    if (node.nodeType !== 1 || !inUi(node)) return;
    attributes(node);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: candidate => inUi(candidate) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
    });
    let candidate;
    while ((candidate = walker.nextNode())) {
      if (candidate.nodeType === 3) textNode(candidate);
      else attributes(candidate);
    }
  }
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') textNode(record.target);
      else if (record.type === 'attributes') attributes(record.target, [record.attributeName]);
      else for (const node of record.addedNodes) subtree(node);
    }
  }).observe(document.body, {
    subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: attributeNames,
  });
  subtree(document.body);
})();
