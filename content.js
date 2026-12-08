// ─── WORD ALERT — CONTENT SCRIPT v3 ──────────────────────────────────────────
(function () {
  'use strict';

  if (window.__wordAlertLoaded) return;
  window.__wordAlertLoaded = true;

  let mappings     = [];
  let settings     = {};
  let enabled      = true;
  let mode         = 'auto';
  let observer     = null;
  let scanDebounce = null;
  let shownAlerts  = new Set();

  // ─── BOOTSTRAP ──────────────────────────────────────────────────────────────
  chrome.storage.local.get(
    ['wordMappings','mode','enabled','position','duration',
     'highlightColor','rainbowMode','sound','caseSensitive'],
    (data) => {
      mappings = data.wordMappings || [];
      mode     = data.mode         || 'auto';
      enabled  = data.enabled      !== false;
      settings = {
        position:       data.position       || 'top-right',
        duration:       data.duration       != null ? data.duration : 5,
        highlightColor: data.highlightColor || 'rgba(108,99,255,0.35)',
        rainbowMode:    !!data.rainbowMode,
        sound:          !!data.sound,
        caseSensitive:  !!data.caseSensitive,
      };
      injectStyles();
      if (enabled && mode === 'auto') { initialScan(); startObserver(); }
    }
  );

  // ─── MESSAGES ───────────────────────────────────────────────────────────────
  chrome.runtime.onMessage.addListener((msg) => {
    switch (msg.action) {
      case 'updateMappings':
        mappings = msg.mappings || [];
        shownAlerts.clear();
        if (enabled && mode === 'auto') { stopObserver(); initialScan(); startObserver(); }
        break;
      case 'updateSettings':
        settings = { ...settings, ...msg.settings };
        break;
      case 'setEnabled':
        enabled = msg.enabled;
        if (enabled && mode === 'auto') { initialScan(); startObserver(); }
        else stopObserver();
        break;
      case 'setMode':
        mode = msg.mode;
        if (enabled && mode === 'auto') { shownAlerts.clear(); initialScan(); startObserver(); }
        else stopObserver();
        break;
      case 'scanNow':
        shownAlerts.clear();
        initialScan();
        break;
    }
  });

  // ─── SCAN ───────────────────────────────────────────────────────────────────
  function initialScan() {
    if (!enabled || !mappings.length) return;
    const text  = getPageText();
    const found = findMatches(text);
    if (found.length) { found.forEach(m => triggerAlert(m)); highlightAll(found); }
  }

  function getPageText() {
    const skip = new Set(['SCRIPT','STYLE','NOSCRIPT','IFRAME']);
    let text = '';
    const walker = document.createTreeWalker(
      document.body, NodeFilter.SHOW_TEXT,
      { acceptNode(node) {
          let el = node.parentElement;
          while (el) {
            if (skip.has(el.tagName) || el.id === 'word-alert-container')
              return NodeFilter.FILTER_REJECT;
            el = el.parentElement;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );
    let n;
    while ((n = walker.nextNode())) text += ' ' + n.nodeValue;
    return text;
  }

  function findMatches(text) {
    if (!mappings.length) return [];
    const found = [];
    const flags = settings.caseSensitive ? '' : 'i';
    mappings.forEach(m => {
      const key = m.word + '::' + m.msg;
      if (shownAlerts.has(key)) return;
      try {
        const e  = m.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp('\\b' + e + '\\b', flags);
        if (re.test(text)) { found.push(m); shownAlerts.add(key); }
      } catch(_) {
        const h = settings.caseSensitive ? text     : text.toLowerCase();
        const n = settings.caseSensitive ? m.word   : m.word.toLowerCase();
        if (h.includes(n)) { found.push(m); shownAlerts.add(key); }
      }
    });
    return found;
  }

  // ─── HIGHLIGHT ──────────────────────────────────────────────────────────────
  function highlightAll(matches) {
    if (!matches.length) return;

    const flags = settings.caseSensitive ? 'g' : 'gi';
    const skip  = new Set(['SCRIPT','STYLE','NOSCRIPT','IFRAME','INPUT','TEXTAREA']);

    const walker = document.createTreeWalker(
      document.body, NodeFilter.SHOW_TEXT,
      { acceptNode(node) {
          let el = node.parentElement;
          while (el) {
            if (skip.has(el.tagName) || el.id === 'word-alert-container')
              return NodeFilter.FILTER_REJECT;
            el = el.parentElement;
          }
          return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        }
      }
    );

    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);

    nodes.forEach(textNode => {
      let html    = esc(textNode.nodeValue);
      let changed = false;

      matches.forEach(m => {
        // Modo arco-íris: anima hue-rotate 0→360 continuamente = arco-íris real
        // Modo normal: usa a cor RGB configurada com pulso simples
        const markStyle = settings.rainbowMode
          ? 'border-radius:3px;padding:0 2px;animation:waRainbow 2s linear infinite;'
          : `background:${settings.highlightColor || 'rgba(108,99,255,0.35)'};border-radius:3px;padding:0 2px;animation:waPulse 1.5s ease-in-out 3;`;

        try {
          const e  = m.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const re = new RegExp('(' + e + ')', flags);
          if (re.test(html)) {
            html    = html.replace(re, `<mark class="word-alert-hl" style="${markStyle}">$1</mark>`);
            changed = true;
          }
        } catch(_) {}
      });

      if (changed) {
        const span = document.createElement('span');
        span.innerHTML = html;
        textNode.parentNode.replaceChild(span, textNode);
      }
    });
  }

  // ─── ALERT POPUP ────────────────────────────────────────────────────────────
  function triggerAlert(mapping) {
    ensureContainer();
    showAlert(mapping.word, mapping.msg);
    if (settings.sound) playBeep();
  }

  function ensureContainer() {
    if (document.getElementById('word-alert-container')) return;
    const c = document.createElement('div');
    c.id = 'word-alert-container';
    Object.assign(c.style, {
      position:'fixed', zIndex:'2147483647',
      display:'flex', flexDirection:'column', gap:'10px',
      maxWidth:'320px', pointerEvents:'none',
    });
    const pos = settings.position || 'top-right';
    const posMap = {
      'top-right':    { top:'16px',    right:'16px'  },
      'top-left':     { top:'16px',    left:'16px'   },
      'bottom-right': { bottom:'16px', right:'16px'  },
      'bottom-left':  { bottom:'16px', left:'16px'   },
      'center':       { top:'50%', left:'50%', transform:'translate(-50%,-50%)' },
    };
    Object.assign(c.style, posMap[pos] || posMap['top-right']);
    document.body.appendChild(c);
  }

  function showAlert(word, msg) {
    const container = document.getElementById('word-alert-container');
    const el = document.createElement('div');
    el.className = 'word-alert-popup';
    el.style.pointerEvents = 'all';
    const hasMsg = msg && msg.trim();
    el.innerHTML =
      '<div class="wa-header">' +
        '<span class="wa-icon">🔔</span>' +
        '<span class="wa-title">Word Alert</span>' +
        '<button class="wa-close">×</button>' +
      '</div>' +
      '<div class="wa-body">' +
        '<div class="wa-found">Encontrado: <strong class="wa-word">' + esc(word) + '</strong></div>' +
        (hasMsg ? '<div class="wa-message">' + esc(msg) + '</div>' : '') +
      '</div>' +
      '<div class="wa-brand">@Rafonts_</div>';

    el.querySelector('.wa-close').addEventListener('click', () => {
      el.classList.add('wa-hide');
      setTimeout(() => el.remove(), 300);
    });
    container.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('wa-show')));

    const dur = settings.duration != null ? settings.duration : 5;
    if (dur > 0) {
      setTimeout(() => {
        if (el.isConnected) {
          el.classList.add('wa-hide');
          setTimeout(() => { if (el.isConnected) el.remove(); }, 300);
        }
      }, dur * 1000);
    }
  }

  // ─── OBSERVER ───────────────────────────────────────────────────────────────
  function startObserver() {
    if (observer) return;
    observer = new MutationObserver(() => {
      clearTimeout(scanDebounce);
      scanDebounce = setTimeout(() => {
        const found = findMatches(getPageText());
        if (found.length) { found.forEach(m => triggerAlert(m)); highlightAll(found); }
      }, 800);
    });
    observer.observe(document.body, { childList:true, subtree:true, characterData:true });
  }

  function stopObserver() {
    if (observer) { observer.disconnect(); observer = null; }
  }

  // ─── SOUND ──────────────────────────────────────────────────────────────────
  function playBeep() {
    try {
      const ctx  = new (window.AudioContext || window.webkitAudioContext)();
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.4);
    } catch(_) {}
  }

  // ─── STYLES ─────────────────────────────────────────────────────────────────
  function injectStyles() {
    if (document.getElementById('word-alert-styles')) return;
    const style = document.createElement('style');
    style.id = 'word-alert-styles';
    // waRainbow: anima hue-rotate de 0 a 360 graus em loop
    // O mark tem uma cor base sólida (vermelho) e o filtro hue-rotate
    // faz ela percorrer todo o espectro — vermelho→laranja→amarelo→verde→azul→violeta→volta
    style.textContent = [
      '@keyframes waSlideIn{from{opacity:0;transform:translateX(20px) scale(.96)}to{opacity:1;transform:translateX(0) scale(1)}}',
      '@keyframes waSlideOut{from{opacity:1;transform:translateX(0) scale(1)}to{opacity:0;transform:translateX(20px) scale(.96)}}',
      '@keyframes waPulse{0%,100%{opacity:1}50%{opacity:0.35}}',
      '@keyframes waRainbow{0%{background:rgba(255,50,50,0.55);filter:hue-rotate(0deg)}100%{background:rgba(255,50,50,0.55);filter:hue-rotate(360deg)}}',
      '.word-alert-popup{background:linear-gradient(135deg,#1a1a2e,#16213e);border:1px solid #2a2a4a;border-left:3px solid #6c63ff;border-radius:10px;box-shadow:0 8px 32px rgba(0,0,0,.6);font-family:"Segoe UI",Arial,sans-serif;font-size:13px;color:#e0e0e0;min-width:240px;max-width:320px;overflow:hidden;opacity:0;transform:translateX(20px) scale(.96);transition:opacity .3s ease,transform .3s ease}',
      '.word-alert-popup.wa-show{animation:waSlideIn .3s ease forwards}',
      '.word-alert-popup.wa-hide{animation:waSlideOut .3s ease forwards}',
      '.wa-header{display:flex;align-items:center;gap:6px;padding:8px 10px 6px;border-bottom:1px solid #2a2a4a;background:rgba(108,99,255,.1)}',
      '.wa-icon{font-size:14px}',
      '.wa-title{font-size:11px;font-weight:700;color:#b0aaff;flex:1;letter-spacing:.5px}',
      '.wa-close{background:none;border:none;color:#888;cursor:pointer;font-size:16px;line-height:1;padding:0 2px}',
      '.wa-close:hover{color:#e06060}',
      '.wa-body{padding:10px 12px}',
      '.wa-found{font-size:12px;color:#ccc;margin-bottom:4px}',
      '.wa-word{color:#b0aaff}',
      '.wa-message{background:rgba(108,99,255,.18);border:1px solid #4a4a8a;border-radius:6px;padding:7px 10px;font-size:13px;font-weight:700;color:#fff;margin-top:6px;line-height:1.4}',
      '.wa-brand{font-size:9px;color:#555;text-align:right;padding:2px 10px 4px}',
      'mark.word-alert-hl{display:inline}',
    ].join('');
    document.head.appendChild(style);
  }

  // ─── UTIL ───────────────────────────────────────────────────────────────────
  function esc(str) {
    return String(str)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

})();
