// ==UserScript==
// @updateURL       https://browser-userscripts.spacebarlabs.com/healthchecks-io-linkify-log-body.user.js
// @name         Healthchecks.io: Linkify log body
// @match        https://healthchecks.io/*
// @match        https://www.healthchecks.io/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const selector = '#ping-details-body pre';
  const urlPattern = /https?:\/\/[^\s<>"']+/g;

  function linkify(pre) {
    const walker = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
    const textNodes = [];

    while (walker.nextNode()) {
      if (!walker.currentNode.parentElement.closest('a')) {
        textNodes.push(walker.currentNode);
      }
    }

    for (const node of textNodes) {
      const text = node.nodeValue;
      urlPattern.lastIndex = 0;

      let match;
      let lastIndex = 0;
      const fragment = document.createDocumentFragment();
      let changed = false;

      while ((match = urlPattern.exec(text)) !== null) {
        changed = true;
        fragment.append(document.createTextNode(text.slice(lastIndex, match.index)));

        // Keep common trailing punctuation outside the link.
        const rawUrl = match[0];
        const url = rawUrl.replace(/[.,!?;:)]+$/, '');
        const trailing = rawUrl.slice(url.length);

        const link = document.createElement('a');
        link.href = url;
        link.textContent = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';

        fragment.append(link, document.createTextNode(trailing));
        lastIndex = match.index + rawUrl.length;
      }

      if (changed) {
        fragment.append(document.createTextNode(text.slice(lastIndex)));
        node.replaceWith(fragment);
      }
    }
  }

  function scan(root = document) {
    if (root instanceof Element && root.matches(selector)) linkify(root);
    root.querySelectorAll?.(selector).forEach(linkify);
  }

  scan();

  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType === Node.ELEMENT_NODE) scan(node);
      }
      if (record.target.nodeType === Node.ELEMENT_NODE) scan(record.target);
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
