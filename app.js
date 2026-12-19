(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Constants & helpers
     ------------------------------------------------------------------------ */

  const STORAGE_KEY = 'ai-workspace:bookmarks:v1';
  const THEME_KEY = 'ai-workspace:theme';
  const SEED_KEY = 'ai-workspace:seed-version';
  // Bump when seedBookmarks() gains new entries, so existing lists pick them up once.
  const SEED_VERSION = 3;

  const $ = (sel, root = document) => root.querySelector(sel);

  const els = {
    grid: $('#grid'),
    searchInput: $('#searchInput'),
    chips: $('#categoryChips'),
    addBtn: $('#addBtn'),
    importBtn: $('#importBtn'),
    exportBtn: $('#exportBtn'),
    themeToggle: $('#themeToggle'),
    importInput: $('#importInput'),
    metaThemeColor: $('#metaThemeColor'),
    toasts: $('#toasts'),
    bookmarkDialog: $('#bookmarkDialog'),
    bookmarkForm: $('#bookmarkForm'),
    bookmarkDialogTitle: $('#bookmarkDialogTitle'),
    bookmarkDialogSub: $('#bookmarkDialogSub'),
    categoryOptions: $('#categoryOptions'),
    bmName: $('#bmName'),
    bmUrl: $('#bmUrl'),
    bmAccount: $('#bmAccount'),
    bmCategory: $('#bmCategory'),
    bmNotes: $('#bmNotes'),
    bmNameError: $('#bmNameError'),
    bmUrlError: $('#bmUrlError'),
    bmSubmitBtn: $('#bmSubmitBtn'),
    deleteDialog: $('#deleteDialog'),
    deleteDialogText: $('#deleteDialogText'),
    confirmDeleteBtn: $('#confirmDeleteBtn'),
    importDialog: $('#importDialog'),
    importDialogText: $('#importDialogText'),
    importMergeBtn: $('#importMergeBtn'),
    importReplaceBtn: $('#importReplaceBtn'),
  };

  const ICONS = {
    grip: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/></svg>',
    edit: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    trash: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
    bookmark: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"/></svg>',
    search: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>',
    plus: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  };

  function uid() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return window.crypto.randomUUID();
      }
    } catch (e) { /* ignore */ }
    return 'bm-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }

  function plural(count) {
    return count === 1 ? '' : 's';
  }

  function normalizeUrl(input) {
    let value = String(input || '').trim();
    if (!value) return null;
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) value = 'https://' + value;
    let parsed;
    try {
      parsed = new URL(value);
    } catch (e) {
      return null;
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (!host || (host.indexOf('.') === -1 && host !== 'localhost')) return null;
    return parsed.href;
  }

  function hostnameOf(url) {
    try {
      return new URL(url).hostname.replace(/^www\./i, '');
    } catch (e) {
      return '';
    }
  }

  function urlKey(url) {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.toLowerCase().replace(/^www\./i, '');
      const path = parsed.pathname.replace(/\/+$/, '');
      return host + path;
    } catch (e) {
      return String(url || '').trim().toLowerCase();
    }
  }

  /* ------------------------------------------------------------------------
     State & persistence
     ------------------------------------------------------------------------ */

  function seedBookmarks() {
    const now = new Date().toISOString();
    const seeds = [
      ['ChatGPT', 'https://chatgpt.com', 'Assistant', 'Quick questions and rough drafts'],
      ['Claude', 'https://claude.ai', 'Assistant', 'Long drafts, code review'],
      ['Perplexity', 'https://www.perplexity.ai', 'Research', 'When I need sources'],
      ['Gemini', 'https://gemini.google.com', 'Assistant', 'Docs and Sheets help'],
      ['Cursor', 'https://cursor.com', 'Coding', 'Main editor'],
      ['GitHub Copilot', 'https://github.com/features/copilot', 'Coding', 'Inline autocomplete in other editors'],
      ['v0', 'https://v0.app', 'Coding', 'Fast UI prototypes'],
      ['Midjourney', 'https://www.midjourney.com', 'Image', 'Images and moodboards'],
      ['Runway', 'https://runwayml.com', 'Video', 'Quick video edits'],
      ['ElevenLabs', 'https://elevenlabs.io', 'Audio', 'Voiceovers and narration'],
      ['Suno', 'https://suno.com', 'Audio', 'Song ideas'],
      ['Notion AI', 'https://www.notion.so/product/ai', 'Productivity', 'Meeting notes and summaries'],

      // Added in seed version 2
      ['Grok', 'https://grok.com', 'Assistant', 'Real-time answers with X context'],
      ['Le Chat', 'https://chat.mistral.ai', 'Assistant', 'Fast chat, generous free tier'],
      ['NotebookLM', 'https://notebooklm.google.com', 'Research', 'Chat with your own sources'],
      ['Windsurf', 'https://windsurf.com', 'Coding', 'Agentic editor'],
      ['Bolt', 'https://bolt.new', 'Coding', 'Full apps from one prompt'],
      ['Lovable', 'https://lovable.dev', 'Coding', 'Prompt to working product'],
      ['Devin', 'https://app.devin.ai', 'Coding', 'Hand off tickets to an agent'],
      ['Stitch', 'https://stitch.google.com', 'Design', 'Quick design mockups'],
      ['Ideogram', 'https://ideogram.ai', 'Image', 'Readable text in images'],
      ['Kling', 'https://klingai.com', 'Video', 'Longer AI video clips'],
      ['Udio', 'https://www.udio.com', 'Audio', 'Song ideas and stems'],
      ['Manus', 'https://manus.im', 'Productivity', 'General agent for multi-step tasks'],
      ['n8n', 'https://n8n.io', 'Productivity', 'Wire your tools into workflows'],

      // Added in seed version 3
      ['DeepSeek', 'https://chat.deepseek.com', 'Assistant', 'Open models, strong reasoning'],
      ['Microsoft Copilot', 'https://copilot.com', 'Assistant', 'Windows and Office sidekick'],
      ['Qwen Chat', 'https://chat.qwen.ai', 'Assistant', 'Free chat with Qwen models'],
      ['Elicit', 'https://elicit.com', 'Research', 'Find and summarise papers'],
      ['Consensus', 'https://consensus.app', 'Research', 'Answers backed by studies'],
      ['Codex', 'https://chatgpt.com/codex', 'Coding', 'Delegate tasks to a coding agent'],
      ['Replit', 'https://replit.com', 'Coding', 'Build and host in the browser'],
      ['Warp', 'https://www.warp.dev', 'Coding', 'Agentic terminal'],
      ['Zed', 'https://zed.dev', 'Coding', 'Fast editor with AI built in'],
      ['Adobe Firefly', 'https://firefly.adobe.com', 'Image', 'Licensed images and edits'],
      ['Leonardo', 'https://leonardo.ai', 'Image', 'Game art and concept frames'],
      ['Recraft', 'https://www.recraft.ai', 'Image', 'Vector art and brand assets'],
      ['Pika', 'https://pika.art', 'Video', 'Short clips from a prompt'],
      ['Luma', 'https://lumalabs.ai/app', 'Video', 'Dream Machine video and scenes'],
      ['Google Flow', 'https://flow.google.com', 'Video', 'Veo-powered scene building'],
      ['Murf', 'https://murf.ai', 'Audio', 'Studio voiceovers'],
      ['Descript', 'https://www.descript.com', 'Audio', 'Edit audio by editing text'],
      ['Figma Make', 'https://www.figma.com/make', 'Design', 'Prompt to Figma frames'],
      ['Gamma', 'https://gamma.app', 'Productivity', 'Decks and docs from a prompt'],
      ['Zapier', 'https://zapier.com', 'Productivity', 'Automate across your apps'],
    ];
    return seeds.map(([name, url, category, notes]) => ({
      id: uid(),
      name,
      url: normalizeUrl(url) || url,
      account: '',
      category,
      notes,
      createdAt: now,
    }));
  }

  function sanitizeBookmark(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const name = String(raw.name == null ? '' : raw.name).trim().slice(0, 120);
    const url = normalizeUrl(raw.url);
    if (!name || !url) return null;
    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : uid(),
      name,
      url,
      account: String(raw.account == null ? '' : raw.account).trim().slice(0, 120),
      category: String(raw.category == null ? '' : raw.category).trim().slice(0, 60),
      notes: String(raw.notes == null ? '' : raw.notes).trim().slice(0, 1000),
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    };
  }

  function markSeedVersion() {
    try {
      localStorage.setItem(SEED_KEY, String(SEED_VERSION));
    } catch (e) { /* ignore */ }
  }

  // Adds seed tools that arrived in a newer seed version to an existing list.
  // Anything the user already has (same name, or same host + path) is skipped,
  // and their entries keep their own details, notes, and position.
  function mergeNewSeeds(list) {
    if (list.length === 0) return list;

    let applied = 0;
    try {
      applied = Number(localStorage.getItem(SEED_KEY)) || 0;
    } catch (e) {
      return list;
    }
    if (applied >= SEED_VERSION) return list;

    const names = new Set(list.map((b) => b.name.toLowerCase()));
    const urls = new Set(list.map((b) => urlKey(b.url)));
    const added = [];

    for (const seed of seedBookmarks()) {
      const name = seed.name.toLowerCase();
      const key = urlKey(seed.url);
      if (names.has(name) || urls.has(key)) continue;
      names.add(name);
      urls.add(key);
      added.push(seed);
    }

    const merged = list.concat(added);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      localStorage.setItem(SEED_KEY, String(SEED_VERSION));
    } catch (e) {
      return list;
    }

    seedAddCount = added.length;
    return merged;
  }

  function loadBookmarks() {
    let raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return seedBookmarks();
    }
    if (raw === null) {
      markSeedVersion();
      return seedBookmarks();
    }
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return mergeNewSeeds(parsed.map(sanitizeBookmark).filter(Boolean));
    } catch (e) {
      return [];
    }
  }

  function saveBookmarks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.bookmarks));
      return true;
    } catch (e) {
      toast('Couldn’t save — browser storage is unavailable or full.');
      return false;
    }
  }

  let seedAddCount = 0;

  const state = {
    bookmarks: loadBookmarks(),
    query: '',
    category: 'all',
  };

  let firstRenderDone = false;
  let editingId = null;
  let pendingDeleteId = null;
  let pendingImport = [];

  /* ------------------------------------------------------------------------
     Toasts
     ------------------------------------------------------------------------ */

  function toast(message) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    els.toasts.appendChild(el);
    while (els.toasts.children.length > 3) els.toasts.firstElementChild.remove();
    const remove = () => el.remove();
    window.setTimeout(() => {
      el.classList.add('is-leaving');
      el.addEventListener('animationend', remove, { once: true });
      window.setTimeout(remove, 420);
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     Filtering & rendering
     ------------------------------------------------------------------------ */

  function isFiltered() {
    return state.query.trim() !== '' || state.category !== 'all';
  }

  function categoryCounts() {
    const map = new Map();
    for (const b of state.bookmarks) {
      if (b.category) map.set(b.category, (map.get(b.category) || 0) + 1);
    }
    return map;
  }

  function filteredBookmarks() {
    const tokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return state.bookmarks.filter((b) => {
      if (state.category !== 'all' && b.category !== state.category) return false;
      if (!tokens.length) return true;
      const haystack = [b.name, b.url, b.account, b.category, b.notes].join(' ').toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }

  function chipHtml(value, label, count, active) {
    return (
      '<button type="button" class="chip-btn' + (active ? ' is-active' : '') + '"' +
      ' data-category="' + escapeHtml(value) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
      escapeHtml(label) + '<span class="chip-count">' + count + '</span></button>'
    );
  }

  function renderChips(counts) {
    const entries = Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0], undefined, { sensitivity: 'base' }));
    let html = chipHtml('all', 'All', state.bookmarks.length, state.category === 'all');
    for (const [name, count] of entries) {
      html += chipHtml(name, name, count, state.category === name);
    }
    els.chips.innerHTML = html;
  }

  function cardTemplate(b, index, animate, filtered) {
    const host = hostnameOf(b.url);
    const initial = (b.name.trim().charAt(0) || '?').toUpperCase();
    const faviconSrc = 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(host) + '&sz=64';
    const gripTitle = filtered ? 'Clear search and filters to reorder' : 'Drag to reorder — or use arrow keys';

    return (
      '<article class="card' + (animate ? ' card-enter' : '') + '" data-id="' + escapeHtml(b.id) + '"' +
      (animate ? ' style="--i:' + index + '"' : '') + '>' +
        '<div class="card-head">' +
          '<span class="favicon" aria-hidden="true">' +
            '<span class="monogram">' + escapeHtml(initial) + '</span>' +
            '<img src="' + escapeHtml(faviconSrc) + '" alt="" loading="lazy" referrerpolicy="no-referrer" data-favicon>' +
          '</span>' +
          '<div class="card-title">' +
            '<h3><a class="card-link" href="' + escapeHtml(b.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(b.name) + '</a></h3>' +
            '<p class="domain">' + escapeHtml(host) + '</p>' +
          '</div>' +
          '<button type="button" class="icon-btn drag-handle" aria-label="Reorder ' + escapeHtml(b.name) + '" title="' + gripTitle + '"' +
            (filtered ? ' disabled' : '') + '>' + ICONS.grip + '</button>' +
        '</div>' +
        (b.account
          ? '<div class="account" title="Account name">' + ICONS.user + '<span class="account-text">' + escapeHtml(b.account) + '</span></div>'
          : '') +
        (b.notes
          ? '<p class="notes" title="' + escapeHtml(b.notes) + '">' + escapeHtml(b.notes) + '</p>'
          : '') +
        '<div class="card-foot">' +
          (b.category ? '<span class="chip">' + escapeHtml(b.category) + '</span>' : '<span></span>') +
          '<div class="card-actions">' +
            '<button type="button" class="icon-btn" data-action="edit" aria-label="Edit ' + escapeHtml(b.name) + '" title="Edit">' + ICONS.edit + '</button>' +
            '<button type="button" class="icon-btn danger" data-action="delete" aria-label="Delete ' + escapeHtml(b.name) + '" title="Delete">' + ICONS.trash + '</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function emptyMarkup() {
    if (state.bookmarks.length === 0) {
      return (
        '<div class="empty">' +
          '<div class="empty-icon">' + ICONS.bookmark + '</div>' +
          '<h2>No bookmarks yet</h2>' +
          '<p>Add your first AI tool and it will show up here.</p>' +
          '<button type="button" class="btn btn-primary" data-empty-action="add">' + ICONS.plus + '<span>Add</span></button>' +
        '</div>'
      );
    }
    return (
      '<div class="empty">' +
        '<div class="empty-icon">' + ICONS.search + '</div>' +
        '<h2>No tools match</h2>' +
        '<p>Try a different search or clear the filters to see all of your bookmarks.</p>' +
        '<button type="button" class="btn btn-ghost btn-outline" data-empty-action="clear">Clear search &amp; filters</button>' +
      '</div>'
    );
  }

  function render() {
    const counts = categoryCounts();
    if (state.category !== 'all' && !counts.has(state.category)) state.category = 'all';

    renderChips(counts);

    const list = filteredBookmarks();

    const animate = !firstRenderDone;
    const filtered = isFiltered();

    if (list.length === 0) {
      els.grid.innerHTML = emptyMarkup();
    } else {
      els.grid.innerHTML = list
        .map((b, index) => cardTemplate(b, index, animate, filtered))
        .join('');
    }
    firstRenderDone = true;
  }

  /* ------------------------------------------------------------------------
     Add / Edit dialog
     ------------------------------------------------------------------------ */

  function clearFieldError(field) {
    if (!field) return;
    field.classList.remove('has-error');
    const err = field.querySelector('.field-error');
    if (err) err.textContent = '';
    const control = field.querySelector('input, textarea');
    if (control) control.removeAttribute('aria-invalid');
  }

  function setFieldError(input, errorEl, message) {
    const field = input.closest('.field');
    if (!field) return;
    field.classList.add('has-error');
    errorEl.textContent = message;
    input.setAttribute('aria-invalid', 'true');
  }

  function openBookmarkDialog(bookmark) {
    editingId = bookmark ? bookmark.id : null;
    els.bookmarkForm.reset();

    els.bookmarkForm.querySelectorAll('.field').forEach(clearFieldError);

    const categories = Array.from(categoryCounts().keys()).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    els.categoryOptions.innerHTML = categories
      .map((c) => '<option value="' + escapeHtml(c) + '"></option>')
      .join('');

    if (bookmark) {
      els.bookmarkDialogTitle.textContent = 'Edit bookmark';
      els.bookmarkDialogSub.textContent = 'Update the details for this tool.';
      els.bmSubmitBtn.textContent = 'Save changes';
      els.bmName.value = bookmark.name;
      els.bmUrl.value = bookmark.url;
      els.bmAccount.value = bookmark.account || '';
      els.bmCategory.value = bookmark.category || '';
      els.bmNotes.value = bookmark.notes || '';
    } else {
      els.bookmarkDialogTitle.textContent = 'Add bookmark';
      els.bookmarkDialogSub.textContent = 'Save a tool to your list.';
      els.bmSubmitBtn.textContent = 'Add';
    }

    els.bookmarkDialog.showModal();
    els.bmName.focus();
  }

  els.bookmarkForm.addEventListener('submit', (e) => {
    e.preventDefault();

    els.bookmarkForm.querySelectorAll('.field').forEach(clearFieldError);

    const name = els.bmName.value.trim();
    const urlRaw = els.bmUrl.value.trim();
    const url = normalizeUrl(urlRaw);

    let firstInvalid = null;

    if (!name) {
      setFieldError(els.bmName, els.bmNameError, 'Enter a name for the tool.');
      firstInvalid = firstInvalid || els.bmName;
    }

    if (!urlRaw) {
      setFieldError(els.bmUrl, els.bmUrlError, 'Enter the tool’s website URL.');
      firstInvalid = firstInvalid || els.bmUrl;
    } else if (!url) {
      setFieldError(els.bmUrl, els.bmUrlError, 'Enter a valid website address, like https://example.com.');
      firstInvalid = firstInvalid || els.bmUrl;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const details = {
      name: name.slice(0, 120),
      url,
      account: els.bmAccount.value.trim().slice(0, 120),
      category: els.bmCategory.value.trim().slice(0, 60),
      notes: els.bmNotes.value.trim().slice(0, 1000),
    };

    if (editingId) {
      const existing = state.bookmarks.find((b) => b.id === editingId);
      if (existing) {
        Object.assign(existing, details);
        saveBookmarks();
        els.bookmarkDialog.close();
        render();
        toast('Changes saved');
        return;
      }
    }

    state.bookmarks.push(Object.assign({ id: uid(), createdAt: new Date().toISOString() }, details));
    saveBookmarks();
    els.bookmarkDialog.close();
    render();
    toast('Bookmark added');
  });

  els.bookmarkForm.addEventListener('input', (e) => {
    const field = e.target.closest ? e.target.closest('.field') : null;
    if (field) clearFieldError(field);
  });

  els.bookmarkDialog.addEventListener('close', () => {
    if (els.bookmarkDialog.open) return;
    editingId = null;
    els.bookmarkForm.querySelectorAll('.field').forEach(clearFieldError);
  });

  /* ------------------------------------------------------------------------
     Delete dialog
     ------------------------------------------------------------------------ */

  function openDeleteDialog(bookmark) {
    pendingDeleteId = bookmark.id;
    els.deleteDialogText.textContent = '“' + bookmark.name + '” will be removed from your workspace. This can’t be undone.';
    els.deleteDialog.showModal();
  }

  els.confirmDeleteBtn.addEventListener('click', () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    pendingDeleteId = null;
    state.bookmarks = state.bookmarks.filter((b) => b.id !== id);
    saveBookmarks();
    els.deleteDialog.close();
    render();
    toast('Bookmark removed');
  });

  els.deleteDialog.addEventListener('close', () => {
    if (!els.deleteDialog.open) pendingDeleteId = null;
  });

  /* ------------------------------------------------------------------------
     Import / Export
     ------------------------------------------------------------------------ */

  function exportBookmarks() {
    const payload = {
      app: 'ai-workspace',
      version: 1,
      exportedAt: new Date().toISOString(),
      bookmarks: state.bookmarks.map((b) => ({
        name: b.name,
        url: b.url,
        account: b.account || '',
        category: b.category || '',
        notes: b.notes || '',
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    link.href = objectUrl;
    link.download = 'ai-workspace-bookmarks-' + date + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    toast('Exported ' + state.bookmarks.length + ' bookmark' + plural(state.bookmarks.length));
  }

  els.exportBtn.addEventListener('click', exportBookmarks);

  els.importBtn.addEventListener('click', () => {
    els.importInput.value = '';
    els.importInput.click();
  });

  els.importInput.addEventListener('change', async () => {
    const file = els.importInput.files && els.importInput.files[0];
    if (!file) return;

    try {
      const text = await file.text();
      const raw = JSON.parse(text);
      const list = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.bookmarks) ? raw.bookmarks : null);
      if (!list) throw new Error('Unexpected file format');

      const clean = list
        .map((item) => {
          const b = sanitizeBookmark(item);
          return b ? Object.assign({}, b, { id: uid() }) : null;
        })
        .filter(Boolean);

      if (clean.length === 0) throw new Error('No valid bookmarks found');

      pendingImport = clean;
      els.importDialogText.innerHTML =
        'Found <strong>' + clean.length + '</strong> bookmark' + plural(clean.length) +
        ' in this file. <strong>Merge</strong> adds new tools to your current list. <strong>Replace all</strong> clears your current list first.';
      els.importDialog.showModal();
    } catch (err) {
      toast('Couldn’t read that file as bookmarks JSON.');
    } finally {
      els.importInput.value = '';
    }
  });

  els.importDialog.addEventListener('close', () => {
    if (!els.importDialog.open) pendingImport = [];
  });

  els.importMergeBtn.addEventListener('click', () => {
    const existing = new Set(
      state.bookmarks.map((b) => b.name.toLowerCase() + '|' + b.url.toLowerCase())
    );
    let added = 0;
    for (const b of pendingImport) {
      const key = b.name.toLowerCase() + '|' + b.url.toLowerCase();
      if (existing.has(key)) continue;
      existing.add(key);
      state.bookmarks.push(Object.assign({}, b, { id: uid() }));
      added += 1;
    }
    pendingImport = [];
    saveBookmarks();
    els.importDialog.close();
    render();
    if (added === 0) {
      toast('No new bookmarks — they’re already in your list');
    } else {
      toast('Imported ' + added + ' bookmark' + plural(added));
    }
  });

  els.importReplaceBtn.addEventListener('click', () => {
    state.bookmarks = pendingImport.map((b) => Object.assign({}, b, { id: uid() }));
    pendingImport = [];
    saveBookmarks();
    els.importDialog.close();
    render();
    toast('Replaced with ' + state.bookmarks.length + ' bookmark' + plural(state.bookmarks.length));
  });

  /* ------------------------------------------------------------------------
     Grid interactions: open, edit, delete, favicon errors
     ------------------------------------------------------------------------ */

  els.grid.addEventListener('click', (e) => {
    const emptyAction = e.target.closest('[data-empty-action]');
    if (emptyAction) {
      if (emptyAction.dataset.emptyAction === 'add') {
        openBookmarkDialog();
      } else {
        clearFilters();
      }
      return;
    }

    const actionBtn = e.target.closest('[data-action]');
    const card = e.target.closest('.card');
    if (!card) return;

    const bookmark = state.bookmarks.find((b) => b.id === card.dataset.id);
    if (!bookmark) return;

    if (actionBtn) {
      if (actionBtn.dataset.action === 'edit') openBookmarkDialog(bookmark);
      else if (actionBtn.dataset.action === 'delete') openDeleteDialog(bookmark);
      return;
    }

    if (e.target.closest('a, button')) return;
    if (window.getSelection && String(window.getSelection())) return;
    window.open(bookmark.url, '_blank', 'noopener');
  });

  els.grid.addEventListener('error', (e) => {
    const target = e.target;
    if (target && target.matches && target.matches('img[data-favicon]')) {
      target.classList.add('is-broken');
    }
  }, true);

  /* ------------------------------------------------------------------------
     Search & category filters
     ------------------------------------------------------------------------ */

  function clearFilters() {
    state.query = '';
    state.category = 'all';
    els.searchInput.value = '';
    render();
  }

  els.searchInput.addEventListener('input', () => {
    state.query = els.searchInput.value;
    render();
  });

  els.searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && els.searchInput.value) {
      e.preventDefault();
      clearFilters();
    }
  });

  els.chips.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip-btn');
    if (!btn) return;
    const category = btn.dataset.category;
    state.category = category;
    render();
    const sameChip = Array.from(els.chips.querySelectorAll('.chip-btn')).find(
      (chip) => chip.dataset.category === category
    );
    if (sameChip) sameChip.focus({ preventScroll: true });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (document.querySelector('dialog[open]')) return;
    e.preventDefault();
    els.searchInput.focus();
    els.searchInput.select();
  });

  /* ------------------------------------------------------------------------
     Drag-and-drop & keyboard reordering
     ------------------------------------------------------------------------ */

  let drag = null;

  function resetCardVisual(card) {
    card.classList.remove('dragging');
    card.style.width = '';
    card.style.height = '';
    card.style.left = '';
    card.style.top = '';
  }

  function onHandlePointerDown(e) {
    const handle = e.target.closest ? e.target.closest('.drag-handle') : null;
    if (!handle || handle.disabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const card = handle.closest('.card');
    if (!card) return;

    e.preventDefault();

    const rect = card.getBoundingClientRect();
    const placeholder = document.createElement('div');
    placeholder.className = 'card-placeholder';
    placeholder.style.height = rect.height + 'px';
    card.parentNode.insertBefore(placeholder, card);

    drag = {
      card,
      handle,
      placeholder,
      pointerId: e.pointerId,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      changed: false,
    };

    card.classList.add('dragging');
    card.style.width = rect.width + 'px';
    card.style.height = rect.height + 'px';
    card.style.left = rect.left + 'px';
    card.style.top = rect.top + 'px';
    document.body.classList.add('is-dragging');

    try {
      handle.setPointerCapture(e.pointerId);
    } catch (err) { /* ignore */ }

    handle.addEventListener('pointermove', onDragMove);
    handle.addEventListener('pointerup', onDragEnd);
    handle.addEventListener('pointercancel', onDragCancel);
  }

  function onDragMove(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.sqrt(dx * dx + dy * dy) < 3) return;
    drag.moved = true;

    drag.card.style.left = (e.clientX - drag.offsetX) + 'px';
    drag.card.style.top = (e.clientY - drag.offsetY) + 'px';

    const under = document.elementFromPoint(e.clientX, e.clientY);
    if (!under) return;

    const targetCard = under.closest('.card:not(.dragging)');
    if (!targetCard || !els.grid.contains(targetCard)) return;

    const rect = targetCard.getBoundingClientRect();
    let insertBefore;
    if (e.clientY < rect.top + rect.height * 0.35) insertBefore = true;
    else if (e.clientY > rect.top + rect.height * 0.65) insertBefore = false;
    else insertBefore = e.clientX < rect.left + rect.width / 2;

    const ph = drag.placeholder;
    if (insertBefore) {
      if (ph.nextElementSibling !== targetCard) {
        els.grid.insertBefore(ph, targetCard);
        drag.changed = true;
      }
    } else if (ph.previousElementSibling !== targetCard) {
      els.grid.insertBefore(ph, targetCard.nextElementSibling);
      drag.changed = true;
    }
  }

  function detachDragListeners(d) {
    d.handle.removeEventListener('pointermove', onDragMove);
    d.handle.removeEventListener('pointerup', onDragEnd);
    d.handle.removeEventListener('pointercancel', onDragCancel);
    try {
      d.handle.releasePointerCapture(d.pointerId);
    } catch (err) { /* ignore */ }
  }

  function onDragEnd(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const d = drag;
    drag = null;

    detachDragListeners(d);
    resetCardVisual(d.card);
    document.body.classList.remove('is-dragging');

    if (d.moved && d.changed) {
      d.placeholder.replaceWith(d.card);
      commitOrderFromDom();
    } else {
      d.placeholder.remove();
    }
  }

  function onDragCancel(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const d = drag;
    drag = null;

    detachDragListeners(d);
    resetCardVisual(d.card);
    document.body.classList.remove('is-dragging');
    d.placeholder.remove();
  }

  function commitOrderFromDom() {
    const ids = Array.from(els.grid.querySelectorAll('.card')).map((el) => el.dataset.id);
    const byId = new Map(state.bookmarks.map((b) => [b.id, b]));
    const reordered = [];
    for (const id of ids) {
      const b = byId.get(id);
      if (b) {
        reordered.push(b);
        byId.delete(id);
      }
    }
    // Keep any bookmarks that are not currently in the DOM (shouldn't happen while unfiltered)
    for (const b of byId.values()) reordered.push(b);

    const changed = reordered.some((b, i) => b !== state.bookmarks[i]);
    if (!changed) return;
    state.bookmarks = reordered;
    saveBookmarks();
  }

  els.grid.addEventListener('pointerdown', onHandlePointerDown);

  els.grid.addEventListener('keydown', (e) => {
    const handle = e.target.closest ? e.target.closest('.drag-handle') : null;
    if (!handle || handle.disabled) return;

    const isPrev = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
    const isNext = e.key === 'ArrowRight' || e.key === 'ArrowDown';
    if (!isPrev && !isNext) return;

    e.preventDefault();
    const card = handle.closest('.card');
    if (!card) return;
    const id = card.dataset.id;
    const index = state.bookmarks.findIndex((b) => b.id === id);
    if (index === -1) return;

    const target = index + (isPrev ? -1 : 1);
    if (target < 0 || target >= state.bookmarks.length) return;

    const list = state.bookmarks;
    const tmp = list[index];
    list[index] = list[target];
    list[target] = tmp;

    saveBookmarks();
    render();

    const newHandle = Array.from(els.grid.querySelectorAll('.drag-handle')).find((h) => {
      const c = h.closest('.card');
      return c && c.dataset.id === id;
    });
    if (newHandle) newHandle.focus({ preventScroll: true });
    const movedCard = newHandle ? newHandle.closest('.card') : null;
    if (movedCard && movedCard.scrollIntoView) {
      movedCard.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });

  /* ------------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------------ */

  function applyTheme(theme) {
    const dark = theme === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
    els.themeToggle.setAttribute('aria-label', label);
    els.themeToggle.title = label;
    if (els.metaThemeColor) els.metaThemeColor.setAttribute('content', dark ? '#0a0a09' : '#faf9f7');
  }

  els.themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) { /* ignore */ }
    applyTheme(next);
  });

  /* ------------------------------------------------------------------------
     Dialog plumbing & init
     ------------------------------------------------------------------------ */

  document.querySelectorAll('dialog').forEach((dialog) => {
    dialog.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  });

  els.addBtn.addEventListener('click', () => openBookmarkDialog());

  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  render();

  if (seedAddCount > 0) {
    toast('Added ' + seedAddCount + ' new tool' + plural(seedAddCount) + ' to your list');
  }
})();
