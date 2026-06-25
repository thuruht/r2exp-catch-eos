(function () {
  'use strict';

  // ─── CSS ───────────────────────────────────────────────────────────────────
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    #mail-fab {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 9990;
      display: flex;
      flex-direction: column;
      gap: 8px;
      align-items: flex-end;
    }
    .mail-fab-btn {
      display: flex;
      align-items: center;
      gap: 7px;
      background: #0c0108;
      color: #ff1244;
      border: 1px solid rgba(255,18,68,0.38);
      font-family: 'Share Tech Mono', monospace !important;
      font-size: 0.75rem;
      letter-spacing: 0.10em;
      padding: 10px 18px;
      cursor: pointer;
      border-radius: 2px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.7);
      transition: border-color 0.14s, box-shadow 0.14s;
      white-space: nowrap;
    }
    .mail-fab-btn:hover {
      border-color: #ff1244;
      box-shadow: 0 0 16px rgba(255,18,68,0.20), 0 4px 20px rgba(0,0,0,0.7);
    }
    .mail-fab-btn:focus-visible {
      outline: 2px solid #ff1244;
      outline-offset: 2px;
    }
    .mail-fab-btn .mi {
      font-family: 'Material Icons' !important;
      font-size: 15px;
      line-height: 1;
      opacity: 0.85;
    }

    #mail-panel {
      position: fixed;
      bottom: 0;
      right: 24px;
      z-index: 9991;
      width: 520px;
      max-width: calc(100vw - 48px);
      background: #0c0108;
      border: 1px solid rgba(255,18,68,0.28);
      border-bottom: none;
      border-radius: 3px 3px 0 0;
      box-shadow: 0 -8px 40px rgba(0,0,0,0.80);
      display: flex;
      flex-direction: column;
      max-height: 72vh;
    }
    #mail-panel.is-minimized #mail-form { display: none; }
    #mail-panel.is-minimized { max-height: none; }

    #mail-panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 16px;
      background: rgba(255,18,68,0.06);
      border-bottom: 1px solid rgba(255,18,68,0.18);
      cursor: pointer;
      user-select: none;
      flex-shrink: 0;
    }
    #mail-panel-title {
      font-family: 'Orbitron','Share Tech Mono',monospace !important;
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.16em;
      color: #ff1244;
    }
    #mail-panel-header-btns { display: flex; gap: 2px; }
    .mail-hdr-btn {
      background: transparent;
      border: none;
      color: rgba(255,18,68,0.60);
      font-family: 'Share Tech Mono',monospace !important;
      font-size: 0.85rem;
      cursor: pointer;
      padding: 3px 8px;
      border-radius: 2px;
      line-height: 1;
      transition: color 0.1s;
    }
    .mail-hdr-btn:hover { color: #ff1244; }
    .mail-hdr-btn:focus-visible { outline: 1px solid rgba(255,18,68,0.5); }

    #mail-form {
      display: flex;
      flex-direction: column;
      flex: 1;
      overflow: hidden;
    }
    .mail-row {
      display: grid;
      grid-template-columns: 60px 1fr;
      align-items: center;
      border-bottom: 1px solid rgba(255,18,68,0.09);
      min-height: 38px;
      flex-shrink: 0;
    }
    .mail-row label {
      font-family: 'Share Tech Mono',monospace !important;
      font-size: 0.68rem;
      letter-spacing: 0.10em;
      color: #7a5565;
      padding-left: 16px;
    }
    .mail-row input {
      background: transparent;
      border: none;
      outline: none;
      color: #ede5e8;
      font-family: 'Share Tech Mono',monospace !important;
      font-size: 0.84rem;
      caret-color: #ff1244;
      padding: 9px 12px 9px 0;
      width: 100%;
    }
    .mail-row input:focus ~ label,
    .mail-row input:focus { color: #f5f0f2; }
    .mail-row input::placeholder { color: #4a3038; }
    .mail-row input:focus::placeholder { color: #6a4855; }

    #mail-body-wrap {
      flex: 1;
      display: flex;
      min-height: 150px;
      overflow: hidden;
    }
    #mail-body {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      color: #ede5e8;
      font-family: 'Share Tech Mono',monospace !important;
      font-size: 0.84rem;
      caret-color: #ff1244;
      resize: none;
      padding: 12px 16px;
      line-height: 1.6;
    }
    #mail-body::placeholder { color: #4a3038; }

    #mail-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 16px;
      border-top: 1px solid rgba(255,18,68,0.12);
      flex-shrink: 0;
      gap: 10px;
    }
    #mail-status {
      font-family: 'Share Tech Mono',monospace !important;
      font-size: 0.72rem;
      letter-spacing: 0.03em;
      color: #7a5565;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    #mail-footer-btns { display: flex; gap: 8px; flex-shrink: 0; }

    .mail-act-btn {
      display: flex;
      align-items: center;
      gap: 5px;
      font-family: 'Share Tech Mono',monospace !important;
      font-size: 0.72rem;
      letter-spacing: 0.08em;
      cursor: pointer;
      padding: 7px 15px;
      border-radius: 2px;
      transition: border-color 0.14s, color 0.14s, box-shadow 0.14s;
    }
    .mail-act-btn:focus-visible { outline: 2px solid #ff1244; outline-offset: 2px; }
    .mail-act-btn .mi { font-family:'Material Icons' !important; font-size:14px; line-height:1; }
    .mail-act-btn--ghost {
      background: transparent;
      border: 1px solid rgba(255,18,68,0.18);
      color: rgba(255,18,68,0.55);
    }
    .mail-act-btn--ghost:hover { border-color: rgba(255,18,68,0.40); color: #ff1244; }
    .mail-act-btn--send {
      background: transparent;
      border: 1px solid rgba(255,18,68,0.45);
      color: #ff1244;
      box-shadow: 0 0 12px rgba(255,18,68,0.12);
    }
    .mail-act-btn--send:hover {
      border-color: #ff1244;
      box-shadow: 0 0 20px rgba(255,18,68,0.25);
    }
    .mail-act-btn--send:disabled { opacity: 0.40; cursor: not-allowed; box-shadow: none; }
  `;
  document.head.appendChild(styleEl);

  // ─── Detached DOM ──────────────────────────────────────────────────────────
  const fabEl = document.createElement('div');
  fabEl.id = 'mail-fab';
  fabEl.innerHTML = `
    <button class="mail-fab-btn" id="mail-inbox-btn" type="button" style="display:none">
      <span class="mi">inbox</span>INBOX
    </button>
    <button class="mail-fab-btn" id="mail-sent-btn" type="button" style="display:none">
      <span class="mi">send</span>SENT
    </button>
    <button class="mail-fab-btn" id="mail-reply-btn" type="button" style="display:none">
      <span class="mi">reply</span>REPLY
    </button>
    <button class="mail-fab-btn" id="mail-compose-btn" type="button">
      <span class="mi">edit</span>COMPOSE
    </button>
  `;

  const panelEl = document.createElement('div');
  panelEl.id = 'mail-panel';
  panelEl.style.display = 'none';
  panelEl.innerHTML = `
    <div id="mail-panel-header">
      <span id="mail-panel-title">NEW MESSAGE</span>
      <div id="mail-panel-header-btns">
        <button class="mail-hdr-btn" id="mail-min-btn" title="Minimise">─</button>
        <button class="mail-hdr-btn" id="mail-close-btn" title="Close">✕</button>
      </div>
    </div>
    <form id="mail-form" autocomplete="off" novalidate>
      <div class="mail-row">
        <label>FROM</label>
        <input id="mail-from" type="text" placeholder="you@eos-lab.org"
               list="mail-from-list" autocomplete="off" required>
        <datalist id="mail-from-list">
          <option value="box@eos-lab.org">
          <option value="hello@eos-lab.org">
          <option value="mail@mail.eos-lab.org">
          <option value="hello@ruby.eos-lab.org">
        </datalist>
      </div>
      <div class="mail-row">
        <label>TO</label>
        <input id="mail-to" type="text" placeholder="recipient@example.com" required>
      </div>
      <div class="mail-row">
        <label>CC</label>
        <input id="mail-cc" type="text" placeholder="">
      </div>
      <div class="mail-row">
        <label>SUBJECT</label>
        <input id="mail-subject" type="text" placeholder="Subject" required>
      </div>
      <div id="mail-body-wrap">
        <textarea id="mail-body" placeholder="Write your message..." required></textarea>
      </div>
      <div id="mail-footer">
        <span id="mail-status"></span>
        <div id="mail-footer-btns">
          <button class="mail-act-btn mail-act-btn--ghost" id="mail-discard-btn" type="button">DISCARD</button>
          <button class="mail-act-btn mail-act-btn--send" id="mail-send-btn" type="submit">
            <span class="mi">send</span>SEND
          </button>
        </div>
      </div>
    </form>
  `;

  // ─── State ─────────────────────────────────────────────────────────────────
  let panelOpen = false;
  let minimized = false;
  let currentMeta = null;
  let fetchingMeta = false;

  // ─── Helpers ───────────────────────────────────────────────────────────────
  function q(id) { return document.getElementById(id); }

  function setStatus(msg, color) {
    const el = q('mail-status');
    if (!el) return;
    el.textContent = msg;
    el.style.color = color || 'rgba(122,74,82,0.8)';
  }

  // ─── Route helpers ─────────────────────────────────────────────────────────
  // Returns params when on /:bucket/email/:folder/:file (the single-email view)
  function getEmailFileParams() {
    const m = window.location.pathname.match(/^\/([^/]+)\/email\/([^/]+)\/(.+)$/);
    return m ? { bucket: m[1], folder: m[2], file: m[3] } : null;
  }

  // Returns bucket name when on any email route (home, folder, or file level)
  function getEmailSubBucket() {
    const m = window.location.pathname.match(/^\/([^/]+)\/email(?:\/|$)/);
    return m ? m[1] : null;
  }

  async function fetchEmailMeta(params) {
    const key = `.r2-explorer/emails/${params.folder}/${decodeURIComponent(params.file)}`;
    try {
      const res = await fetch('/api/email-meta?key=' + encodeURIComponent(key));
      if (res.ok) return await res.json();
    } catch (_) {}
    return null;
  }

  // ─── Route change (only safe to call after mount) ──────────────────────────
  function onRouteChange() {
    const replyBtn = q('mail-reply-btn');
    const inboxBtn = q('mail-inbox-btn');
    if (!replyBtn) return; // not mounted yet

    const fileParams = getEmailFileParams();
    const subBucket = getEmailSubBucket();
    // Only show REPLY on received emails (not in the sent folder)
    const isReplyable = fileParams && fileParams.folder !== 'sent';

    replyBtn.style.display = isReplyable ? 'flex' : 'none';
    inboxBtn.style.display = subBucket ? 'flex' : 'none';
    q('mail-sent-btn').style.display = subBucket ? 'flex' : 'none';

    if (fileParams && !fetchingMeta) {
      currentMeta = null;
      fetchingMeta = true;
      fetchEmailMeta(fileParams).then(function (meta) {
        currentMeta = meta;
        fetchingMeta = false;
      });
    } else if (!fileParams) {
      currentMeta = null;
    }
  }

  // ─── Location guard (blocks R2 Explorer's *orgundefined* navigation bug) ────
  (function guardBadNav() {
    function isBadUrl(url) {
      if (!url || typeof url !== 'string') return false;
      try {
        if (/^https?:\/\//i.test(url)) {
          var h = new URL(url).hostname;
          return h === 'undefined' || h === 'null' || h.endsWith('undefined') || h.endsWith('null');
        }
      } catch (_) {}
      return false;
    }
    function recover() {
      try {
        history.replaceState({}, '', window.location.pathname || '/');
        window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
      } catch (_) {}
    }
    // Override href setter on Location.prototype
    try {
      var desc = Object.getOwnPropertyDescriptor(Location.prototype, 'href');
      if (desc && desc.set) {
        var origSet = desc.set;
        Object.defineProperty(Location.prototype, 'href', {
          get: desc.get,
          set: function (url) {
            if (isBadUrl(url)) { setTimeout(recover, 0); return; }
            origSet.call(this, url);
          },
          configurable: true,
        });
      }
    } catch (_) {}
    // Override replace() and assign()
    try {
      ['replace', 'assign'].forEach(function (method) {
        var orig = Location.prototype[method];
        Location.prototype[method] = function (url) {
          if (isBadUrl(url)) { setTimeout(recover, 0); return; }
          return orig.call(this, url);
        };
      });
    } catch (_) {}
  })();

  // ─── History interception (safe before mount — onRouteChange guards itself) ─
  const _push = history.pushState.bind(history);
  const _replace = history.replaceState.bind(history);
  history.pushState = function () { _push.apply(history, arguments); setTimeout(onRouteChange, 60); };
  history.replaceState = function () { _replace.apply(history, arguments); setTimeout(onRouteChange, 60); };
  window.addEventListener('popstate', function () { setTimeout(onRouteChange, 60); });

  // ─── Panel logic (only safe to call after mount) ───────────────────────────
  function openPanel(mode) {
    panelEl.classList.remove('is-minimized');
    minimized = false;
    q('mail-min-btn').textContent = '─';
    setStatus('');

    const titleEl = q('mail-panel-title');
    const fromEl  = q('mail-from');
    const toEl    = q('mail-to');
    const ccEl    = q('mail-cc');
    const subjectEl = q('mail-subject');
    const bodyEl  = q('mail-body');
    const sendBtn = q('mail-send-btn');
    sendBtn.disabled = false;
    sendBtn.innerHTML = '<span class="mi">send</span>SEND';

    if (mode === 'reply' && currentMeta) {
      titleEl.textContent = 'REPLY';
      fromEl.value    = currentMeta.to || '';
      toEl.value      = currentMeta.from || '';
      ccEl.value      = '';
      subjectEl.value = currentMeta.subject
        ? (currentMeta.subject.startsWith('Re:') ? currentMeta.subject : 'Re: ' + currentMeta.subject)
        : '';
      const quoted = (currentMeta.text || '').trim()
        .split('\n').map(function (l) { return '> ' + l; }).join('\n');
      bodyEl.value = '\n\n' + quoted;
      panelEl.dataset.inReplyTo  = currentMeta.messageId || '';
      panelEl.dataset.references = currentMeta.messageId || '';
      setTimeout(function () { bodyEl.setSelectionRange(0, 0); bodyEl.focus(); }, 30);
    } else {
      titleEl.textContent = 'NEW MESSAGE';
      fromEl.value = toEl.value = ccEl.value = subjectEl.value = bodyEl.value = '';
      delete panelEl.dataset.inReplyTo;
      delete panelEl.dataset.references;
      setTimeout(function () { toEl.focus(); }, 30);
    }

    panelEl.style.display = 'flex';
    fabEl.style.display = 'none';
    panelOpen = true;
  }

  function closePanel() {
    panelEl.style.display = 'none';
    fabEl.style.display = 'flex';
    panelOpen = false;
    minimized = false;
  }

  function toggleMinimize() {
    minimized = !minimized;
    panelEl.classList.toggle('is-minimized', minimized);
    q('mail-min-btn').textContent = minimized ? '▲' : '─';
  }

  // ─── Submit ────────────────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();
    const from    = q('mail-from').value.trim();
    const to      = q('mail-to').value.trim();
    const cc      = q('mail-cc').value.trim();
    const subject = q('mail-subject').value.trim();
    const text    = q('mail-body').value;

    if (!from || !to || !subject || !text.trim()) {
      setStatus('✗ FROM, TO, SUBJECT and MESSAGE are required', '#ff6644');
      return;
    }

    const sendBtn = q('mail-send-btn');
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<span class="mi">schedule_send</span>SENDING…';
    setStatus('transmitting…');

    const payload = { from: from, to: to, subject: subject, text: text };
    if (cc) payload.cc = cc;
    if (panelEl.dataset.inReplyTo)  payload.inReplyTo  = panelEl.dataset.inReplyTo;
    if (panelEl.dataset.references) payload.references = panelEl.dataset.references;

    try {
      const res  = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus('✓ SENT  ' + (data.messageId || ''), '#00ff6e');
        setTimeout(closePanel, 1600);
      } else {
        setStatus('✗ ' + (data.error || 'unknown error'), '#ff6644');
        sendBtn.disabled = false;
        sendBtn.innerHTML = '<span class="mi">send</span>SEND';
      }
    } catch (err) {
      setStatus('✗ NETWORK — ' + err.message, '#ff6644');
      sendBtn.disabled = false;
      sendBtn.innerHTML = '<span class="mi">send</span>SEND';
    }
  }

  // ─── Mount — append to DOM FIRST, then attach all event listeners ──────────
  function mount() {
    document.body.appendChild(fabEl);
    document.body.appendChild(panelEl);

    q('mail-form').addEventListener('submit', handleSubmit);

    q('mail-compose-btn').addEventListener('click', function () { openPanel('compose'); });
    q('mail-reply-btn').addEventListener('click', function () { openPanel('reply'); });

    q('mail-inbox-btn').addEventListener('click', function () {
      const bucket = getEmailSubBucket();
      if (!bucket) return;
      history.pushState({}, '', '/' + bucket + '/email/inbox');
      window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
    });

    q('mail-sent-btn').addEventListener('click', function () {
      const bucket = getEmailSubBucket();
      if (!bucket) return;
      history.pushState({}, '', '/' + bucket + '/email/sent');
      window.dispatchEvent(new PopStateEvent('popstate', { state: history.state }));
    });

    q('mail-close-btn').addEventListener('click', closePanel);
    q('mail-discard-btn').addEventListener('click', closePanel);

    q('mail-min-btn').addEventListener('click', function (e) {
      e.stopPropagation();
      toggleMinimize();
    });

    q('mail-panel-header').addEventListener('click', function (e) {
      if (e.target === q('mail-panel-header') || e.target === q('mail-panel-title')) {
        toggleMinimize();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panelOpen && !minimized) closePanel();
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && panelOpen && !minimized) {
        q('mail-form').requestSubmit();
      }
    });

    onRouteChange();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
