(function (window, document) {
  'use strict';

  var CHEVRON_SVG =
    '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round" focusable="false" aria-hidden="true">' +
    '<path d="M6 3.5L10.5 8L6 12.5"></path>' +
    '</svg>';

  var idCounter = 0;

  function directChildByClass(parent, className) {
    var children = parent.children;
    for (var i = 0; i < children.length; i++) {
      if (children[i].classList && children[i].classList.contains(className)) {
        return children[i];
      }
    }
    return null;
  }

  function revealLazyImages(container) {
    var lazyImgs = container.querySelectorAll('img[lazyload]');
    for (var i = 0; i < lazyImgs.length; i++) {
      lazyImgs[i].removeAttribute('srcset');
      lazyImgs[i].removeAttribute('lazyload');
    }
  }

  function computeDuration(inner) {
    var height = inner ? inner.scrollHeight : 0;
    var ms = Math.round(Math.min(420, Math.max(250, 220 + Math.sqrt(Math.max(0, height)) * 5)));
    return ms + 'ms';
  }

  function enhanceSpoiler(panel) {
    if (!panel || panel.dataset.spoilerEnhanced === '1') {
      return;
    }

    var title = directChildByClass(panel, 'spoiler-title');
    var content = directChildByClass(panel, 'spoiler-content');
    if (!title || !content) {
      return;
    }

    panel.dataset.spoilerEnhanced = '1';

    // Remove any legacy inline onclick handler from hexo-sliding-spoiler
    title.onclick = null;

    // Build header layout: [chevron badge] [title text]
    if (!directChildByClass(title, 'spoiler-chevron')) {
      var titleFrag = document.createDocumentFragment();
      while (title.firstChild) {
        titleFrag.appendChild(title.firstChild);
      }
      // Trim leading/trailing pure whitespace text nodes from Hexo tag indentation
      while (titleFrag.firstChild && titleFrag.firstChild.nodeType === 3 && !titleFrag.firstChild.nodeValue.trim()) {
        titleFrag.removeChild(titleFrag.firstChild);
      }
      while (titleFrag.lastChild && titleFrag.lastChild.nodeType === 3 && !titleFrag.lastChild.nodeValue.trim()) {
        titleFrag.removeChild(titleFrag.lastChild);
      }
      if (titleFrag.firstChild && titleFrag.firstChild.nodeType === 3) {
        titleFrag.firstChild.nodeValue = titleFrag.firstChild.nodeValue.replace(/^\s+/, '');
      }
      if (titleFrag.lastChild && titleFrag.lastChild.nodeType === 3) {
        titleFrag.lastChild.nodeValue = titleFrag.lastChild.nodeValue.replace(/\s+$/, '');
      }

      var chevron = document.createElement('span');
      chevron.className = 'spoiler-chevron';
      chevron.setAttribute('aria-hidden', 'true');
      chevron.innerHTML = CHEVRON_SVG;

      var textWrap = document.createElement('span');
      textWrap.className = 'spoiler-title-text';
      textWrap.appendChild(titleFrag);

      title.appendChild(chevron);
      title.appendChild(textWrap);
    }

    // Wrap .spoiler-content in .spoiler-body (grid) and its children in .spoiler-inner (padding/fade)
    // Moving existing DOM nodes preserves ClipboardJS, Fancybox, KaTeX, and nested spoiler state.
    var body = directChildByClass(panel, 'spoiler-body');
    var inner;
    if (!body) {
      body = document.createElement('div');
      body.className = 'spoiler-body';

      inner = document.createElement('div');
      inner.className = 'spoiler-inner';

      var contentFrag = document.createDocumentFragment();
      while (content.firstChild) {
        contentFrag.appendChild(content.firstChild);
      }
      inner.appendChild(contentFrag);
      content.appendChild(inner);

      panel.insertBefore(body, content);
      body.appendChild(content);
    } else {
      inner = content.querySelector(':scope > .spoiler-inner') || content;
    }

    // Normalize initial state
    var isExpanded = panel.classList.contains('expanded') && !panel.classList.contains('collapsed');
    panel.classList.toggle('expanded', isExpanded);
    panel.classList.toggle('collapsed', !isExpanded);

    // Accessibility attributes
    var bodyId = body.id || ('spoiler-body-' + (++idCounter));
    body.id = bodyId;
    body.setAttribute('aria-hidden', isExpanded ? 'false' : 'true');

    title.setAttribute('role', 'button');
    title.setAttribute('tabindex', '0');
    title.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
    title.setAttribute('aria-controls', bodyId);

    if (isExpanded) {
      revealLazyImages(inner);
    }

    function toggle(event) {
      if (event) {
        event.stopPropagation();
      }

      var expanding = !panel.classList.contains('expanded');
      body.style.setProperty('--spoiler-duration', computeDuration(inner));

      if (expanding) {
        revealLazyImages(inner);
      }

      panel.classList.toggle('expanded', expanding);
      panel.classList.toggle('collapsed', !expanding);
      title.setAttribute('aria-expanded', expanding ? 'true' : 'false');
      body.setAttribute('aria-hidden', expanding ? 'false' : 'true');
    }

    title.addEventListener('click', function (event) {
      // Allow interactive links inside a spoiler title to navigate normally
      if (event.target && event.target.closest && event.target.closest('a')) {
        return;
      }
      toggle(event);
    });

    title.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
        event.preventDefault();
        toggle(event);
      }
    });
  }

  function initAllSpoilers() {
    var panels = document.querySelectorAll('.spoiler');
    for (var i = 0; i < panels.length; i++) {
      enhanceSpoiler(panels[i]);
    }
  }

  window.initAllSpoilers = initAllSpoilers;
  initAllSpoilers();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllSpoilers);
  }
})(window, document);
