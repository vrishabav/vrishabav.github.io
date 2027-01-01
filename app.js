// ---------------------------------------------------------------------------
// 1. Theme toggle
// ---------------------------------------------------------------------------
const themeButton = document.querySelector('#theme');
themeButton.hidden = false;
applyTheme();
function toggleTheme() {
  preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  try { localStorage.setItem('theme', preference); } catch {}
}
themeButton.addEventListener('click', toggleTheme);
systemTheme.addEventListener('change', applyTheme);

// ---------------------------------------------------------------------------
// 2. Scroll spy + reading progress hairline (rAF-throttled, cached offsets)
// ---------------------------------------------------------------------------
const bar = document.getElementById('progressBar');
const navLinks = Array.from(document.querySelectorAll('header nav a'));
const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
let maxScroll = 0;
let sectionTops = [];
let lastActiveId = null;
let scrollRaf = 0;

function measureLayout() {
  maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const y = window.scrollY;
  sectionTops = sections.map(s => ({ id: s.id, top: s.getBoundingClientRect().top + y }));
  updateScroll();
}

function updateScroll() {
  scrollRaf = 0;
  const y = window.scrollY;
  const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
  bar.style.transform = `scaleX(${ratio})`;
  let activeId = sectionTops[0]?.id;
  if (y > 60) {
    const threshold = y + 130;
    for (const s of sectionTops) {
      if (s.top <= threshold) activeId = s.id;
    }
  }
  if (activeId !== lastActiveId) {
    lastActiveId = activeId;
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + activeId));
  }
}

function onScroll() {
  if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScroll);
}

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', measureLayout, { passive: true });
window.addEventListener('load', measureLayout, { once: true });
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(measureLayout).observe(document.body);
}
measureLayout();

// ---------------------------------------------------------------------------
// 3. Lightweight, safe Markdown loader for content/*.md (live on HTTP/HTTPS,
//    graceful static fallback if opened directly via file://)
// ---------------------------------------------------------------------------
function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function inlineMd(text) {
  let out = esc(text);
  out = out.replace(/\\([*_`\\])/g, (_, ch) => `\u0000${ch.charCodeAt(0)}\u0000`);
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\u0000(\d+)\u0000/g, (_, code) => String.fromCharCode(Number(code)));
  return out;
}

const ICONS = {
  cv: '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M5 2.5A1.5 1.5 0 0 0 3.5 4v16A1.5 1.5 0 0 0 5 21.5h14a1.5 1.5 0 0 0 1.5-1.5V8.5L14.5 2.5H5Zm8.5 1.8 5.2 5.2H15a1.5 1.5 0 0 1-1.5-1.5V4.3ZM7.5 12.2a.9.9 0 0 1 .9-.9h7.2a.9.9 0 1 1 0 1.8H8.4a.9.9 0 0 1-.9-.9Zm0 3.8a.9.9 0 0 1 .9-.9h5.2a.9.9 0 1 1 0 1.8H8.4a.9.9 0 0 1-.9-.9Z"/></svg>',
  'google scholar': '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M12 1.8 1 10.6l3.3 2.5A7.6 7.6 0 0 1 12 9.4a7.6 7.6 0 0 1 7.7 3.7L23 10.6 12 1.8Zm0 9.6a5.4 5.4 0 1 0 0 10.8 5.4 5.4 0 0 0 0-10.8Z"/></svg>',
  scholar: '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M12 1.8 1 10.6l3.3 2.5A7.6 7.6 0 0 1 12 9.4a7.6 7.6 0 0 1 7.7 3.7L23 10.6 12 1.8Zm0 9.6a5.4 5.4 0 1 0 0 10.8 5.4 5.4 0 0 0 0-10.8Z"/></svg>',
  openreview: '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M2 4.2A1.2 1.2 0 0 1 3.2 3h5.6c1.2 0 2.3.5 3.2 1.3.9-.8 2-1.3 3.2-1.3h5.6A1.2 1.2 0 0 1 22 4.2v14.1a1.2 1.2 0 0 1-1.2 1.2h-5.6c-1.1 0-2.1.4-2.8 1.1a.6.6 0 0 1-.8 0c-.7-.7-1.7-1.1-2.8-1.1H3.2A1.2 1.2 0 0 1 2 18.3V4.2Zm9.1 2.1c-.6-.6-1.4-1-2.3-1H4.3v11.9h4.5c.9 0 1.7.3 2.3.8V6.3Zm1.8 0V18c.6-.5 1.4-.8 2.3-.8h4.5V5.3h-4.5c-.9 0-1.7.4-2.3 1Z"/></svg>',
  orcid: '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M12 .5a11.5 11.5 0 1 0 0 23 11.5 11.5 0 0 0 0-23ZM7.9 8.1a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Zm-.95 1.55h1.9v8.1h-1.9v-8.1Zm3.85 0h3.15c3 0 4.65 1.85 4.65 4.05s-1.65 4.05-4.65 4.05H10.8v-8.1Zm1.9 1.65v4.8h1.15c1.8 0 2.8-.9 2.8-2.4s-1-2.4-2.8-2.4H12.7Z"/></svg>',
  github: '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-1.95c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.42.36.79 1.07.79 2.15v3.19c0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/></svg>',
  linkedin: '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M4.2 1.5h15.6A2.7 2.7 0 0 1 22.5 4.2v15.6a2.7 2.7 0 0 1-2.7 2.7H4.2a2.7 2.7 0 0 1-2.7-2.7V4.2a2.7 2.7 0 0 1 2.7-2.7ZM7.7 19.2V9.8H4.6v9.4h3.1ZM6.15 8.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Zm13.05 10.7v-5.2c0-2.8-1.5-4.1-3.5-4.1-1.6 0-2.3.9-2.7 1.5V9.8H9.9v9.4h3.1v-5.1c0-1.3.7-2.1 1.7-2.1 1 0 1.4.7 1.4 2.1v5.1h3.1Z"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
};

const siteMeta = {
  cvUrl: 'https://drive.google.com/file/d/1suO8UD2AEUUCw1Bnq6X5qoMWs6V_I8JF/view?usp=drive_link',
  preferredEmail: 'vrishabav06@gmail.com',
};

const diffEl = document.createElement('div');

function normHtml(s) {
  return s.replace(/\s+data-(?:cube-)?wired="1"/g, '').replace(/>\s+</g, '><').trim();
}

function setHtmlIfChanged(id, html) {
  const el = document.getElementById(id);
  if (!el) return false;
  diffEl.innerHTML = html;
  if (normHtml(el.innerHTML) === normHtml(diffEl.innerHTML)) return false;
  el.innerHTML = html;
  return true;
}

function renderContact(md) {
  const lines = md.trim().split(/\r?\n/);
  let name = '', subject = '', tag = '', section = '';
  const profiles = [], emails = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('name:')) { name = line.slice(5).trim(); continue; }
    if (line.startsWith('subject:')) { subject = line.slice(8).trim(); continue; }
    if (line.startsWith('tag:')) { tag = line.slice(4).trim(); continue; }
    if (/^##\s+profiles/i.test(line)) { section = 'profiles'; continue; }
    if (/^##\s+emails/i.test(line)) { section = 'emails'; continue; }
    if (section === 'profiles' && line.startsWith('- ')) {
      const m = line.match(/^-\s+\[([^\]]+)\]\(([^)]+)\)/);
      if (m) profiles.push({ label: m[1], url: m[2] });
    } else if (section === 'emails' && line.startsWith('- ')) {
      const rest = line.slice(2).trim();
      const m = rest.match(/^(\S+@\S+)(?:\s+(.*))?$/);
      if (m) emails.push({ addr: m[1], note: m[2] || '' });
    }
  }

  const cv = profiles.find(p => p.label.toLowerCase() === 'cv');
  if (cv) siteMeta.cvUrl = cv.url;
  if (emails[0]) siteMeta.preferredEmail = emails[0].addr;

  const nameHtml = name.split('|').map(s => esc(s.trim())).join('<br>');
  const subjectHtml = subject.split('|').map(s => esc(s.trim())).join('<br>');
  const profHtml = profiles.map(p => {
    const icon = ICONS[p.label.toLowerCase()] || '';
    return `<a href="${esc(p.url)}">${icon}${esc(p.label)}</a>`;
  }).join('');

  const emailHtml = emails.map((e, i) => {
    if (i === 0) {
      return `<div class="contact-row">
        <a href="mailto:${esc(e.addr)}">${esc(e.addr)}</a>${e.note ? `<small>${esc(e.note)}</small>` : ''}
        <button class="copy-btn" type="button" data-copy="${esc(e.addr)}" aria-label="Copy preferred email" title="Copy email">${ICONS.copy}</button>
      </div>`;
    }
    return `<div><a href="mailto:${esc(e.addr)}">${esc(e.addr)}</a>${e.note ? ` <small>${esc(e.note)}</small>` : ''}</div>`;
  }).join('');

  return setHtmlIfChanged(
    'contactBody',
    `<h1>${nameHtml}</h1><p class="subject">${subjectHtml}</p><nav class="profiles" aria-label="CV and profiles">${profHtml}</nav><div class="contacts">${emailHtml}</div>`
  );
}

function renderAbout(md) {
  const blocks = md.trim().split(/\r?\n\s*\r?\n/);
  const html = blocks.map(block => {
    const b = block.trim();
    if (b.startsWith('## ')) return `<h2>${inlineMd(b.slice(3).trim())}</h2>`;
    if (b.startsWith('> ')) return `<p class="available">${inlineMd(b.replace(/^>\s?/gm, '').trim())}</p>`;
    return `<p>${inlineMd(b.replace(/\r?\n/g, ' '))}</p>`;
  }).join('');
  return setHtmlIfChanged('aboutBody', html);
}

function renderPapers(md) {
  const chunks = md.trim().split(/^###\s+/m).filter(Boolean);
  const html = chunks.map((chunk, idx) => {
    let bibtex = '';
    const clean = chunk.replace(/```bibtex\r?\n([\s\S]*?)```/m, (_, code) => {
      bibtex = code.trim();
      return '';
    });
    const lines = clean.trim().split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const title = lines[0] || '';
    let authors = '', statusText = '', statusClass = 'status';
    for (const l of lines.slice(1)) {
      if (l.startsWith('status:')) { statusText = l.slice(7).trim(); statusClass = 'status'; }
      else if (l.startsWith('prep:')) { statusText = l.slice(5).trim(); statusClass = 'prep'; }
      else if (l.startsWith('accepted:')) { statusText = l.slice(9).trim(); statusClass = 'accepted'; }
      else if (!authors) authors = l;
    }
    const bibId = `bib-${idx}`;
    const linkIcon = '<svg class="paper-link-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg>';
    const titleHtml = inlineMd(title).replace(/<\/a>/, `${linkIcon}</a>`);
    return `<article>
      <h3>${titleHtml}</h3>
      ${authors ? `<p class="authors">${inlineMd(authors)}</p>` : ''}
      <div class="paper-foot">
        ${statusText ? `<span class="meta ${statusClass}">${inlineMd(statusText)}</span>` : ''}
        ${bibtex ? `<button class="cite-toggle" type="button" aria-expanded="false" data-target="${bibId}">BibTeX</button>` : ''}
      </div>
      ${bibtex ? `<div class="bibtex-drawer" id="${bibId}" hidden>
        <button class="copy-btn bibtex-copy" type="button" data-copy-target="${bibId}-code">copy</button>
        <pre id="${bibId}-code">${esc(bibtex)}</pre>
      </div>` : ''}
    </article>`;
  }).join('');
  return setHtmlIfChanged('papersBody', html);
}

function renderProjects(md) {
  const lines = md.trim().split(/\r?\n/);
  const primary = [], more = [];
  let moreTitle = 'More projects', inMore = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('### ')) { inMore = true; moreTitle = line.slice(4).trim(); continue; }
    if (line.startsWith('- ')) {
      const m = line.match(/^-\s+\[([^\]]+)\]\(([^)]+)\)(?:\s*\|\s*(.+))?$/);
      if (m) (inMore ? more : primary).push({ title: m[1], url: m[2], year: (m[3] || '').trim() });
    }
  }
  const primaryHtml = `<div class="list">${primary.map(p =>
    `<div class="proj-row"><a href="${esc(p.url)}">${esc(p.title)}</a>${p.year ? `<time>${esc(p.year)}</time>` : ''}</div>`
  ).join('')}</div>`;
  const moreHtml = more.length ? `<details class="other">
    <summary>${esc(moreTitle)} (${more.length})</summary>
    <div class="other-links">${more.map(p => `<a href="${esc(p.url)}">${esc(p.title)}</a>`).join('')}</div>
  </details>` : '';
  return setHtmlIfChanged('projectsBody', primaryHtml + moreHtml);
}

function renderExperience(md) {
  const chunks = md.trim().split(/^###\s+/m).filter(Boolean);
  const html = chunks.map(chunk => {
    const lines = chunk.trim().split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const head = lines[0] || '';
    const [org, dates] = head.split('|').map(s => s.trim());
    let role = '';
    const bullets = [];
    for (const l of lines.slice(1)) {
      if (l.startsWith('- ')) bullets.push(l.slice(2).trim());
      else if (!role) role = l.replace(/^\*|\*$/g, '');
    }
    const isCurrent = /\b(present|current|ongoing)\b/i.test(dates || '');
    const roleHtml = esc(role).replace(/\((Prof\.[^)]+)\)/g, '(<span class="advisor">$1</span>)');
    return `<article${isCurrent ? ' class="current"' : ''}>
      <div class="item">
        <h3>${esc(org)}</h3>
        ${dates ? `<span class="dates">${esc(dates)}</span>` : ''}
      </div>
      ${role ? `<p class="role-line">${roleHtml}</p>` : ''}
      ${bullets.length ? `<ul>${bullets.map(b => `<li>${inlineMd(b)}</li>`).join('')}</ul>` : ''}
    </article>`;
  }).join('');
  return setHtmlIfChanged('experienceBody', html);
}

function renderAchievements(md) {
  const items = md.trim().split(/\r?\n/).map(l => l.trim()).filter(l => l.startsWith('- ')).map(l => l.slice(2).trim());
  return setHtmlIfChanged(
    'achievementsBody',
    `<ul class="achievements">${items.map(i => `<li>${inlineMd(i)}</li>`).join('')}</ul>`
  );
}

function renderMisc(md) {
  const blocks = md.trim().split(/\r?\n\s*\r?\n/);
  const html = blocks.map(b => `<p>${inlineMd(b.trim().replace(/\r?\n/g, ' '))}</p>`).join('')
    .replace(/<a href="([^"]+)">([^<]*speedcubing[^<]*)<\/a>/i, '<a id="cubeTrigger" class="cube-trigger" href="$1">$2</a>');
  return setHtmlIfChanged('miscBody', html);
}

function attachMiscCubeTrigger() {
  const container = document.getElementById('miscBody');
  const link = Array.from(container.querySelectorAll('a')).find(a => /speedcubing/i.test(a.textContent));
  if (link) {
    link.id = 'cubeTrigger';
    link.classList.add('cube-trigger');
    wireCubeTrigger(link);
  }
}

function wireDynamicControls() {
  document.querySelectorAll('[data-copy], [data-copy-target]').forEach(btn => {
    if (btn.dataset.wired) return;
    btn.dataset.wired = '1';
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || document.getElementById(btn.dataset.copyTarget)?.textContent || '';
      try { await navigator.clipboard.writeText(text); } catch {}
      const orig = btn.innerHTML;
      btn.textContent = '✓';
      btn.classList.add('copied');
      setTimeout(() => { btn.innerHTML = orig; btn.classList.remove('copied'); }, 1400);
    });
  });

  document.querySelectorAll('.cite-toggle').forEach(btn => {
    if (btn.dataset.wired) return;
    btn.dataset.wired = '1';
    btn.addEventListener('click', () => {
      const drawer = document.getElementById(btn.dataset.target);
      const open = drawer.hidden;
      drawer.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  attachMiscCubeTrigger();
}

async function loadAllContent() {
  // Always wire fallback controls first so file:// previews stay 100% interactive.
  wireDynamicControls();
  if (location.protocol === 'file:') return;
  const files = ['contact', 'about', 'papers', 'projects', 'experience', 'achievements', 'misc'];
  try {
    const texts = await Promise.all(files.map(async name => {
      const res = await fetch(`content/${name}.md`, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`${name}.md (${res.status})`);
      return res.text();
    }));
    const [contact, about, papers, projects, experience, achievements, misc] = texts;
    const changed = [
      renderContact(contact),
      renderAbout(about),
      renderPapers(papers),
      renderProjects(projects),
      renderExperience(experience),
      renderAchievements(achievements),
      renderMisc(misc),
    ].some(Boolean);
    if (changed) {
      wireDynamicControls();
      measureLayout();
    }
  } catch {
    // Keep the static HTML fallback if any fetch fails.
  }
}

// ---------------------------------------------------------------------------
// 5. Quick-jump command palette (/)
// ---------------------------------------------------------------------------
const dialog = document.getElementById('cmd');
const cmdInput = document.getElementById('cmdInput');
const cmdList = document.getElementById('cmdList');
function getCommands() {
  const list = [
    { label: 'About', hint: '#about', run: () => location.hash = '#about' },
    { label: 'Papers', hint: '#papers', run: () => location.hash = '#papers' },
    { label: 'Selected projects', hint: '#projects', run: () => location.hash = '#projects' },
    { label: 'Experience', hint: '#experience', run: () => location.hash = '#experience' },
    { label: 'Technical achievements', hint: '#achievements', run: () => location.hash = '#achievements' },
    { label: 'Outside research', hint: '#outside', run: () => location.hash = '#outside' },
  ];
  if (siteMeta.cvUrl) list.push({ label: 'Open CV (Google Drive)', hint: 'external', run: () => window.open(siteMeta.cvUrl, '_blank') });
  if (siteMeta.preferredEmail) list.push({ label: 'Copy preferred email', hint: siteMeta.preferredEmail, run: () => navigator.clipboard?.writeText(siteMeta.preferredEmail) });
  list.push({ label: 'Toggle light / dark theme', hint: 'theme', run: toggleTheme });
  return list;
}
function renderCommands(q = '') {
  const needle = q.trim().toLowerCase();
  cmdList.innerHTML = '';
  getCommands().filter(c => c.label.toLowerCase().includes(needle) || c.hint.toLowerCase().includes(needle)).forEach(c => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<span>${esc(c.label)}</span><span class="hint">${esc(c.hint)}</span>`;
    b.addEventListener('click', () => { dialog.close(); c.run(); });
    li.appendChild(b);
    cmdList.appendChild(li);
  });
}
function openPalette() {
  renderCommands('');
  cmdInput.value = '';
  dialog.showModal();
  cmdInput.focus();
}
document.getElementById('openCmd').addEventListener('click', openPalette);
cmdInput.addEventListener('input', e => renderCommands(e.target.value));
cmdInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const first = cmdList.querySelector('button');
    if (first) first.click();
  }
});
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
window.addEventListener('keydown', e => {
  if (e.key === '/' && !dialog.open && document.activeElement.tagName !== 'INPUT') {
    e.preventDefault();
    openPalette();
  }
});

// ---------------------------------------------------------------------------
// 6. Interactive Engineering-Notebook Dot Lattice (offscreen base cache +
//    on-demand rAF, 0% idle CPU/GPU)
// ---------------------------------------------------------------------------
(() => {
  const canvas = document.getElementById('gridCanvas');
  const ctx = canvas.getContext('2d');
  const baseCanvas = document.createElement('canvas');
  const baseCtx = baseCanvas.getContext('2d');

  const STEP = 28;
  const CURSOR_R = 145;
  const RIPPLE_SPEED = 360;
  const RIPPLE_BAND = 46;
  const RIPPLE_TTL = 1400;

  let w = 0, h = 0, dpr = 1;
  let offsetX = 0, offsetY = 0, cols = 0, rows = 0;
  let mx = -9999, my = -9999;
  const ripples = [];
  let colors = { base: '', active: '', ripple: '' };

  function refreshColors() {
    const s = getComputedStyle(document.documentElement);
    colors = {
      base: s.getPropertyValue('--grid-dot').trim(),
      active: s.getPropertyValue('--grid-active').trim(),
      ripple: s.getPropertyValue('--grid-ripple').trim(),
    };
  }

  function rebuildBase() {
    baseCanvas.width = canvas.width;
    baseCanvas.height = canvas.height;
    baseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    baseCtx.clearRect(0, 0, w, h);
    baseCtx.fillStyle = colors.base;
    baseCtx.beginPath();
    for (let gy = offsetY; gy < h; gy += STEP) {
      for (let gx = offsetX; gx < w; gx += STEP) {
        baseCtx.moveTo(gx + 1.15, gy);
        baseCtx.arc(gx, gy, 1.15, 0, Math.PI * 2);
      }
    }
    baseCtx.fill();
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    offsetX = (w % STEP) * 0.5;
    offsetY = (h % STEP) * 0.5;
    cols = Math.ceil((w - offsetX) / STEP);
    rows = Math.ceil((h - offsetY) / STEP);
    refreshColors();
    rebuildBase();
    draw(performance.now());
  }

  function addBox(seen, minX, maxX, minY, maxY) {
    const c0 = Math.max(0, Math.floor((minX - offsetX) / STEP));
    const c1 = Math.min(cols - 1, Math.ceil((maxX - offsetX) / STEP));
    const r0 = Math.max(0, Math.floor((minY - offsetY) / STEP));
    const r1 = Math.min(rows - 1, Math.ceil((maxY - offsetY) / STEP));
    for (let r = r0; r <= r1; r++) {
      const rowBase = r * cols;
      for (let c = c0; c <= c1; c++) seen.add(rowBase + c);
    }
  }

  function draw(now) {
    for (let i = ripples.length - 1; i >= 0; i--) {
      if (now - ripples[i].t0 > RIPPLE_TTL) ripples.splice(i, 1);
    }

    // Blit pre-rendered static dot lattice
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(baseCanvas, 0, 0);
    ctx.restore();

    const hasCursor = mx > -999;
    if (!hasCursor && ripples.length === 0) return;

    const seen = new Set();
    if (hasCursor) {
      addBox(seen, mx - CURSOR_R, mx + CURSOR_R, my - CURSOR_R, my + CURSOR_R);
    }
    const activeRipples = ripples.map(rp => {
      const age = Math.max(0, (now - rp.t0) / 1000);
      const front = age * RIPPLE_SPEED;
      const outer = front + RIPPLE_BAND;
      addBox(seen, rp.x - outer, rp.x + outer, rp.y - outer, rp.y + outer);
      return { x: rp.x, y: rp.y, age, front };
    });

    const affected = [];
    for (const key of seen) {
      const rIdx = Math.floor(key / cols);
      const cIdx = key - rIdx * cols;
      const gx = offsetX + cIdx * STEP;
      const gy = offsetY + rIdx * STEP;

      let dx = 0, dy = 0, rad = 1.15, color = colors.base, tickAngle = null, tickLen = 0;
      let touched = false;

      if (hasCursor) {
        const vx = gx - mx, vy = gy - my;
        const dist = Math.hypot(vx, vy);
        if (dist < CURSOR_R && dist > 1) {
          touched = true;
          const f = 1 - dist / CURSOR_R;
          const ease = f * f;
          dx += (vx / dist) * ease * 5.5;
          dy += (vy / dist) * ease * 5.5;
          rad += ease * 0.9;
          if (ease > 0.16) {
            color = colors.active;
            tickAngle = Math.atan2(vy, vx);
            tickLen = ease * 6.5;
          }
        }
      }

      for (const rp of activeRipples) {
        const rdx = gx - rp.x, rdy = gy - rp.y;
        const rd = Math.hypot(rdx, rdy);
        const band = Math.abs(rd - rp.front);
        if (band < RIPPLE_BAND && rd > 1) {
          touched = true;
          const amp = (1 - band / RIPPLE_BAND) * Math.max(0, 1 - rp.age / 1.4);
          dx += (rdx / rd) * amp * 8;
          dy += (rdy / rd) * amp * 8;
          rad += amp * 1.4;
          if (amp > 0.25) color = colors.ripple;
        }
      }

      if (touched) affected.push({ gx, gy, px: gx + dx, py: gy + dy, rad, color, tickAngle, tickLen });
    }

    // Pass 1: erase base dots under affected positions so no ghost dots remain
    for (const d of affected) {
      ctx.clearRect(d.gx - 3, d.gy - 3, 6, 6);
    }

    // Pass 2: draw deflected dots and vector ticks
    ctx.lineWidth = 1.1;
    for (const d of affected) {
      if (d.tickLen > 1.2) {
        const ct = Math.cos(d.tickAngle), st = Math.sin(d.tickAngle);
        ctx.strokeStyle = d.color;
        ctx.beginPath();
        ctx.moveTo(d.px - ct * d.tickLen * 0.4, d.py - st * d.tickLen * 0.4);
        ctx.lineTo(d.px + ct * d.tickLen * 0.6, d.py + st * d.tickLen * 0.6);
        ctx.stroke();
      } else {
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.px, d.py, d.rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  let rafId = 0;
  function animate(now) {
    rafId = 0;
    draw(now);
    if (ripples.length > 0) rafId = requestAnimationFrame(animate);
  }
  function scheduleFrame() {
    if (!rafId) rafId = requestAnimationFrame(animate);
  }

  window.addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    scheduleFrame();
  }, { passive: true });
  window.addEventListener('pointerleave', () => {
    mx = -9999; my = -9999;
    scheduleFrame();
  });
  document.addEventListener('click', e => {
    if (e.target.closest('.pane, header, dialog, a, button')) return;
    ripples.push({ x: e.clientX, y: e.clientY, t0: performance.now() });
    scheduleFrame();
  });
  new MutationObserver(() => {
    refreshColors();
    rebuildBase();
    scheduleFrame();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('resize', resize, { passive: true });
  resize();
})();

// ---------------------------------------------------------------------------
// 7. Solvable 3x3 Speedcube Easter Egg (2s continuous hover on "speedcubing")
// ---------------------------------------------------------------------------
let openCubeDrawerFn = () => {};

function wireCubeTrigger(trigger) {
  if (trigger.dataset.cubeWired) return;
  trigger.dataset.cubeWired = '1';
  let hoverTimer = null;
  const startTimer = () => {
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => openCubeDrawerFn(), 2000);
  };
  const cancelTimer = () => {
    clearTimeout(hoverTimer);
    hoverTimer = null;
  };
  trigger.addEventListener('mouseenter', startTimer);
  trigger.addEventListener('mouseleave', cancelTimer);
  trigger.addEventListener('focus', startTimer);
  trigger.addEventListener('blur', cancelTimer);
}

(() => {
  const drawer = document.getElementById('cubeDrawer');
  const canvas = document.getElementById('cubeCanvas');
  const ctx = canvas.getContext('2d');
  const statusEl = document.getElementById('cubeStatus');
  const scrambleBtn = document.getElementById('cubeScramble');
  const resetBtn = document.getElementById('cubeReset');
  const hideBtn = document.getElementById('cubeHide');
  if (!canvas || !drawer) return;

  const STICKERS = {
    U: '#f6f2e8',
    D: '#e2b548',
    F: '#2b8a6e',
    B: '#2f65a2',
    R: '#c84f36',
    L: '#dc8238',
  };

  function rotVec(v, axis, a) {
    const c = Math.cos(a), s = Math.sin(a);
    const [x, y, z] = v;
    if (axis === 'x') return [x, y * c - z * s, y * s + z * c];
    if (axis === 'y') return [x * c + z * s, y, -x * s + z * c];
    return [x * c - y * s, x * s + y * c, z];
  }

  let cubies = [];
  let wasScrambled = false;
  let camY = -0.62, camX = 0.46;
  let visibleQuads = [];
  let turnAxis = null, turnLayer = 0, turnAngle = 0;
  let snapAnim = null;

  function resetSolved() {
    cubies = [];
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue;
          const faces = [];
          if (y === 1)  faces.push({ n: [0, 1, 0],  c: STICKERS.U });
          if (y === -1) faces.push({ n: [0, -1, 0], c: STICKERS.D });
          if (z === 1)  faces.push({ n: [0, 0, 1],  c: STICKERS.F });
          if (z === -1) faces.push({ n: [0, 0, -1], c: STICKERS.B });
          if (x === 1)  faces.push({ n: [1, 0, 0],  c: STICKERS.R });
          if (x === -1) faces.push({ n: [-1, 0, 0], c: STICKERS.L });
          const allNormals = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
          for (const n of allNormals) {
            if (!faces.some(f => f.n[0] === n[0] && f.n[1] === n[1] && f.n[2] === n[2])) {
              faces.push({ n, c: null });
            }
          }
          cubies.push({ pos: [x, y, z], faces });
        }
      }
    }
  }

  function applyInstantTurn(axis, layer, angle) {
    const axisIdx = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
    for (const c of cubies) {
      if (Math.round(c.pos[axisIdx]) !== layer) continue;
      c.pos = rotVec(c.pos, axis, angle).map(v => Math.round(v));
      for (const f of c.faces) f.n = rotVec(f.n, axis, angle).map(v => Math.round(v));
    }
  }

  function isSolved() {
    const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    for (const d of dirs) {
      let col = null;
      for (const c of cubies) {
        for (const f of c.faces) {
          if (f.c && f.n[0] === d[0] && f.n[1] === d[1] && f.n[2] === d[2]) {
            if (col === null) col = f.c;
            else if (col !== f.c) return false;
          }
        }
      }
    }
    return true;
  }

  function tangentBasis(n) {
    const [nx, ny, nz] = n;
    const up = Math.abs(ny) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const ux = up[1] * nz - up[2] * ny;
    const uy = up[2] * nx - up[0] * nz;
    const uz = up[0] * ny - up[1] * nx;
    const ulen = Math.hypot(ux, uy, uz);
    const u = [ux / ulen, uy / ulen, uz / ulen];
    const v = [ny * u[2] - nz * u[1], nz * u[0] - nx * u[2], nx * u[1] - ny * u[0]];
    return [u, v];
  }

  function project(p) {
    const p1 = rotVec(p, 'y', camY);
    const p2 = rotVec(p1, 'x', camX);
    const scale = 340 / (7.1 - p2[2]);
    return [192 + p2[0] * scale, 192 - p2[1] * scale, p2[2]];
  }

  function drawPoly(pts, fill, stroke, lineWidth) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.lineJoin = 'round'; ctx.stroke(); }
  }

  function pointInQuad(px, py, pts) {
    let pos = 0, neg = 0;
    for (let i = 0; i < 4; i++) {
      const a = pts[i], b = pts[(i + 1) % 4];
      const cross = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
      if (cross >= 0) pos++; else neg++;
    }
    return pos === 4 || neg === 4;
  }

  function draw() {
    ctx.clearRect(0, 0, 384, 384);
    const isDark = document.documentElement.dataset.theme === 'dark';
    const bodyColor = isDark ? '#141519' : '#26231e';
    const seamColor = isDark ? '#282b34' : '#3a352e';
    const axisIdx = turnAxis === 'x' ? 0 : turnAxis === 'y' ? 1 : 2;
    const quads = [];

    for (const c of cubies) {
      const inTurn = turnAxis !== null && Math.round(c.pos[axisIdx]) === turnLayer;
      const pos = inTurn ? rotVec(c.pos, turnAxis, turnAngle) : c.pos;
      for (const f of c.faces) {
        const n = inTurn ? rotVec(f.n, turnAxis, turnAngle) : f.n;
        const nv = rotVec(rotVec(n, 'y', camY), 'x', camX);
        if (nv[2] <= 0.04) continue;
        const [u0, v0] = tangentBasis(f.n);
        const u = inTurn ? rotVec(u0, turnAxis, turnAngle) : u0;
        const v = inTurn ? rotVec(v0, turnAxis, turnAngle) : v0;
        const center = [pos[0] + n[0] * 0.485, pos[1] + n[1] * 0.485, pos[2] + n[2] * 0.485];
        const cp = project(center);
        const makeQuad = (half) => [
          project([center[0] - u[0]*half - v[0]*half, center[1] - u[1]*half - v[1]*half, center[2] - u[2]*half - v[2]*half]),
          project([center[0] + u[0]*half - v[0]*half, center[1] + u[1]*half - v[1]*half, center[2] + u[2]*half - v[2]*half]),
          project([center[0] + u[0]*half + v[0]*half, center[1] + u[1]*half + v[1]*half, center[2] + u[2]*half + v[2]*half]),
          project([center[0] - u[0]*half + v[0]*half, center[1] - u[1]*half + v[1]*half, center[2] - u[2]*half + v[2]*half]),
        ];
        quads.push({
          depth: cp[2],
          basePts: makeQuad(0.482),
          stickerPts: f.c ? makeQuad(0.395) : null,
          color: f.c,
          cubie: c,
          normal: f.n,
        });
      }
    }
    quads.sort((a, b) => a.depth - b.depth);
    visibleQuads = quads;
    for (const q of quads) {
      drawPoly(q.basePts, bodyColor, seamColor, 1.2);
      if (q.stickerPts) drawPoly(q.stickerPts, q.color, null, 0);
    }
  }

  function scrambleCube(nMoves) {
    resetSolved();
    const axes = ['x', 'y', 'z'];
    const layers = [-1, 1];
    let lastAxis = '';
    for (let i = 0; i < nMoves; i++) {
      let axis;
      do { axis = axes[Math.floor(Math.random() * 3)]; } while (axis === lastAxis);
      lastAxis = axis;
      applyInstantTurn(axis, layers[Math.floor(Math.random() * 2)], (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2);
    }
    wasScrambled = !isSolved();
    statusEl.textContent = '';
    draw();
  }

  function animateSnap(now) {
    if (!snapAnim) return;
    const t = Math.min(1, (now - snapAnim.t0) / 145);
    const eased = 1 - Math.pow(1 - t, 3);
    turnAngle = snapAnim.from + (snapAnim.to - snapAnim.from) * eased;
    draw();
    if (t < 1) {
      requestAnimationFrame(animateSnap);
    } else {
      const steps = Math.round(snapAnim.to / (Math.PI / 2));
      if (steps !== 0) {
        applyInstantTurn(turnAxis, turnLayer, steps * (Math.PI / 2));
        if (isSolved()) {
          statusEl.textContent = wasScrambled ? 'solved ✓' : '';
          wasScrambled = false;
        } else {
          wasScrambled = true;
          statusEl.textContent = '';
        }
      }
      turnAxis = null;
      turnAngle = 0;
      snapAnim = null;
      draw();
    }
  }

  let dragMode = null, startX = 0, startY = 0, lastX = 0, lastY = 0;
  let hitCubie = null, hitNormal = null, dragAxis2D = null, dragSign = 1;

  function canvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return [((e.clientX - rect.left) / rect.width) * 384, ((e.clientY - rect.top) / rect.height) * 384];
  }

  canvas.addEventListener('pointerdown', e => {
    if (snapAnim) return;
    const [cx, cy] = canvasCoords(e);
    startX = lastX = cx; startY = lastY = cy;
    canvas.setPointerCapture(e.pointerId);
    let hit = null;
    for (let i = visibleQuads.length - 1; i >= 0; i--) {
      if (visibleQuads[i].color && pointInQuad(cx, cy, visibleQuads[i].basePts)) { hit = visibleQuads[i]; break; }
    }
    if (hit) { dragMode = 'face-pending'; hitCubie = hit.cubie; hitNormal = hit.normal; }
    else { dragMode = 'orbit'; }
  });

  canvas.addEventListener('pointermove', e => {
    if (!dragMode) return;
    const [cx, cy] = canvasCoords(e);
    if (dragMode === 'orbit') {
      camY += (cx - lastX) * 0.009;
      camX = Math.max(-1.3, Math.min(1.3, camX + (cy - lastY) * 0.009));
      lastX = cx; lastY = cy;
      draw();
      return;
    }
    const dx = cx - startX, dy = cy - startY;
    if (dragMode === 'face-pending') {
      if (Math.hypot(dx, dy) < 10) return;
      const [u, v] = tangentBasis(hitNormal);
      const p0 = project(hitCubie.pos);
      const pu = project([hitCubie.pos[0] + u[0], hitCubie.pos[1] + u[1], hitCubie.pos[2] + u[2]]);
      const pv = project([hitCubie.pos[0] + v[0], hitCubie.pos[1] + v[1], hitCubie.pos[2] + v[2]]);
      const su = [pu[0] - p0[0], pu[1] - p0[1]];
      const sv = [pv[0] - p0[0], pv[1] - p0[1]];
      const suN = [su[0] / (Math.hypot(su[0], su[1]) || 1), su[1] / (Math.hypot(su[0], su[1]) || 1)];
      const svN = [sv[0] / (Math.hypot(sv[0], sv[1]) || 1), sv[1] / (Math.hypot(sv[0], sv[1]) || 1)];
      const dotU = dx * suN[0] + dy * suN[1];
      const dotV = dx * svN[0] + dy * svN[1];
      const chosen3D = Math.abs(dotU) >= Math.abs(dotV) ? u : v;
      dragAxis2D = Math.abs(dotU) >= Math.abs(dotV) ? suN : svN;

      const [nx, ny, nz] = hitNormal;
      const [tx, ty, tz] = chosen3D;
      const kx = Math.round(ny * tz - nz * ty);
      const ky = Math.round(nz * tx - nx * tz);
      const kz = Math.round(nx * ty - ny * tx);
      if (kx !== 0) { turnAxis = 'x'; dragSign = kx; turnLayer = Math.round(hitCubie.pos[0]); }
      else if (ky !== 0) { turnAxis = 'y'; dragSign = ky; turnLayer = Math.round(hitCubie.pos[1]); }
      else { turnAxis = 'z'; dragSign = kz; turnLayer = Math.round(hitCubie.pos[2]); }
      dragMode = 'face-turn';
    }
    if (dragMode === 'face-turn') {
      const proj = dx * dragAxis2D[0] + dy * dragAxis2D[1];
      turnAngle = dragSign * (proj / 88) * (Math.PI / 2);
      draw();
    }
  });

  function endDrag() {
    if (dragMode === 'face-turn') {
      const target = Math.round(turnAngle / (Math.PI / 2)) * (Math.PI / 2);
      snapAnim = { from: turnAngle, to: target, t0: performance.now() };
      requestAnimationFrame(animateSnap);
    }
    dragMode = null; hitCubie = null; hitNormal = null;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  let initialized = false;

  openCubeDrawerFn = () => {
    if (!initialized) {
      initialized = true;
      scrambleCube(4);
    } else {
      draw();
    }
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
  };

  scrambleBtn.addEventListener('click', () => { initialized = true; scrambleCube(14); });
  resetBtn.addEventListener('click', () => { initialized = true; resetSolved(); wasScrambled = false; statusEl.textContent = ''; draw(); });
  hideBtn.addEventListener('click', () => { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); });

  new MutationObserver(() => { if (initialized) draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();

loadAllContent();
