/**
 * AJ Study Hub — AI Mentor Floating Widget
 * Drop ONE script tag into any HTML page to embed the AI Mentor.
 *
 * Usage (add before </body> on any page):
 *   <script src="path/to/mentor-widget.js" data-backend="https://your-render-url.onrender.com"></script>
 *
 * The script reads the backend URL from its own data-backend attribute,
 * so you only set it once — no need to edit this file per-page.
 */
(function () {
  'use strict';

  /* ── CONFIG ── read from script tag attribute ─────────────────── */
  const scriptTag   = document.currentScript ||
    document.querySelector('script[data-backend]');
  const BACKEND_URL = (scriptTag && scriptTag.dataset.backend) ||
    'https://aj-study-hub-ai-mentor.onrender.com';

  /* ── Prevent double-init ──────────────────────────────────────── */
  if (document.getElementById('aj-mentor-widget')) return;

  /* ── STATE ────────────────────────────────────────────────────── */
  let open       = false;
  let streaming  = false;
  let history    = [];   // [{role,content}]

  /* ── INJECT STYLES ────────────────────────────────────────────── */
  const style = document.createElement('style');
  style.textContent = `
/* AJ Mentor Widget — scoped with aj-mw- prefix */
#aj-mentor-fab {
  position:fixed; bottom:24px; right:24px; z-index:99998;
  width:56px; height:56px; border-radius:50%;
  background:linear-gradient(135deg,#4f8ef7,#7c6af7);
  border:none; cursor:pointer; box-shadow:0 4px 20px rgba(79,142,247,.45);
  display:flex; align-items:center; justify-content:center;
  font-size:24px; transition:transform .2s,box-shadow .2s;
  color:#fff;
}
#aj-mentor-fab:hover { transform:scale(1.1); box-shadow:0 6px 28px rgba(79,142,247,.6); }
#aj-mentor-fab .aj-badge {
  position:absolute; top:-2px; right:-2px;
  width:14px; height:14px; border-radius:50%;
  background:#3ecf8e; border:2px solid var(--mw-bg,#0f1117);
  display:none;
}
#aj-mentor-fab.online .aj-badge { display:block; }

#aj-mentor-panel {
  position:fixed; bottom:90px; right:20px; z-index:99999;
  width:min(420px, calc(100vw - 32px));
  height:min(600px, calc(100vh - 110px));
  background:#1a1d27; border:1px solid #2e3248;
  border-radius:16px; display:flex; flex-direction:column;
  box-shadow:0 12px 48px rgba(0,0,0,.7);
  overflow:hidden; transition:opacity .2s,transform .2s;
  opacity:0; transform:translateY(16px) scale(.97);
  pointer-events:none;
  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
  font-size:14px; color:#e2e8f0;
}
#aj-mentor-panel.aj-open {
  opacity:1; transform:translateY(0) scale(1); pointer-events:all;
}

/* header */
.aj-mw-header {
  display:flex; align-items:center; gap:10px;
  padding:12px 14px; background:#141720;
  border-bottom:1px solid #2e3248; flex-shrink:0;
}
.aj-mw-avatar {
  width:32px; height:32px; border-radius:50%;
  background:linear-gradient(135deg,#4f8ef7,#7c6af7);
  display:flex; align-items:center; justify-content:center;
  font-size:12px; font-weight:800; flex-shrink:0; color:#fff;
}
.aj-mw-title { font-weight:700; font-size:14px; flex:1; }
.aj-mw-sub   { font-size:11px; color:#64748b; }
.aj-mw-btns  { display:flex; gap:6px; }
.aj-mw-btn {
  background:none; border:none; cursor:pointer;
  color:#64748b; font-size:16px; padding:2px 4px;
  border-radius:6px; transition:color .15s,background .15s;
}
.aj-mw-btn:hover { color:#e2e8f0; background:#22263a; }

/* upload strip */
.aj-mw-strip {
  display:flex; gap:6px; padding:8px 12px;
  background:#141720; border-bottom:1px solid #2e3248;
  flex-shrink:0;
}
.aj-mw-up {
  flex:1; padding:5px 4px; border-radius:8px;
  background:#22263a; border:1px solid #2e3248;
  color:#94a3b8; font-size:11px; font-weight:600;
  cursor:pointer; text-align:center;
  transition:border-color .15s,color .15s;
}
.aj-mw-up:hover { border-color:#4f8ef7; color:#e2e8f0; }

/* messages */
.aj-mw-msgs {
  flex:1; overflow-y:auto; padding:14px 12px;
  display:flex; flex-direction:column; gap:12px;
  scroll-behavior:smooth;
}
.aj-mw-msgs::-webkit-scrollbar { width:4px; }
.aj-mw-msgs::-webkit-scrollbar-thumb { background:#2e3248; border-radius:2px; }

.aj-mw-msg { display:flex; gap:8px; max-width:100%; }
.aj-mw-msg.aj-user { flex-direction:row-reverse; }
.aj-mw-msg-av {
  width:26px; height:26px; border-radius:50%;
  background:linear-gradient(135deg,#4f8ef7,#7c6af7);
  display:flex; align-items:center; justify-content:center;
  font-size:9px; font-weight:800; flex-shrink:0; color:#fff; margin-top:2px;
}
.aj-mw-msg.aj-user .aj-mw-msg-av {
  background:linear-gradient(135deg,#2d5a8e,#1a3a5c);
}
.aj-mw-bubble {
  background:#1e2235; border:1px solid #2e3248;
  border-radius:10px; padding:10px 12px;
  line-height:1.6; max-width:calc(100% - 38px);
  word-break:break-word; font-size:13px; color:#e2e8f0;
}
.aj-mw-msg.aj-user .aj-mw-bubble {
  background:#1e3a5f; border-color:#2a4a6e;
}
.aj-mw-bubble p { margin:0 0 6px; }
.aj-mw-bubble p:last-child { margin:0; }
.aj-mw-bubble ul { margin:6px 0 6px 16px; }
.aj-mw-bubble li { margin-bottom:3px; }
.aj-mw-bubble strong { color:#e2e8f0; }
.aj-mw-bubble code {
  background:#12151e; border:1px solid #2e3248;
  border-radius:4px; padding:1px 5px; font-size:11px; color:#7dd3fc;
}
.aj-mw-bubble h2,.aj-mw-bubble h3 { color:#4f8ef7; font-size:13px; margin:8px 0 4px; }
.aj-mw-bubble a { color:#4f8ef7; }

/* typing cursor */
.aj-typing::after {
  content:'▋'; animation:aj-blink .7s step-end infinite; color:#4f8ef7;
}
@keyframes aj-blink { 0%,100%{opacity:1} 50%{opacity:0} }

/* loading dots */
.aj-dots { display:flex; gap:4px; padding:3px 0; }
.aj-dots span {
  width:6px; height:6px; border-radius:50%; background:#64748b;
  animation:aj-dot 1.4s ease-in-out infinite;
}
.aj-dots span:nth-child(2){animation-delay:.2s}
.aj-dots span:nth-child(3){animation-delay:.4s}
@keyframes aj-dot{0%,80%,100%{transform:scale(.6);opacity:.4}40%{transform:scale(1);opacity:1}}

/* progress */
.aj-mw-prog {
  padding:6px 12px; background:#141720;
  border-top:1px solid #2e3248; flex-shrink:0;
}
.aj-mw-prog-bar {
  height:3px; background:#22263a; border-radius:2px; overflow:hidden; margin-bottom:4px;
}
.aj-mw-prog-fill {
  height:100%;
  background:linear-gradient(90deg,#4f8ef7,#7c6af7);
  border-radius:2px; transition:width .3s;
  animation:aj-pulse 1.5s ease-in-out infinite;
}
@keyframes aj-pulse{0%,100%{opacity:1}50%{opacity:.5}}
.aj-mw-prog-lbl { font-size:11px; color:#64748b; }

/* url modal */
.aj-mw-url-bg {
  position:fixed; inset:0; background:rgba(0,0,0,.55);
  z-index:100000; display:flex; align-items:center; justify-content:center;
  backdrop-filter:blur(4px);
}
.aj-mw-url-box {
  background:#1a1d27; border:1px solid #2e3248; border-radius:14px;
  padding:20px; width:340px; max-width:90vw;
}
.aj-mw-url-ttl { font-weight:700; font-size:15px; margin-bottom:12px; }
.aj-mw-url-inp {
  width:100%; background:#22263a; border:1px solid #2e3248;
  border-radius:8px; padding:9px 12px; color:#e2e8f0;
  font-size:13px; outline:none; margin-bottom:12px;
  font-family:inherit; box-sizing:border-box;
}
.aj-mw-url-inp:focus { border-color:#4f8ef7; }
.aj-mw-url-btns { display:flex; gap:8px; justify-content:flex-end; }
.aj-mw-url-cancel,.aj-mw-url-go {
  padding:7px 16px; border-radius:8px; border:none;
  font-size:13px; font-weight:600; cursor:pointer;
}
.aj-mw-url-cancel { background:#22263a; color:#94a3b8; }
.aj-mw-url-go     { background:#4f8ef7; color:#fff; }

/* input */
.aj-mw-input-row {
  display:flex; gap:8px; padding:10px 12px;
  background:#141720; border-top:1px solid #2e3248; flex-shrink:0;
}
.aj-mw-field {
  flex:1; background:#22263a; border:1px solid #2e3248;
  border-radius:10px; padding:9px 12px; color:#e2e8f0;
  font-size:13px; resize:none; outline:none; line-height:1.5;
  max-height:100px; overflow-y:auto; font-family:inherit;
  transition:border-color .15s;
}
.aj-mw-field:focus { border-color:#4f8ef7; }
.aj-mw-field::placeholder { color:#475569; }
.aj-mw-send {
  width:36px; height:36px; border-radius:50%;
  background:#4f8ef7; border:none; color:#fff;
  cursor:pointer; display:flex; align-items:center;
  justify-content:center; flex-shrink:0; transition:all .15s;
  align-self:flex-end;
}
.aj-mw-send:hover { background:#3a7ef5; transform:scale(1.06); }
.aj-mw-send:disabled { background:#2e3248; cursor:not-allowed; transform:none; }
.aj-mw-handoff {
  display:flex; align-items:center; gap:6px; padding:0 12px 6px;
  background:#141720; font-size:11px; color:#64748b; flex-shrink:0;
}
.aj-mw-handoff button {
  background:#22263a; border:1px solid #2e3248; color:#cbd5e1;
  border-radius:12px; padding:3px 10px; font-size:11px; cursor:pointer;
}
.aj-mw-handoff button:hover { border-color:#4f8ef7; color:#fff; }
.aj-mw-hint {
  text-align:center; font-size:10px; color:#334155;
  padding:3px 12px 7px; background:#141720; flex-shrink:0;
}
  `;
  document.head.appendChild(style);

  /* ── BUILD DOM ────────────────────────────────────────────────── */
  // FAB button
  const fab = document.createElement('button');
  fab.id = 'aj-mentor-fab';
  fab.title = 'AJ AI Mentor';
  fab.innerHTML = '🤖<span class="aj-badge"></span>';
  document.body.appendChild(fab);

  // Hidden file inputs
  const audioIn = document.createElement('input');
  audioIn.type = 'file'; audioIn.accept = 'audio/*'; audioIn.style.display = 'none';
  const videoIn = document.createElement('input');
  videoIn.type = 'file'; videoIn.accept = 'video/*'; videoIn.style.display = 'none';
  const imageIn = document.createElement('input');
  imageIn.type = 'file'; imageIn.accept = 'image/*'; imageIn.style.display = 'none';
  document.body.append(audioIn, videoIn, imageIn);

  // URL modal
  const urlBg = document.createElement('div');
  urlBg.className = 'aj-mw-url-bg';
  urlBg.style.display = 'none';
  urlBg.innerHTML = `
    <div class="aj-mw-url-box">
      <div class="aj-mw-url-ttl">🔗 Summarise a URL</div>
      <input class="aj-mw-url-inp" id="aj-url-inp" type="url" placeholder="https://example.com/article" />
      <div class="aj-mw-url-btns">
        <button class="aj-mw-url-cancel" id="aj-url-cancel">Cancel</button>
        <button class="aj-mw-url-go" id="aj-url-go">Summarise</button>
      </div>
    </div>`;
  document.body.appendChild(urlBg);

  // Panel
  const panel = document.createElement('div');
  panel.id = 'aj-mentor-panel';
  panel.innerHTML = `
    <div class="aj-mw-header">
      <div class="aj-mw-avatar">AJ</div>
      <div style="flex:1">
        <div class="aj-mw-title">AJ AI Mentor</div>
        <div class="aj-mw-sub">Enterprise Architecture · $0/month</div>
      </div>
      <div class="aj-mw-btns">
        <button class="aj-mw-btn" id="aj-mw-clear" title="Clear chat">🗑</button>
        <button class="aj-mw-btn" id="aj-mw-expand" title="Open full page">⛶</button>
        <button class="aj-mw-btn" id="aj-mw-close" title="Close">✕</button>
      </div>
    </div>
    <div class="aj-mw-strip">
      <button class="aj-mw-up" id="aj-up-audio" title="Upload audio lecture">🎵 Audio</button>
      <button class="aj-mw-up" id="aj-up-video" title="Upload video lecture">🎬 Video</button>
      <button class="aj-mw-up" id="aj-up-image" title="Upload diagram">🖼️ Image</button>
      <button class="aj-mw-up" id="aj-up-url"   title="Summarise a URL">🔗 URL</button>
    </div>
    <div class="aj-mw-msgs" id="aj-mw-msgs"></div>
    <div id="aj-mw-prog" class="aj-mw-prog" style="display:none">
      <div class="aj-mw-prog-bar"><div class="aj-mw-prog-fill" id="aj-mw-fill"></div></div>
      <div class="aj-mw-prog-lbl" id="aj-mw-lbl">Processing…</div>
    </div>
    <div class="aj-mw-input-row">
      <textarea class="aj-mw-field" id="aj-mw-field"
        placeholder="Ask about cloud, security, networking…" rows="1"></textarea>
      <button class="aj-mw-send" id="aj-mw-send">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2">
          <line x1="22" y1="2" x2="11" y2="13"/>
          <polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
      </button>
    </div>
    <div class="aj-mw-handoff">
      <span>Ask in your plan:</span>
      <button id="aj-ask-gpt" title="Open this question in ChatGPT (new tab)">ChatGPT ↗</button>
      <button id="aj-ask-claude" title="Open this question in Claude (new tab)">Claude ↗</button>
    </div>
    <div class="aj-mw-hint">Gemini AI · Jina Reader · Free</div>
  `;
  document.body.appendChild(panel);

  /* ── REFS ─────────────────────────────────────────────────────── */
  const msgs   = panel.querySelector('#aj-mw-msgs');
  const field  = panel.querySelector('#aj-mw-field');
  const sendB  = panel.querySelector('#aj-mw-send');
  const prog   = panel.querySelector('#aj-mw-prog');
  const fill   = panel.querySelector('#aj-mw-fill');
  const lbl    = panel.querySelector('#aj-mw-lbl');
  const urlInp = urlBg.querySelector('#aj-url-inp');

  /* ── HELPERS ──────────────────────────────────────────────────── */
  function md(t) {
    return t
      .replace(/```[\w]*\n?([\s\S]*?)```/g, (_,c) =>
        `<pre style="background:#12151e;padding:8px;border-radius:6px;overflow-x:auto;margin:6px 0"><code>${esc(c.trim())}</code></pre>`)
      .replace(/`([^`]+)`/g, (_,c) => `<code>${esc(c)}</code>`)
      .replace(/^#{1,3} (.+)$/gm, '<strong style="color:#4f8ef7">$1</strong>')
      .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
      .replace(/\*(.+?)\*/g,'<em>$1</em>')
      .replace(/^[-*] (.+)$/gm,'<li>$1</li>')
      .replace(/(<li>[\s\S]*?<\/li>)/g, m => `<ul>${m}</ul>`)
      .replace(/\[(.+?)\]\((https?:\/\/[^\)]+)\)/g,'<a href="$2" target="_blank">$1</a>')
      .replace(/\n\n+/g,'</p><p>').replace(/\n/g,'<br>')
      .replace(/^(.)/,'<p>$1').replace(/(.)$/,'$1</p>');
  }
  function esc(t) {
    return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function addMsg(role, html, streaming) {
    const div = document.createElement('div');
    div.className = `aj-mw-msg${role === 'user' ? ' aj-user' : ''}`;
    const av = document.createElement('div');
    av.className = 'aj-mw-msg-av';
    av.textContent = role === 'user' ? 'You' : 'AJ';
    const bub = document.createElement('div');
    bub.className = 'aj-mw-bubble' + (streaming ? ' aj-typing' : '');
    bub.innerHTML = html;
    div.append(av, bub);
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
    return bub;
  }

  function showLoading() {
    const div = document.createElement('div');
    div.className = 'aj-mw-msg'; div.id = 'aj-mw-loading';
    const av = document.createElement('div');
    av.className = 'aj-mw-msg-av'; av.textContent = 'AJ';
    const bub = document.createElement('div');
    bub.className = 'aj-mw-bubble';
    bub.innerHTML = '<div class="aj-dots"><span></span><span></span><span></span></div>';
    div.append(av, bub); msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }
  function removeLoading() {
    const el = document.getElementById('aj-mw-loading');
    if (el) el.remove();
  }

  let progTimer;
  function showProg(text) {
    prog.style.display = 'block';
    fill.style.width = '0%'; lbl.textContent = text;
    let w = 0;
    progTimer = setInterval(() => {
      w = Math.min(w + Math.random() * 10, 88);
      fill.style.width = w + '%';
    }, 400);
  }
  function hideProg() {
    clearInterval(progTimer);
    fill.style.width = '100%';
    setTimeout(() => prog.style.display = 'none', 500);
  }

  /* ── TOGGLE PANEL ─────────────────────────────────────────────── */
  function togglePanel() {
    open = !open;
    panel.classList.toggle('aj-open', open);
    fab.style.transform = open ? 'rotate(90deg)' : '';
    if (open && msgs.children.length === 0) {
      addMsg('ai', md(
        "👋 **Hi! I'm AJ, your AI Mentor.**\n\n" +
        "Ask me anything about enterprise architecture, cloud, security or networking. " +
        "You can also upload audio/video lectures, diagrams or paste a URL for a study summary."));
    }
  }

  /* ── STATUS CHECK ─────────────────────────────────────────────── */
  async function checkStatus() {
    try {
      const r = await fetch(`${BACKEND_URL}/api/status`,
        { signal: AbortSignal.timeout(8000) });
      if (r.ok) fab.classList.add('online');
      else fab.classList.remove('online');
    } catch (_) { fab.classList.remove('online'); }
  }
  checkStatus();
  setInterval(checkStatus, 60000);

  /* ── CHAT ─────────────────────────────────────────────────────── */
  async function sendMessage(text) {
    if (!text.trim() || streaming) return;
    streaming = true; sendB.disabled = true;
    field.value = ''; field.style.height = 'auto';
    addMsg('user', esc(text));
    history.push({ role: 'user', content: text });
    showLoading();
    let aiText = '', bub = null;
    try {
      const res = await fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: history.slice(-10) })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      removeLoading();
      bub = addMsg('ai', '', true);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        for (const line of dec.decode(value).split('\n')) {
          if (!line.startsWith('data:')) continue;
          const d = line.slice(5).trim();
          if (d === '[DONE]') break;
          try {
            const p = JSON.parse(d);
            if (p.text) { aiText += p.text; bub.innerHTML = md(aiText); bub.classList.add('aj-typing'); msgs.scrollTop = msgs.scrollHeight; }
          } catch (_) {}
        }
      }
      bub && bub.classList.remove('aj-typing');
      history.push({ role: 'assistant', content: aiText });
    } catch (e) {
      removeLoading();
      bub && bub.classList.remove('aj-typing');
      addMsg('ai', `❌ <strong>Error:</strong> ${esc(e.message)}. The AI Mentor backend couldn't answer. ` +
        `Use <strong>ChatGPT ↗</strong> or <strong>Claude ↗</strong> below to ask this question with your own plan.`);
    }
    streaming = false; sendB.disabled = false;
  }

  /* ── HAND-OFF TO CHATGPT / CLAUDE ─────────────────────────────── */
  // Opens the question in the user's own ChatGPT or Claude account (new tab).
  // No API keys involved: it uses whatever plan the user is signed in to.
  const HANDOFF_URLS = {
    chatgpt: q => `https://chatgpt.com/?q=${encodeURIComponent(q)}`,
    claude:  q => `https://claude.ai/new?q=${encodeURIComponent(q)}`
  };
  function lastUserQuestion() {
    for (let i = history.length - 1; i >= 0; i--) {
      const h = history[i];
      if (h.role === 'user' && !h.content.startsWith('[Uploaded:')) return h.content;
    }
    return '';
  }
  function askExternal(service) {
    const q = field.value.trim() || lastUserQuestion();
    if (!q) {
      addMsg('ai', 'Type a question first, then click ChatGPT ↗ or Claude ↗.');
      field.focus();
      return;
    }
    const prompt = 'I am studying enterprise architecture (cloud, security, networking, AI/ML). ' +
      'Explain clearly with a real-world example:\n\n' + q;
    window.open(HANDOFF_URLS[service](prompt.slice(0, 4000)), '_blank', 'noopener');
  }

  /* ── MEDIA UPLOAD ─────────────────────────────────────────────── */
  async function handleMedia(file) {
    const isVid = file.type.startsWith('video/');
    addMsg('user', `${isVid ? '🎬' : '🎵'} <em>${esc(file.name)}</em>`);
    showLoading(); showProg('Transcribing with Groq Whisper (free)…');
    const fd = new FormData(); fd.append('file', file);
    try {
      const res = await fetch(`${BACKEND_URL}/api/transcribe`, { method: 'POST', body: fd });
      hideProg(); removeLoading();
      if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
      const d = await res.json();
      addMsg('ai', md(`## ${isVid ? '🎬' : '🎵'} ${esc(file.name)}\n\n${d.summary}`));
      history.push({ role: 'user', content: `[Uploaded: ${file.name}]` });
      history.push({ role: 'assistant', content: d.summary });
    } catch (e) {
      hideProg(); removeLoading();
      addMsg('ai', `❌ Transcription failed: ${e.message}`);
    }
  }

  async function handleImage(file) {
    addMsg('user', `🖼️ <em>${esc(file.name)}</em>`);
    showLoading(); showProg('Analysing with Gemini Vision (free)…');
    const fd = new FormData(); fd.append('image', file);
    try {
      const res = await fetch(`${BACKEND_URL}/api/describe-image`, { method: 'POST', body: fd });
      hideProg(); removeLoading();
      if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
      const d = await res.json();
      addMsg('ai', md(`## 🖼️ ${esc(file.name)}\n\n${d.analysis}`));
    } catch (e) {
      hideProg(); removeLoading();
      addMsg('ai', `❌ Image analysis failed: ${e.message}`);
    }
  }

  async function handleUrl(url) {
    addMsg('user', `🔗 ${esc(url)}`);
    showLoading(); showProg('Fetching with Jina Reader (free)…');
    try {
      const res = await fetch(`${BACKEND_URL}/api/summarize-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      hideProg(); removeLoading();
      if (!res.ok) { const e = await res.json(); throw new Error(e.error); }
      const d = await res.json();
      addMsg('ai', md(`## 🔗 URL Summary\n\n${d.summary}`));
    } catch (e) {
      hideProg(); removeLoading();
      addMsg('ai', `❌ URL fetch failed: ${e.message}`);
    }
  }

  /* ── EVENTS ───────────────────────────────────────────────────── */
  fab.addEventListener('click', togglePanel);
  panel.querySelector('#aj-mw-close').addEventListener('click', togglePanel);
  panel.querySelector('#aj-mw-expand').addEventListener('click', () => {
    window.open('ai-mentor/', '_blank');
  });
  panel.querySelector('#aj-mw-clear').addEventListener('click', () => {
    history = []; msgs.innerHTML = '';
    addMsg('ai', '🗑️ Chat cleared. What would you like to study next?');
  });

  sendB.addEventListener('click', () => sendMessage(field.value));
  panel.querySelector('#aj-ask-gpt').addEventListener('click', () => askExternal('chatgpt'));
  panel.querySelector('#aj-ask-claude').addEventListener('click', () => askExternal('claude'));
  field.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(field.value); }
  });
  field.addEventListener('input', () => {
    field.style.height = 'auto';
    field.style.height = Math.min(field.scrollHeight, 100) + 'px';
  });

  // Upload buttons
  panel.querySelector('#aj-up-audio').addEventListener('click', () => audioIn.click());
  panel.querySelector('#aj-up-video').addEventListener('click', () => videoIn.click());
  panel.querySelector('#aj-up-image').addEventListener('click', () => imageIn.click());
  panel.querySelector('#aj-up-url').addEventListener('click', () => {
    urlBg.style.display = 'flex'; urlInp.value = ''; urlInp.focus();
  });

  audioIn.addEventListener('change', e => { if (e.target.files[0]) handleMedia(e.target.files[0]); e.target.value = ''; });
  videoIn.addEventListener('change', e => { if (e.target.files[0]) handleMedia(e.target.files[0]); e.target.value = ''; });
  imageIn.addEventListener('change', e => { if (e.target.files[0]) handleImage(e.target.files[0]); e.target.value = ''; });

  // URL modal
  urlBg.querySelector('#aj-url-cancel').addEventListener('click', () => urlBg.style.display = 'none');
  urlBg.querySelector('#aj-url-go').addEventListener('click', () => {
    const u = urlInp.value.trim();
    if (u) { urlBg.style.display = 'none'; handleUrl(u); }
  });
  urlInp.addEventListener('keydown', e => { if (e.key === 'Enter') urlBg.querySelector('#aj-url-go').click(); });
  urlBg.addEventListener('click', e => { if (e.target === urlBg) urlBg.style.display = 'none'; });

  // Paste URL → auto-open modal
  field.addEventListener('paste', e => {
    const t = (e.clipboardData || window.clipboardData).getData('text');
    if (t.startsWith('http')) { e.preventDefault(); urlInp.value = t; urlBg.style.display = 'flex'; }
  });

  // Drag & drop onto panel
  panel.addEventListener('dragover', e => { e.preventDefault(); panel.style.outline = '2px dashed #4f8ef7'; });
  panel.addEventListener('dragleave', () => panel.style.outline = '');
  panel.addEventListener('drop', e => {
    e.preventDefault(); panel.style.outline = '';
    const f = e.dataTransfer.files[0];
    if (!f) return;
    if (f.type.startsWith('audio/') || f.type.startsWith('video/')) handleMedia(f);
    else if (f.type.startsWith('image/')) handleImage(f);
    else addMsg('ai', '⚠️ Please drop an audio, video or image file.');
  });

})();
