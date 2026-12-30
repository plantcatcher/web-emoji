/* Emoji小捕手 — client-side interactions (copy, search, favorites, skin tones). */
(function () {
  'use strict';
  var cfgEl = document.getElementById('app-config');
  if (!cfgEl) return;
  var cfg;
  try { cfg = JSON.parse(cfgEl.textContent); } catch (e) { return; }
  var T = cfg.t || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var tpl = function (s, vars) {
    return String(s == null ? '' : s).replace(/\{(\w+)\}/g, function (m, k) {
      return vars && vars[k] !== undefined ? String(vars[k]) : m;
    });
  };
  var fmtNum = function (n) { try { return new Intl.NumberFormat(cfg.locale).format(n); } catch (e) { return String(n); } };

  /* ---------- storage ---------- */
  var mem = {};
  var store = {
    get: function (k, fallback) {
      try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; }
      catch (e) { return k in mem ? mem[k] : fallback; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; }
    },
  };
  function readList(key) { var l = store.get(key, []); return Array.isArray(l) ? l.filter(function (x) { return x && x.e && x.s; }) : []; }

  /* ---------- clipboard & toast ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2000);
  }

  /* ---------- dynamic cards (recent / favorites / search results) ---------- */
  var ARROW_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M9 7h8v8"/></svg>';

  function makeCard(item) {
    var li = document.createElement('li');
    li.className = 'emoji-card';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'emoji-copy emoji-selectable';
    btn.dataset.copy = item.e;
    btn.dataset.emoji = item.e;
    btn.dataset.slug = item.s;
    btn.dataset.label = item.l || '';
    btn.setAttribute('aria-label', tpl(T.copyAria, { label: item.l || '' }));
    var g = document.createElement('span');
    g.className = 'emoji-glyph';
    g.setAttribute('aria-hidden', 'true');
    g.textContent = item.e;
    var n = document.createElement('span');
    n.className = 'emoji-name';
    n.textContent = item.l || '';
    var f = document.createElement('span');
    f.className = 'emoji-copied-flag';
    f.setAttribute('aria-hidden', 'true');
    f.textContent = '✓';
    btn.appendChild(g); btn.appendChild(n); btn.appendChild(f);
    var a = document.createElement('a');
    a.className = 'emoji-more';
    a.href = cfg.prefix + '/emoji/' + encodeURIComponent(item.s) + '/';
    var aria = tpl(T.detailAria, { label: item.l || '' });
    a.setAttribute('aria-label', aria);
    a.title = aria;
    a.innerHTML = ARROW_SVG;
    li.appendChild(btn);
    li.appendChild(a);
    return li;
  }

  function renderList(gridId, sectionId, list) {
    var grid = document.getElementById(gridId);
    var sec = document.getElementById(sectionId);
    if (!grid || !sec) return;
    grid.textContent = '';
    if (!list || !list.length) { sec.hidden = true; return; }
    var frag = document.createDocumentFragment();
    list.forEach(function (it) { frag.appendChild(makeCard(it)); });
    grid.appendChild(frag);
    sec.hidden = false;
    refreshSelectableCards();
  }

  // Once the search index is loaded we can show labels in the current language.
  var labelBySlug = null;
  function localizeList(list) {
    if (!labelBySlug) return list;
    return list.map(function (x) {
      var m = labelBySlug[x.s];
      return m && m[0] === x.e ? { e: x.e, s: x.s, l: m[2] } : x;
    });
  }

  function renderDynamic() {
    renderList('recent-grid', 'recent-section', localizeList(readList('ec.recent')));
    renderList('fav-grid', 'fav-section', localizeList(readList('ec.favs')));
  }
  renderDynamic();

  function pushRecent(item) {
    if (!item || !item.s) return;
    var list = readList('ec.recent').filter(function (x) { return !(x.s === item.s && x.e === item.e); });
    list.unshift(item);
    if (list.length > 48) list.length = 48;
    store.set('ec.recent', list);
    if (document.getElementById('recent-grid')) renderDynamic();
  }

  var recentClear = document.getElementById('recent-clear');
  if (recentClear) {
    recentClear.addEventListener('click', function () { store.set('ec.recent', []); renderDynamic(); });
  }

  /* ---------- selection bar ---------- */
  var selectionBar = document.getElementById('selection-bar');
  var selectedItems = new Map();
  var selectionChips = document.getElementById('selection-chips');
  var selectionCount = document.getElementById('selection-count');
  var selectionAll = document.getElementById('selection-all');
  var selectionClear = document.getElementById('selection-clear');
  var selectionCopy = document.getElementById('selection-copy');
  var selectableCards = $$('.emoji-selectable');

  function selectionKey(card) {
    return card.dataset.slug ? 'e:' + card.dataset.slug : 't:' + (card.dataset.copy || '');
  }

  function updateSelectionUI() {
    if (!selectionBar) return;
    var count = selectedItems.size;
    selectionBar.hidden = count === 0;
    document.body.classList.toggle('has-selection', count > 0);
    if (selectionCount) selectionCount.textContent = fmtNum(count);
    if (selectionChips) {
      selectionChips.textContent = '';
      Array.from(selectedItems.entries()).forEach(function (entry) {
        var key = entry[0], item = entry[1] || {};
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'selection-chip';
        chip.dataset.key = key;
        var label = item.label || item.text || key;
        chip.setAttribute('aria-label', tpl(T.selectionRemove || 'Remove {label}', { label: label }));
        chip.title = label;
        var chipText = document.createElement('span');
        chipText.className = 'selection-chip-text';
        chipText.textContent = item.text || '';
        var chipX = document.createElement('span');
        chipX.className = 'selection-chip-x';
        chipX.setAttribute('aria-hidden', 'true');
        chipX.textContent = '×';
        chip.appendChild(chipText);
        chip.appendChild(chipX);
        chip.addEventListener('click', function () { removeSelection(key); });
        selectionChips.appendChild(chip);
      });
    }
    if (selectionCopy) selectionCopy.textContent = tpl(T.selectionCopy || 'Copy {count}', { count: fmtNum(count) });
    var visible = selectableCards.filter(function (card) {
      var li = card.closest('.emoji-card');
      return li && !li.hidden;
    });
    var allSelected = visible.length > 0 && visible.every(function (card) { return selectedItems.has(selectionKey(card)); });
    if (selectionAll) {
      selectionAll.textContent = allSelected ? (T.selectionSelectedAll || 'All selected') : (T.selectionSelectAll || 'Select all');
      selectionAll.disabled = visible.length === 0;
    }
  }

  function setSelected(card, on) {
    var li = card.closest('.emoji-card');
    var key = selectionKey(card);
    if (on) {
      selectedItems.set(key, { text: card.dataset.copy || '', label: card.dataset.label || '' });
      if (li) li.classList.add('is-selected');
      card.setAttribute('aria-pressed', 'true');
    } else {
      selectedItems.delete(key);
      if (li) li.classList.remove('is-selected');
      card.setAttribute('aria-pressed', 'false');
    }
    updateSelectionUI();
  }

  function removeSelection(key) {
    var card = null;
    for (var i = 0; i < selectableCards.length; i++) {
      if (selectionKey(selectableCards[i]) === key) { card = selectableCards[i]; break; }
    }
    if (card) setSelected(card, false);
    else { selectedItems.delete(key); updateSelectionUI(); }
  }

  function refreshSelectableCards() {
    selectableCards = $$('.emoji-selectable');
    selectableCards.forEach(function (card) {
      var key = selectionKey(card);
      card.setAttribute('aria-pressed', selectedItems.has(key) ? 'true' : 'false');
      var li = card.closest('.emoji-card');
      if (li) li.classList.toggle('is-selected', selectedItems.has(key));
    });
    updateSelectionUI();
  }

  if (selectionBar) {
    refreshSelectableCards();
    selectionClear.addEventListener('click', function () {
      selectedItems.clear();
      selectableCards.forEach(function (card) { setSelected(card, false); });
      updateSelectionUI();
    });
    selectionAll.addEventListener('click', function () {
      var visible = selectableCards.filter(function (card) {
        var li = card.closest('.emoji-card');
        return li && !li.hidden;
      });
      var allSelected = visible.length > 0 && visible.every(function (card) { return selectedItems.has(selectionKey(card)); });
      visible.forEach(function (card) { setSelected(card, !allSelected); });
      updateSelectionUI();
    });
    selectionCopy.addEventListener('click', function () {
      var text = Array.from(selectedItems.values()).map(function (item) { return item.text; }).join(' ');
      if (!text) return;
      copyText(text).then(function (ok) {
        if (!ok) { toast(T.selectionFailed || T.copyFail); return; }
        toast(tpl(T.selectionCopied || 'Copied {count} items', { count: fmtNum(selectedItems.size) }));
      });
    });
    updateSelectionUI();
  }

  /* ---------- global copy delegation ---------- */
  document.addEventListener('click', function (ev) {
    var selectable = ev.target && ev.target.closest ? ev.target.closest('.emoji-selectable') : null;
    if (selectable && selectionBar) {
      ev.preventDefault();
      setSelected(selectable, !selectedItems.has(selectionKey(selectable)));
      return;
    }
    var target = ev.target && ev.target.closest ? ev.target.closest('[data-copy]') : null;
    if (!target) return;
    var text = target.dataset.copy;
    if (text === undefined) return;
    ev.preventDefault();
    copyText(text).then(function (ok) {
      if (!ok) { toast(T.copyFail); return; }
      if (target.dataset.toast) toast(target.dataset.toast);
      else if (target.dataset.toastLabel) toast(tpl(T.copyLabelToast, { label: target.dataset.toastLabel, value: text }));
      else toast(tpl(T.copiedToast, { text: text }));

      var card = target.closest('.emoji-card');
      if (card) {
        card.classList.add('is-copied');
        clearTimeout(card._t);
        card._t = setTimeout(function () { card.classList.remove('is-copied'); }, 1200);
      }
      if (target.classList.contains('copy-mini')) {
        target.classList.add('is-copied');
        clearTimeout(target._t);
        target._t = setTimeout(function () { target.classList.remove('is-copied'); }, 1200);
      }
      if (target.dataset.slug) {
        pushRecent({ e: target.dataset.emoji || text, s: target.dataset.slug, l: target.dataset.label || '' });
      }
    });
  });

  /* ---------- home search ---------- */
  var searchForm = document.getElementById('search-form');
  var searchInput = document.getElementById('search-input');
  var searchIndex = null;
  var indexPromise = null;

  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch(cfg.indexUrl, { credentials: 'same-origin' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (d) {
          searchIndex = d;
          labelBySlug = {};
          for (var i = 0; i < d.length; i++) labelBySlug[d[i][1]] = d[i];
          if (document.getElementById('recent-grid')) renderDynamic();
          return d;
        })
        .catch(function () { indexPromise = null; return null; });
    }
    return indexPromise;
  }

  function runSearch(raw) {
    var q = raw.trim().toLowerCase();
    if (!q || !searchIndex) return [];
    var tokens = q.split(/\s+/).filter(Boolean);
    var out = [];
    for (var i = 0; i < searchIndex.length; i++) {
      var it = searchIndex[i];
      var label = String(it[2]).toLowerCase();
      var text = it[3];
      var ok = true;
      for (var t = 0; t < tokens.length; t++) {
        var tok = tokens[t];
        if (text.indexOf(tok) === -1 && label.indexOf(tok) === -1) { ok = false; break; }
      }
      if (!ok) continue;
      var score = 0;
      if (label === q) score += 120;
      else if (label.indexOf(q) === 0) score += 70;
      else if (label.indexOf(q) !== -1) score += 45;
      var allInLabel = true;
      for (var t2 = 0; t2 < tokens.length; t2++) { if (label.indexOf(tokens[t2]) === -1) { allInLabel = false; break; } }
      if (allInLabel) score += 25;
      if (it[0] === raw.trim()) score += 300;
      score += (it[6] || 0) * 0.45;
      score -= Math.min(label.length, 80) * 0.15;
      out.push([score, it[5] || 0, it]);
    }
    out.sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; });
    return out.map(function (x) { return { e: x[2][0], s: x[2][1], l: x[2][2] }; });
  }

  function renderSearch(raw) {
    var section = document.getElementById('search-section');
    if (!section) return;
    var q = raw.trim();
    var active = q.length > 0;
    document.body.classList.toggle('is-searching', active);
    if (!active) { section.hidden = true; return; }
    section.hidden = false;
    var titleEl = document.getElementById('search-title');
    var countEl = document.getElementById('search-count');
    var grid = document.getElementById('search-grid');
    var empty = document.getElementById('search-empty');
    var emptyText = document.getElementById('search-empty-text');
    titleEl.textContent = tpl(T.searchFor, { q: q });
    if (!searchIndex) {
      countEl.textContent = T.searchLoading || '';
      grid.textContent = '';
      empty.hidden = true;
      return;
    }
    var results = runSearch(raw);
    grid.textContent = '';
    if (!results.length) {
      countEl.textContent = '';
      empty.hidden = false;
      emptyText.textContent = tpl(T.searchNone, { q: q });
      return;
    }
    empty.hidden = true;
    countEl.textContent = tpl(T.searchCount, { count: fmtNum(results.length) });
    var frag = document.createDocumentFragment();
    results.slice(0, 300).forEach(function (r) { frag.appendChild(makeCard(r)); });
    grid.appendChild(frag);
    refreshSelectableCards();
  }

  function updateUrl(q) {
    try {
      var url = new URL(window.location.href);
      if (q.trim()) url.searchParams.set('q', q); else url.searchParams.delete('q');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) { /* ignore */ }
  }

  function applySearch(q) {
    var clearBtn = document.getElementById('search-clear');
    if (clearBtn) clearBtn.hidden = !q.trim();
    updateUrl(q);
    if (!q.trim()) { renderSearch(''); return; }
    if (!searchIndex) {
      renderSearch(q);
      loadIndex().then(function () {
        if (searchInput && searchInput.value.trim()) renderSearch(searchInput.value);
      });
      return;
    }
    renderSearch(q);
  }

  if (searchInput) {
    var searchTimer = null;
    searchInput.addEventListener('input', function () {
      clearTimeout(searchTimer);
      var q = searchInput.value;
      searchTimer = setTimeout(function () { applySearch(q); }, 80);
    });
    searchInput.addEventListener('focus', function () { loadIndex(); });
    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        clearTimeout(searchTimer);
        applySearch(searchInput.value);
      });
      searchForm.addEventListener('pointerenter', function () { loadIndex(); }, { once: true });
    }
    var clearBtn = document.getElementById('search-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        searchInput.value = '';
        clearTimeout(searchTimer);
        applySearch('');
        searchInput.focus();
      });
    }
    $$('[data-search-chip]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        searchInput.value = chip.dataset.searchChip || '';
        clearTimeout(searchTimer);
        applySearch(searchInput.value);
        try { searchInput.focus({ preventScroll: true }); } catch (e) { searchInput.focus(); }
        if (searchForm && searchForm.scrollIntoView) searchForm.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === '/' && document.activeElement !== searchInput && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement && document.activeElement.tagName) || '')) {
        ev.preventDefault();
        searchInput.focus();
      }
    });
    searchInput.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && searchInput.value) {
        ev.preventDefault();
        searchInput.value = '';
        clearTimeout(searchTimer);
        applySearch('');
      }
    });

    var params = new URLSearchParams(window.location.search);
    var q0 = params.get('q');
    if (q0) {
      searchInput.value = q0;
      applySearch(q0);
    } else if (window.location.hash === '#search') {
      loadIndex();
      try { searchInput.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
  }

  /* ---------- category page filter ---------- */
  var catFilter = document.getElementById('cat-filter');
  if (catFilter) {
    var catGrid = document.getElementById('cat-grid');
    var catCards = catGrid ? $$('.emoji-card', catGrid) : [];
    var catEmpty = document.getElementById('cat-empty');
    var catEmptyText = document.getElementById('cat-empty-text');
    var catEmptyLink = document.getElementById('cat-empty-link');
    catFilter.addEventListener('input', function () {
      var raw = catFilter.value.trim();
      var tokens = raw.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;
      for (var i = 0; i < catCards.length; i++) {
        var hay = catCards[i].dataset.search || '';
        var ok = true;
        for (var t = 0; t < tokens.length; t++) { if (hay.indexOf(tokens[t]) === -1) { ok = false; break; } }
        catCards[i].hidden = !ok;
        if (ok) shown++;
      }
      if (catEmpty) catEmpty.hidden = !(raw && shown === 0);
      if (catEmptyText && raw) catEmptyText.textContent = tpl(T.filterNoResults, { q: raw });
      if (catEmptyLink && raw) {
        catEmptyLink.href = cfg.home + '?q=' + encodeURIComponent(raw);
        catEmptyLink.textContent = tpl(T.filterSearchAll, { q: raw });
      }
    });
  }

  /* ---------- kaomoji hub & category filter ---------- */
  var kFilter = document.getElementById('kaomoji-filter');
  if (kFilter) {
    var kSections = $$('[data-kaomoji-section]');
    var kCards = $$('.kaomoji-card');
    var kEmpty = document.getElementById('kaomoji-empty');
    var kEmptyText = document.getElementById('kaomoji-empty-text');
    kFilter.addEventListener('input', function () {
      var raw = kFilter.value.trim();
      var tokens = raw.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;
      for (var i = 0; i < kCards.length; i++) {
        var hay = kCards[i].dataset.search || '';
        var ok = true;
        for (var t = 0; t < tokens.length; t++) { if (hay.indexOf(tokens[t]) === -1) { ok = false; break; } }
        kCards[i].hidden = !ok;
        if (ok) shown++;
      }
      for (var s = 0; s < kSections.length; s++) {
        var visible = $$('.kaomoji-card', kSections[s]).some(function (c) { return !c.hidden; });
        kSections[s].hidden = !visible;
      }
      if (kEmpty) kEmpty.hidden = !(raw && shown === 0);
      if (kEmptyText && raw) kEmptyText.textContent = tpl(T.kaomojiNoResults, { q: raw });
    });
  }

  /* ---------- symbols hub & category filter ---------- */
  var sFilter = document.getElementById('symbols-filter');
  if (sFilter) {
    var sSections = $$('[data-symbols-section]');
    var sCards = $$('.symbol-card');
    var sEmpty = document.getElementById('symbols-empty');
    var sEmptyText = document.getElementById('symbols-empty-text');
    sFilter.addEventListener('input', function () {
      var raw = sFilter.value.trim();
      var tokens = raw.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;
      for (var i = 0; i < sCards.length; i++) {
        var hay = sCards[i].dataset.search || '';
        var ok = true;
        for (var t = 0; t < tokens.length; t++) { if (hay.indexOf(tokens[t]) === -1) { ok = false; break; } }
        sCards[i].hidden = !ok;
        if (ok) shown++;
      }
      for (var s = 0; s < sSections.length; s++) {
        var visible = $$('.symbol-card', sSections[s]).some(function (c) { return !c.hidden; });
        sSections[s].hidden = !visible;
      }
      if (sEmpty) sEmpty.hidden = !(raw && shown === 0);
      if (sEmptyText && raw) sEmptyText.textContent = tpl(T.symbolsNoResults, { q: raw });
    });
  }

  /* ---------- emoji detail page: skin tones & favorites ---------- */
  var detail = $('[data-detail]');
  if (detail) {
    var mainEmoji = document.getElementById('main-emoji');
    var titleEmoji = document.getElementById('detail-title-emoji');
    var labelEl = document.getElementById('detail-label');
    var bigCopy = document.getElementById('big-copy');
    var favBtn = document.getElementById('fav-btn');

    function hexToCode(hex, kind) {
      var parts = String(hex).split('-');
      if (kind === 'unicode') return parts.map(function (p) { return 'U+' + p; }).join(' ');
      if (kind === 'html') return parts.map(function (p) { return '&#x' + p + ';'; }).join('');
      if (kind === 'css') return parts.map(function (p) { return '\\' + p; }).join('');
      return '';
    }
    $$('[data-tone-btn]', detail).forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('[data-tone-btn]', detail).forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var emoji = btn.dataset.emoji;
        var hex = btn.dataset.hex;
        var label = btn.dataset.label || '';
        if (mainEmoji) {
          mainEmoji.textContent = emoji;
          mainEmoji.classList.remove('bump');
          void mainEmoji.offsetWidth;
          mainEmoji.classList.add('bump');
        }
        if (titleEmoji) titleEmoji.textContent = emoji;
        if (labelEl) labelEl.textContent = label;
        if (bigCopy) {
          bigCopy.dataset.copy = emoji;
          bigCopy.dataset.emoji = emoji;
          bigCopy.dataset.label = label;
          bigCopy.setAttribute('aria-label', tpl(T.copyAria, { label: label }));
        }
        if (favBtn) {
          favBtn.dataset.emoji = emoji;
          favBtn.dataset.label = label;
        }
        $$('.code-copy', detail).forEach(function (b) {
          var kind = b.dataset.codeCopy;
          var val = hexToCode(hex, kind);
          b.dataset.copy = val;
          var codeEl = detail.querySelector('[data-code="' + kind + '"]');
          if (codeEl) codeEl.textContent = val;
        });
      });
    });

    function updateFav() {
      if (!favBtn) return;
      var on = readList('ec.favs').some(function (x) { return x.s === favBtn.dataset.slug; });
      favBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      var text = document.getElementById('fav-text');
      if (text) text.textContent = on ? T.favoriteRemove : T.favoriteAdd;
      var aria = on ? T.favoriteRemove : T.favoriteAdd;
      favBtn.setAttribute('aria-label', aria);
      favBtn.title = aria;
    }
    if (favBtn) {
      updateFav();
      favBtn.addEventListener('click', function () {
        var slug = favBtn.dataset.slug;
        var list = readList('ec.favs');
        var on = list.some(function (x) { return x.s === slug; });
        if (on) list = list.filter(function (x) { return x.s !== slug; });
        else list.unshift({ e: favBtn.dataset.emoji, s: slug, l: favBtn.dataset.label || '' });
        store.set('ec.favs', list);
        updateFav();
        toast(on ? T.favRemoved : T.favAdded);
      });
    }
  }

  /* ---------- language menu: close on outside click / Escape ---------- */
  $$('.lang-menu').forEach(function (menu) {
    document.addEventListener('click', function (ev) {
      if (menu.open && ev.target && !menu.contains(ev.target)) menu.open = false;
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && menu.open) { menu.open = false; var s = menu.querySelector('summary'); if (s) s.focus(); }
    });
  });

  /* ---------- theme toggle ---------- */
  var themeBtn = document.getElementById('theme-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var root = document.documentElement;
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('ec.theme', next); } catch (e) { /* ignore */ }
    });
  }

  /* ---------- language suggestion banner ---------- */
  (function suggestLang() {
    var banner = document.getElementById('lang-banner');
    if (!banner) return;
    try { if (localStorage.getItem('ec.langDismissed') === '1') return; } catch (e) { /* ignore */ }
    var navLangs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map(function (s) { return String(s).toLowerCase(); });
    var current = null;
    cfg.locales.forEach(function (l) { if (l.code === cfg.locale) current = l; });

    function matchLocale(nl) {
      var exact = null, specific = null;
      cfg.locales.forEach(function (l) {
        if (l.match.indexOf(nl) !== -1) exact = l;
        l.match.forEach(function (m) { if (m.indexOf('-') !== -1 && nl.indexOf(m) === 0 && !specific) specific = l; });
      });
      if (exact) return exact;
      if (specific) return specific;
      var base = nl.split('-')[0];
      var fallback = null;
      cfg.locales.forEach(function (l) { if (l.match.indexOf(base) !== -1) fallback = l; });
      return fallback;
    }

    var target = null;
    for (var i = 0; i < navLangs.length; i++) {
      var m = matchLocale(navLangs[i]);
      if (m) { if (!current || m.code !== current.code) target = m; break; }
    }
    if (!target) return;
    var link = document.querySelector('.lang-panel a[hreflang="' + target.hreflang + '"]');
    if (!link) return;
    var textEl = document.getElementById('lang-banner-text');
    var btnEl = document.getElementById('lang-banner-link');
    var closeEl = document.getElementById('lang-banner-close');
    if (textEl) textEl.textContent = tpl(T.langBanner, { lang: target.name });
    if (btnEl) { btnEl.href = link.getAttribute('href'); btnEl.textContent = T.langBannerBtn; }
    if (closeEl) closeEl.textContent = T.langBannerDismiss;
    banner.hidden = false;
    if (closeEl) {
      closeEl.addEventListener('click', function () {
        banner.hidden = true;
        try { localStorage.setItem('ec.langDismissed', '1'); } catch (e) { /* ignore */ }
      });
    }
    if (btnEl) {
      btnEl.addEventListener('click', function () {
        try { localStorage.setItem('ec.langDismissed', '1'); } catch (e) { /* ignore */ }
      });
    }
  })();
})();
