import { resolveLanguage, filterProjects } from './model.mjs';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const safeURL = value => {
  try { const url = new URL(value); return url.protocol === 'https:' ? escape(url.href) : '#'; } catch { return '#'; }
};

const email = 'nguyenphanhoangquan123@gmail.com';
let saved;
try { saved = localStorage.getItem('portfolio-language'); } catch { /* Preferences are optional. */ }
let language = resolveLanguage(location.search, saved);
let category = 'all';
let selectedProjectId = 'superstore';
let copy;
let projects;
let lastDialogTrigger = null;

const dialog = $('#project-dialog');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const text = key => copy[language][key];

const icons = {
  right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  down: '<path d="M12 4v16m-7-7 7 7 7-7"/>',
  moon: '<path d="M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  history: '<path d="M3 11a9 9 0 1 1 2 7M1 7l2 5 5-2m4-3v5l3 2"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  cap: '<path d="m1 9 11-5 11 5-11 5Zm4 2v6q7 5 14 0v-6m3-1v7"/>',
  stars: '<path d="M10 4Q9 12 2 13q7 0 8 9 1-9 8-9-7-1-8-9Zm9-3q0 5-4 5 4 0 4 5 0-5 4-5-4 0-4-5Z"/>',
  code: '<rect x="2" y="3" width="20" height="18" rx="3"/><path d="M2 8h20M6 5.5h1m2 6-3 3 3 3m6-6 3 3-3 3"/>',
  bars: '<path d="M2 21h20M4 17v-4h3v4m3 0V8h3v9m3 0V3h3v14"/>',
  flow: '<rect x="8" y="2" width="8" height="6" rx="1"/><rect x="2" y="16" width="7" height="6" rx="1"/><rect x="15" y="16" width="7" height="6" rx="1"/><path d="M12 8v4m-7 4v-4h14v4"/>',
  weather: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  route: '<circle cx="5" cy="5" r="3"/><circle cx="19" cy="19" r="3"/><path d="M8 5h9a4 4 0 0 1 0 8H7a3 3 0 0 0 0 6h9"/>',
  news: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 7h10M7 12h10m-10 5h6"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${icons[name]}</svg>`;

$$('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
$('.binding').innerHTML = '<i></i>'.repeat(13);

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' });
function updateClock() { $('.local-clock strong').textContent = clock.format(new Date()); }
updateClock();
setInterval(updateClock, 15000);

const cord = $('.cord');
function setTheme(dark) {
  document.documentElement.classList.toggle('night', dark);
  cord.setAttribute('aria-pressed', String(dark));
  $('meta[name="theme-color"]').content = dark ? '#0e1c33' : '#edf5ff';
}
try { setTheme(localStorage.getItem('portfolio-theme') === 'night'); } catch { setTheme(false); }
let startY;
cord.addEventListener('pointerdown', event => {
  startY = event.clientY;
  cord.setPointerCapture(event.pointerId);
});
cord.addEventListener('pointermove', event => {
  if (startY == null || reducedMotion.matches) return;
  cord.style.translate = '0 ' + Math.max(0, Math.min(90, event.clientY - startY)) + 'px';
});
cord.addEventListener('lostpointercapture', () => {
  startY = null;
  cord.style.translate = '';
});
cord.addEventListener('click', () => {
  const dark = !document.documentElement.classList.contains('night');
  setTheme(dark);
  try { localStorage.setItem('portfolio-theme', dark ? 'night' : 'day'); } catch { /* Optional */ }
  if (!reducedMotion.matches) cord.animate(
    ['translateY(0)', 'translateY(25px)', 'translateY(-9px)', 'translateY(3px)', 'translateY(0)'].map(transform => ({ transform })),
    { duration: 530, easing: 'ease-out' });
});

const sheets = [['heroLead', 'Business Data Analyst'], ['tools', 'SQL · Power BI · Python'], ['interests', 'Business Intelligence']];
let sheetIndex = 0;
function updateSheet() {
  const [label, title] = sheets[sheetIndex];
  $('.sheet-label').textContent = text(label);
  $('.sheet strong').textContent = title;
  $('.sheet-number').textContent = '0' + (sheetIndex + 1) + ' / 03';
}
$('.notebook').addEventListener('click', () => {
  if (!copy) return;
  if (!reducedMotion.matches) {
    const leaf = $('.sheet').cloneNode(true);
    leaf.setAttribute('aria-hidden', 'true');
    leaf.className = 'sheet turning';
    $('.notebook').append(leaf);
    leaf.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(140deg)', opacity: 0 }],
      { duration: 560, easing: 'cubic-bezier(.28,.6,.26,1)' }).onfinish = () => leaf.remove();
  }
  sheetIndex = (sheetIndex + 1) % sheets.length;
  updateSheet();
});

const starCoords = {
  superstore: { x: 495, y: 315 },
  area: { x: 300, y: 195 },
  battery: { x: 195, y: 470 },
  ganh: { x: 745, y: 175 },
  travel: { x: 785, y: 475 },
};

const edgeCatalog = {
  all: [['battery', 'area'], ['area', 'superstore'], ['superstore', 'ganh'], ['ganh', 'travel'], ['area', 'ganh'], ['superstore', 'travel']],
  web: [['battery', 'area'], ['area', 'ganh'], ['ganh', 'travel']],
  data: [['area', 'superstore']],
  ai: [['area', 'ganh'], ['ganh', 'travel']],
};

const baNodes = [
  { id: 'ba-uml', x: 280, y: 245, label: 'UML Diagrams' },
  { id: 'ba-flow', x: 500, y: 340, label: 'Use Case · Activity' },
  { id: 'ba-spec', x: 720, y: 230, label: 'State · Class · Sequence' },
];

function visual(project) {
  if (project.image) return `<img src="./assets/${encodeURIComponent(project.image)}" alt="${escape(text(project.imageKey))}" width="1200" height="750" loading="lazy" decoding="async">`;
  const symbols = ['weather', 'route', 'news'];
  return `<span class="area-wordmark">VietJourney</span><span class="visual-label">${escape(text('visualTravel'))}</span><span class="visual-nodes">${['One', 'Two', 'Three'].map((suffix, index) => `<span class="visual-node">${icon(symbols[index])}<span>${escape(text('travelVisual' + suffix))}</span></span>`).join('')}</span>`;
}

function renderStatusCard({ title, badge, description, skills, showScrumLink = false }) {
  return `<article class="status-panel">
    <div class="status-panel-head">
      <span class="eyebrow">${escape(text('ongoingStatusLabel'))}</span>
      <span class="ongoing-pill">${escape(badge)}</span>
    </div>
    <h3>${escape(title)}</h3>
    <p>${escape(description)}</p>
    <div class="status-skills">
      <span class="eyebrow">${escape(text('relatedSkillsLabel'))}</span>
      <p>${escape(skills)}</p>
    </div>
    ${showScrumLink ? `<button type="button" class="button secondary status-cert-btn" data-cert="scrum">${escape(text('certScrumTitle'))} (${escape(text('certScrumBadge'))})</button>` : ''}
  </article>`;
}

function renderInspector(animate = false) {
  const inspector = $('#star-inspector');
  if (!inspector || !copy) return;

  if (category === 'ba') {
    inspector.innerHTML = renderStatusCard({
      title: text('ongoingBaTitle'),
      badge: text('ongoingBadge'),
      description: text('ongoingBaText'),
      skills: text('baSkills'),
      showScrumLink: true,
    });
  } else {
    const visible = filterProjects(projects, category);
    const project = visible.find(item => item.id === selectedProjectId) || visible[0];
    if (!project) return;
    selectedProjectId = project.id;
    inspector.innerHTML = `<article class="inspector-card">
      <div class="inspector-media ${project.visual ? 'area-visual travel-visual' : ''}">
        ${project.image ? `<img src="./assets/${encodeURIComponent(project.image)}" alt="${escape(text(project.imageKey))}" width="1200" height="750" decoding="async">` : visual(project)}
      </div>
      <div class="inspector-body">
        <div class="project-meta">
          <span class="project-category">${escape(project.categoryLabel[language])}</span>
          ${project.award ? `<span class="award-pill">${escape(project.award)}</span>` : ''}
        </div>
        <h3>${escape(project.title[language])}</h3>
        <p class="inspector-desc">${escape(project.description[language])}</p>
        <div class="stack">${project.stack.map(item => `<span>${escape(item)}</span>`).join('')}</div>
        <div class="inspector-links">
          <button class="button primary" type="button" data-open="${escape(project.id)}">${escape(text('details'))} ${icon('right')}</button>
          <a class="text-link" href="${safeURL(project.source)}" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">&#8599;</span></a>
          ${project.demo ? `<a class="button secondary" href="${safeURL(project.demo)}" target="_blank" rel="noopener noreferrer">${escape(text('website'))} <span aria-hidden="true">&#8599;</span></a>` : ''}
          ${project.evidence ? `<a class="text-link" href="${safeURL(project.evidence)}" target="_blank" rel="noopener noreferrer">${escape(text('evidence'))} <span aria-hidden="true">&#8599;</span></a>` : ''}
        </div>
        ${category === 'ai' ? `<div class="inspector-note"><strong>${escape(text('ongoingBadge'))}:</strong> ${escape(text('ongoingAiNote'))} <span class="note-skills">${escape(text('aiSkills'))}</span></div>` : ''}
      </div>
    </article>`;
  }

  if (animate && !reducedMotion.matches) {
    inspector.firstElementChild?.animate([
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 280, easing: 'cubic-bezier(.22,.82,.28,1)' });
  }
}

function renderStarMap(animateLines = false) {
  const edgeLayer = $('#constellation-edges');
  const nodeLayer = $('#star-nodes');
  const mapStatus = $('#map-status');
  if (!edgeLayer || !nodeLayer || !copy) return;

  if (category === 'ba') {
    edgeLayer.innerHTML = [
      [baNodes[0], baNodes[1]],
      [baNodes[1], baNodes[2]],
    ].map(([a, b]) => `<line class="constellation-edge is-ongoing-edge" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`).join('');

    nodeLayer.innerHTML = baNodes.map(node => `
      <span class="star-node-static" data-pos="${node.id}">
        <span class="star-glyph is-ongoing" aria-hidden="true"></span>
        <span class="star-label">${escape(node.label)}</span>
      </span>`).join('');
    mapStatus.textContent = text('ongoingBadge');
  } else {
    const visible = filterProjects(projects, category);
    if (!visible.some(item => item.id === selectedProjectId)) {
      selectedProjectId = (category === 'all' || category === 'data') && visible.some(item => item.id === 'superstore')
        ? 'superstore'
        : visible[0]?.id;
    }
    const visibleIds = new Set(visible.map(item => item.id));
    const edges = (edgeCatalog[category] || []).filter(([a, b]) => visibleIds.has(a) && visibleIds.has(b));

    edgeLayer.innerHTML = edges.map(([a, b]) => {
      const p1 = starCoords[a];
      const p2 = starCoords[b];
      const isLit = a === selectedProjectId || b === selectedProjectId;
      return `<line class="constellation-edge ${isLit ? 'is-lit' : ''}" data-edge="${a}-${b}" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}"/>`;
    }).join('');

    nodeLayer.innerHTML = visible.map(project => {
      const active = project.id === selectedProjectId;
      return `<button type="button" class="star-point ${active ? 'is-active' : ''}" data-star="${escape(project.id)}" aria-pressed="${active}">
        <span class="star-glyph" aria-hidden="true"></span>
        <span class="star-label">${escape(project.title[language])}</span>
      </button>`;
    }).join('');

    mapStatus.textContent = category === 'ai' ? text('ongoingAiNote') : `${visible.length} ${text('projectCount')}`;
  }

  if (animateLines && !reducedMotion.matches) {
    edgeLayer.querySelectorAll('line').forEach((line, index) => {
      const x1 = Number(line.getAttribute('x1'));
      const y1 = Number(line.getAttribute('y1'));
      const x2 = Number(line.getAttribute('x2'));
      const y2 = Number(line.getAttribute('y2'));
      const length = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
      line.setAttribute('stroke-dasharray', String(length));
      line.animate([
        { strokeDashoffset: length, opacity: 0.25 },
        { strokeDashoffset: 0, opacity: 1 },
      ], { duration: 420, delay: index * 35, fill: 'both', easing: 'cubic-bezier(.22,.82,.28,1)' });
    });
  }
}

function renderMobileProjects() {
  const grid = $('#project-grid');
  if (!grid || !copy) return;

  if (category === 'ba') {
    grid.innerHTML = renderStatusCard({
      title: text('ongoingBaTitle'),
      badge: text('ongoingBadge'),
      description: text('ongoingBaText'),
      skills: text('baSkills'),
      showScrumLink: true,
    });
    $('#project-count').textContent = text('ongoingBadge');
    return;
  }

  const selected = filterProjects(projects, category);
  grid.innerHTML = selected.map(project => `
    <article class="project-card" data-project="${escape(project.id)}">
      <button type="button" class="project-cover ${project.visual ? `area-visual ${project.visual === 'travel' ? 'travel-visual' : ''}` : ''}" data-open="${escape(project.id)}" aria-label="${escape(text('details'))}: ${escape(project.title[language])}">${visual(project)}</button>
      <div class="project-info">
        <div class="project-meta"><span class="project-category">${escape(project.categoryLabel[language])}</span>${project.award ? `<span class="award-pill">${escape(project.award)}</span>` : ''}</div>
        <h3>${escape(project.title[language])}</h3>
        <p>${escape(project.description[language])}</p>
        <span class="project-role">${escape(project.role[language])}</span>
        <div class="stack">${project.stack.map(item => `<span>${escape(item)}</span>`).join('')}</div>
        <div class="project-links">
          <button type="button" data-open="${escape(project.id)}">${escape(text('details'))}</button>
          <a href="${safeURL(project.source)}" target="_blank" rel="noopener noreferrer">GitHub</a>
          ${project.demo ? `<a href="${safeURL(project.demo)}" target="_blank" rel="noopener noreferrer">${escape(text('website'))}</a>` : ''}
        </div>
      </div>
    </article>`).join('') + (category === 'ai' ? renderStatusCard({
      title: text('ai'),
      badge: text('ongoingBadge'),
      description: text('ongoingAiNote'),
      skills: text('aiSkills'),
    }) : '');

  $('#project-count').textContent = `${selected.length} ${text('projectCount')}`;
}

function setLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  document.title = text('title');
  $('meta[name="description"]').content = text('meta');
  $('meta[property="og:description"]').content = text('meta');
  $$('[data-i18n]').forEach(element => { element.textContent = text(element.dataset.i18n); });
  $$('[data-label]').forEach(element => element.setAttribute('aria-label', text(element.dataset.label)));
  $$('[data-alt]').forEach(element => element.setAttribute('alt', text(element.dataset.alt)));
  $$('[data-lang]').forEach(button => { button.setAttribute('aria-pressed', String(button.dataset.lang === language)); button.disabled = false; });
  $('#navigation').setAttribute('aria-label', text('navLabel'));
  $('#copy-status').textContent = '';
  try { localStorage.setItem('portfolio-language', language); } catch { /* Page remains usable without storage. */ }
  updateSheet();
  renderStarMap(false);
  renderInspector(false);
  renderMobileProjects();
}

function showProject(id, trigger = null) {
  const project = projects.find(item => item.id === id);
  if (!project) return;
  lastDialogTrigger = trigger;
  $('#dialog-content').innerHTML = `<div class="dialog-body">
    <p class="eyebrow">${escape(project.categoryLabel[language])}${project.award ? ` · ${escape(project.award)}` : ''}</p>
    <h2 id="dialog-title">${escape(project.title[language])}</h2>
    ${project.image ? `<img src="./assets/${encodeURIComponent(project.image)}" alt="${escape(text(project.imageKey))}">` : ''}
    <p class="dialog-description">${escape(project.description[language])}</p>
    <h3>${escape(text('roleLabel'))}</h3><p>${escape(project.role[language])}</p>
    <ul>${project.details[language].map(detail => `<li>${escape(detail)}</li>`).join('')}</ul>
    <h3>${escape(text('resultLabel'))}</h3><p class="dialog-outcome">${escape(project.outcome[language])}</p>
    <h3>${escape(text('stackLabel'))}</h3><div class="stack">${project.stack.map(item => `<span>${escape(item)}</span>`).join('')}</div>
    <div class="dialog-links"><a class="button primary" href="${safeURL(project.source)}" target="_blank" rel="noopener noreferrer">${escape(text('source'))}</a>${project.demo ? `<a class="button secondary" href="${safeURL(project.demo)}" target="_blank" rel="noopener noreferrer">${escape(text('website'))}</a>` : ''}${project.evidence ? `<a class="button secondary" href="${safeURL(project.evidence)}" target="_blank" rel="noopener noreferrer">${escape(text('evidence'))}</a>` : ''}</div>
  </div>`;
  dialog.showModal();
}

const certs = {
  scrum: { image: 'cert-scrum.jpg', titleKey: 'certScrumTitle', badgeKey: 'certScrumBadge', textKey: 'certScrumText' },
  area303: { image: 'cert-area303.jpg', titleKey: 'certAreaTitle', badgeKey: 'certAreaBadge', textKey: 'certAreaText' },
  aisc26: { image: 'cert-aisc26.png', titleKey: 'certAiscTitle', badgeKey: 'certAiscBadge', textKey: 'certAiscText' },
  tiktok: { image: 'cert-tiktok.jpg', titleKey: 'certTiktokTitle', badgeKey: 'certTiktokBadge', textKey: 'certTiktokText' },
  swin: { image: 'cert-swin-2026.png', titleKey: 'certSwinTitle', badgeKey: 'certSwinTeam', textKey: 'certSwinText' },
};

function showCertificate(id, trigger = null) {
  const cert = certs[id];
  if (!cert || !copy) return;
  lastDialogTrigger = trigger;
  $('#dialog-content').innerHTML = `<div class="dialog-body">
    <p class="eyebrow">${escape(text(cert.badgeKey))}</p>
    <h2 id="dialog-title">${escape(text(cert.titleKey))}</h2>
    <img src="./assets/${encodeURIComponent(cert.image)}" alt="${escape(text(cert.titleKey))}">
    <p class="dialog-description">${escape(text(cert.textKey))}</p>
  </div>`;
  dialog.showModal();
}

$$('[data-lang]').forEach(button => {
  button.disabled = true;
  button.addEventListener('click', () => {
    const url = new URL(location.href);
    url.searchParams.set('lang', button.dataset.lang);
    history.replaceState(history.state, '', url);
    setLanguage(button.dataset.lang);
  });
});

function selectFilter(next) {
  if (!projects) return;
  if (next === category) return;
  category = next;
  if (category === 'all' || category === 'data') selectedProjectId = 'superstore';
  $$('[data-filter]').forEach(filter => filter.setAttribute('aria-pressed', String(filter.dataset.filter === category)));
  renderStarMap(true);
  renderInspector(true);
  renderMobileProjects();
}

$$('[data-filter]').forEach(button => button.addEventListener('click', () => selectFilter(button.dataset.filter)));
$$('.gallery a').forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  selectFilter(link.dataset.room || 'all');
  if (!link.dataset.room || reducedMotion.matches) return;
  event.preventDefault();
  link.classList.add('opening');
  const bounds = link.getBoundingClientRect();
  const zoom = Math.max(innerWidth / bounds.width, innerHeight / bounds.height) * 1.35;
  const flight = link.cloneNode(true);
  flight.setAttribute('inert', '');
  flight.setAttribute('aria-hidden', 'true');
  flight.classList.add('door-flight');
  Object.assign(flight.style, {
    width: bounds.width + 'px', height: bounds.height + 'px',
    top: bounds.y + 'px', left: bounds.x + 'px',
  });
  document.body.append(flight);
  const dx = innerWidth / 2 - bounds.x - bounds.width / 2;
  const dy = innerHeight / 2 - bounds.y - bounds.height / 2;
  const end = 'translate(' + dx + 'px,' + dy + 'px) scale(' + zoom + ')';
  const travel = flight.animate([
    { transform: 'none' }, { transform: 'none', offset: .17 },
    { transform: end, opacity: 1, offset: .74 }, { transform: end, opacity: 0 }
  ], { duration: 880, easing: 'ease-in-out', fill: 'both' });
  setTimeout(() => {
    history.pushState(null, '', '#projects');
    $('#projects').focus({ preventScroll: true });
    $('#projects').scrollIntoView({ behavior: 'instant' });
  }, 535);
  travel.onfinish = () => {
    flight.remove();
    link.classList.remove('opening');
  };
}));

$('#star-nodes')?.addEventListener('click', event => {
  const star = event.target.closest('[data-star]');
  if (!star || !projects) return;
  const id = star.dataset.star;
  if (id === selectedProjectId) return;
  selectedProjectId = id;
  $$('#star-nodes [data-star]').forEach(node => {
    const active = node.dataset.star === selectedProjectId;
    node.classList.toggle('is-active', active);
    node.setAttribute('aria-pressed', String(active));
  });
  $$('#constellation-edges line').forEach(line => {
    const pair = (line.dataset.edge || '').split('-');
    line.classList.toggle('is-lit', pair.includes(selectedProjectId));
  });
  renderInspector(true);
});

$('#projects').addEventListener('click', event => {
  const trigger = event.target.closest('[data-open]');
  if (trigger) showProject(trigger.dataset.open, trigger);
});

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-cert]');
  if (trigger) showCertificate(trigger.dataset.cert, trigger);
});

$('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  lastDialogTrigger?.focus({ preventScroll: true });
  lastDialogTrigger = null;
});

const menu = $('.menu-button');
function closeMenu() { menu.setAttribute('aria-expanded', 'false'); $('#navigation').classList.remove('open'); }
menu.addEventListener('click', () => {
  const expanded = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(expanded));
  $('#navigation').classList.toggle('open', expanded);
});
$$('#navigation a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); }
});
document.addEventListener('click', event => { if (!event.target.closest('.nav-wrap')) closeMenu(); });

$('#copy-email').addEventListener('click', async () => {
  if (!copy) return;
  try {
    await navigator.clipboard.writeText(email);
    $('#copy-status').textContent = text('copied');
    $('#copy-email').classList.add('is-copied');
    setTimeout(() => $('#copy-email').classList.remove('is-copied'), 1600);
  } catch { $('#copy-status').textContent = text('copyFailed'); }
});

const header = $('.site-header');
const navLinks = $$('#navigation a');
const sections = navLinks.map(link => $(link.hash));
function syncHeader() {
  header.classList.toggle('scrolled', window.scrollY > 12);
  const active = sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .36);
  navLinks.forEach((link, i) => {
    if (active === i) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', syncHeader, { passive: true });
syncHeader();

const timeline = $$('.story-timeline li');
const storyYear = $('.story-year');
const storyPeriod = $('.story-period');
const counter = $('.story-counter');
const dial = $('.dial');
const line = $('.story-timeline');
let currentMilestone = timeline[0];
let storyFrame;
function syncStory() {
  storyFrame = undefined;
  const bounds = line.getBoundingClientRect();
  const offset = Math.max(0, Math.min(bounds.height, innerHeight * .5 - bounds.top));
  if (!reducedMotion.matches && bounds.bottom > 0 && bounds.top < innerHeight) {
    dial.style.rotate = (offset * .09) + 'deg';
    line.style.setProperty('--progress', offset + 'px');
  }
  const next = timeline.findLast(item => item.getBoundingClientRect().top <= innerHeight * .5) ?? timeline[0];
  if (next === currentMilestone) return;
  currentMilestone.removeAttribute('aria-current');
  next.setAttribute('aria-current', 'step');
  const index = timeline.indexOf(next);
  const direction = index > timeline.indexOf(currentMilestone) ? 1 : -1;
  currentMilestone = next;
  counter.querySelector('strong').textContent = String(index + 1).padStart(2, '0');
  counter.querySelector('progress').value = index + 1;
  const previous = storyYear.textContent;
  storyYear.replaceChildren(...Array.from(next.dataset.year, (digit, i) => {
    const span = document.createElement('span');
    span.textContent = digit;
    if (digit !== previous[i] && !reducedMotion.matches) {
      span.dataset.previous = previous[i];
      span.animate([{ transform: 'translateY(' + direction * 100 + '%)' }, { transform: 'translateY(0)' }],
        { duration: 540, easing: 'cubic-bezier(.22,.82,.28,1)' });
    }
    return span;
  }));
  storyYear.classList.toggle('reverse', direction === -1);
  storyPeriod.textContent = next.querySelector('time').textContent;
  if (!reducedMotion.matches) storyPeriod.animate([
    { opacity: 0, transform: 'translateY(65%)' }, { opacity: 1, transform: 'translateY(0)' }
  ], { duration: 350, easing: 'ease-out' });
}
function scheduleStory() { storyFrame ??= requestAnimationFrame(syncStory); }
window.addEventListener('scroll', scheduleStory, { passive: true });
window.addEventListener('resize', scheduleStory);
scheduleStory();

window.addEventListener('popstate', () => {
  if (!copy) return;
  const requested = resolveLanguage(location.search, language);
  if (requested !== language) setLanguage(requested);
});

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.animate([
        { opacity: 0, transform: 'translateY(40px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 690, delay: (entry.target.matches('.doorway, .cert-card') ? [...entry.target.parentElement.children].indexOf(entry.target) % 4 * 70 : 0), fill: 'backwards', easing: 'cubic-bezier(.22,.82,.28,1)' });
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  $$('.gallery-heading, .doorway, .work-heading, .starmap-frame, .star-inspector, .cert-card, .skill-group, .about-copy, .contact-grid > *').forEach(el => observer.observe(el));
}

try {
  const response = await fetch('./api/portfolio', { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('Portfolio unavailable');
  const payload = await response.json();
  if (!payload.copy?.vi || !payload.copy?.en || !Array.isArray(payload.projects)) throw new Error('Invalid portfolio response');
  ({ copy, projects } = payload);
  setLanguage(language);
  renderStarMap(true);
} catch {
  $('#project-count').textContent = '';
  $('#project-grid').innerHTML = '<p role="status">Chưa tải được dự án / Projects could not be loaded. <a class="text-link" href="https://github.com/HquanhocUIT" target="_blank" rel="noopener noreferrer">GitHub</a></p>';
}
