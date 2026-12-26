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
let copy;
let projects;
const dialog = $('#project-dialog');
const text = key => copy[language][key];

const icons = {
  weather: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  route: '<circle cx="5" cy="5" r="3"/><circle cx="19" cy="19" r="3"/><path d="M8 5h9a4 4 0 0 1 0 8H7a3 3 0 0 0 0 6h9"/>',
  news: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 7h10M7 12h10m-10 5h6"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${icons[name]}</svg>`;

function visual(project) {
  if (project.image) return `<img src="./assets/${encodeURIComponent(project.image)}" alt="${escape(text(project.imageKey))}" width="1200" height="750" loading="lazy" decoding="async">`;
  const symbols = ['weather', 'route', 'news'];
  return `<span class="area-wordmark">VietJourney</span><span class="visual-label">${escape(text('visualTravel'))}</span><span class="visual-nodes">${['One', 'Two', 'Three'].map((suffix, index) => `<span class="visual-node">${icon(symbols[index])}<span>${escape(text('travelVisual' + suffix))}</span></span>`).join('')}</span>`;
}

function renderProjects() {
  const grid = $('#project-grid');
  if (category === 'ba' || category === 'ai') {
    const isBa = category === 'ba';
    grid.innerHTML = `<div class="ongoing-panel" data-tone="${isBa ? 'sage' : 'copper'}">
      <span class="ongoing-badge">${escape(text('ongoingBadge'))}</span>
      <h3>${escape(text(isBa ? 'ongoingBaTitle' : 'ongoingAiTitle'))}</h3>
      <p>${escape(text(isBa ? 'ongoingBaText' : 'ongoingAiText'))}</p>
    </div>`;
    $('#project-count').textContent = text('ongoingBadge');
    return;
  }
  const selected = filterProjects(projects, category);
  grid.innerHTML = selected.map(project => `
    <article class="project-card" data-project="${escape(project.id)}">
      <button type="button" class="project-cover ${project.visual ? `area-visual ${project.visual === 'travel' ? 'travel-visual' : ''}` : ''}" data-open="${escape(project.id)}" aria-label="${escape(text('details'))}: ${escape(project.title[language])}">${visual(project)}</button>
      <div class="project-info">
        <div class="project-meta"><span class="project-category">${escape(project.categoryLabel[language])}</span>${project.award ? `<span class="award-pill">${escape(project.award)}</span>` : ''}</div>
        <h3>${escape(project.title[language])}</h3><p>${escape(project.description[language])}</p>
        <span class="project-role">${escape(project.role[language])}</span>
        <div class="stack">${project.stack.map(item => `<span>${escape(item)}</span>`).join('')}</div>
        <div class="project-links"><button type="button" data-open="${escape(project.id)}">${escape(text('details'))}</button><a href="${safeURL(project.source)}" target="_blank" rel="noopener noreferrer">GitHub</a></div>
      </div>
    </article>`).join('');
  Array.from(grid.children).forEach((card, index) => {
    card.style.setProperty('--card-index', index);
  });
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
  $('.filters').setAttribute('aria-label', text('filtersLabel'));
  $('#copy-status').textContent = '';
  $$('[data-count-for]').forEach(el => {
    const scope = el.dataset.countFor;
    el.textContent = `${filterProjects(projects, scope).length} ${text('projectCount')}`;
  });
  try { localStorage.setItem('portfolio-language', language); } catch { /* Page remains usable without storage. */ }
  renderProjects();
  if (category !== 'all') renderSky();
}

function showProject(id) {
  const project = projects.find(item => item.id === id);
  if (!project) return;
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

$$('[data-lang]').forEach(button => {
  button.disabled = true;
  button.addEventListener('click', () => {
    const url = new URL(location.href);
    url.searchParams.set('lang', button.dataset.lang);
    history.replaceState(null, '', url);
    setLanguage(button.dataset.lang);
  });
});

const scopes = {
  web: {
    titleKey: 'web', tagKey: 'webTag', bullets: ['webB1', 'webB2', 'webB3', 'webB4'],
    center: [165, 175], color: '#7DD3FC',
    stars: [
      { x: 105, y: 120, id: 'battery', label: 'Battery Shop' },
      { x: 215, y: 100, id: 'ganh', label: 'Gánh Mưu Sinh' },
      { x: 235, y: 215, id: 'area', label: 'Cellaxnet' },
      { x: 115, y: 245, id: 'travel', label: 'Travel Risk AI' },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]],
  },
  data: {
    titleKey: 'data', tagKey: 'dataTag', bullets: ['dataB1', 'dataB2', 'dataB3', 'dataB4'],
    center: [405, 225], color: '#D8B4FE',
    stars: [
      { x: 345, y: 185, id: 'superstore', label: 'Superstore BI' },
      { x: 405, y: 255, id: 'area', label: 'Cellaxnet' },
      { x: 465, y: 195, label: 'OLAP Cube' },
      { x: 430, y: 145, label: 'ETL · SSIS' },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0]],
  },
  ba: {
    titleKey: 'ba', tagKey: 'baTag', bullets: ['baB1', 'baB2', 'baB3', 'baB4'],
    center: [635, 155], color: '#86EFAC', ongoing: true,
    stars: [
      { x: 585, y: 115, label: 'UML' },
      { x: 675, y: 105, label: 'SRS' },
      { x: 690, y: 190, label: 'BPMN' },
      { x: 595, y: 205, label: 'Ongoing' },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0]],
  },
  ai: {
    titleKey: 'ai', tagKey: 'aiTag', bullets: ['aiB1', 'aiB2', 'aiB3', 'aiB4'],
    center: [850, 220], color: '#FDBA74', ongoing: true,
    stars: [
      { x: 790, y: 180, label: 'ML / DL' },
      { x: 855, y: 145, label: 'FastAPI' },
      { x: 915, y: 200, label: 'Vision' },
      { x: 850, y: 270, label: 'Ongoing' },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 3]],
  },
};

const skyStars = [
  [48, 42, 1.3, 0.2], [95, 290, 1.1, 1.4], [148, 52, 1.6, 0.8], [260, 48, 1.2, 2.1], [295, 315, 1.5, 0.5],
  [335, 76, 1.1, 1.9], [390, 46, 1.4, 1.1], [485, 68, 1.7, 2.6], [520, 310, 1.2, 0.4], [555, 58, 1.3, 1.7],
  [615, 325, 1.5, 2.3], [670, 48, 1.2, 0.9], [735, 95, 1.6, 1.5], [760, 305, 1.3, 2.8], [815, 58, 1.1, 0.6],
  [905, 72, 1.7, 1.3], [945, 130, 1.2, 2.2], [940, 315, 1.4, 0.3], [52, 200, 1.1, 2.4], [525, 195, 1.4, 1.0],
  [305, 150, 1.0, 2.7], [735, 245, 1.1, 0.7], [190, 330, 1.3, 1.8], [460, 335, 1.5, 0.1], [895, 340, 1.2, 2.0],
];

const dome = $('#constellation-dome');
const sky = $('#constellation-sky');

function renderSky() {
  if (!sky || !dome || !copy) return;
  const active = scopes[category];
  if (!active) {
    dome.hidden = true;
    return;
  }
  dome.hidden = false;
  dome.dataset.scope = category;
  $('#scope-summary').innerHTML = `
    <div><h3 id="scope-title">${escape(text(active.titleKey))}</h3><p>${escape(text(active.tagKey))}</p></div>
    <ul>${active.bullets.map(key => `<li>${escape(text(key))}</li>`).join('')}</ul>
  `;
  const [rx, ry] = active.center;
  const existingSvg = sky.querySelector('.sky-svg');
  if (existingSvg && existingSvg.dataset.lang === language) {
    existingSvg.dataset.scope = category;
    sky.querySelector('.sky-reticle')?.setAttribute('transform', `translate(${rx} ${ry})`);
    sky.querySelectorAll('[data-sky-scope]').forEach(group => {
      group.classList.toggle('is-active', group.dataset.skyScope === category);
    });
    return;
  }

  const bg = skyStars.map(([x, y, r]) =>
    `<circle class="sky-twinkle" cx="${x}" cy="${y}" r="${r}"/>`
  ).join('');
  const bridges = `<path class="sky-bridge" d="M165 175 L405 225 L635 155 L850 220" />`;
  const constellations = Object.entries(scopes).map(([key, spec]) => {
    const isActive = key === category;
    const lines = spec.edges.map(([a, b]) =>
      `<line x1="${spec.stars[a].x}" y1="${spec.stars[a].y}" x2="${spec.stars[b].x}" y2="${spec.stars[b].y}" />`
    ).join('');
    const nodes = spec.stars.map(star => `
      <g class="star-node ${star.id ? 'is-project-star' : ''}" ${star.id ? `data-open="${star.id}" role="button" tabindex="0" aria-label="${escape(star.label)}"` : ''}>
        <circle class="star-halo" cx="${star.x}" cy="${star.y}" r="10" />
        <circle class="star-core" cx="${star.x}" cy="${star.y}" r="3.8" />
        <text class="star-label" x="${star.x}" y="${star.y - 12}" text-anchor="middle">${escape(star.label)}</text>
      </g>`).join('');
    const titleY = key === 'web' ? 305 : key === 'data' ? 320 : key === 'ba' ? 270 : 325;
    const subtitle = spec.ongoing ? text('ongoingBadge') : `${filterProjects(projects, key).length} ${text('projectCount')}`;
    return `<g class="constellation ${isActive ? 'is-active' : ''}" data-sky-scope="${key}" role="button" tabindex="0" aria-label="${escape(text(spec.titleKey))}">
      <circle cx="${spec.center[0]}" cy="${spec.center[1]}" r="92" fill="transparent" pointer-events="all"/>
      <g class="constellation-lines">${lines}</g>
      ${nodes}
      <text class="constellation-name" x="${spec.center[0]}" y="${titleY}" text-anchor="middle">${escape(text(spec.titleKey))}</text>
      <text class="constellation-sub" x="${spec.center[0]}" y="${titleY + 18}" text-anchor="middle">${escape(subtitle)}</text>
    </g>`;
  }).join('');

  sky.innerHTML = `<svg class="sky-svg" data-scope="${category}" data-lang="${language}" viewBox="0 0 1000 370" role="img" aria-label="${escape(text('skyEyebrow'))}">
    <defs>
      <radialGradient id="sky-spot" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#93c5fd" stop-opacity=".22"/><stop offset="65%" stop-color="#93c5fd" stop-opacity=".05"/><stop offset="100%" stop-color="#93c5fd" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="500" cy="185" r="320" class="celestial-ring"/><circle cx="500" cy="185" r="210" class="celestial-ring"/><circle cx="500" cy="185" r="105" class="celestial-ring"/>
    <path class="celestial-axis" d="M40 185H960M500 20V350"/>
    ${bg}
    ${bridges}
    <g class="sky-reticle" transform="translate(${rx} ${ry})">
      <circle cx="0" cy="0" r="118" fill="url(#sky-spot)"/>
      <circle class="reticle-outer" cx="0" cy="0" r="88"/>
      <circle class="reticle-inner" cx="0" cy="0" r="56"/>
      <path class="reticle-ticks" d="M-98 0h16M82 0h16M0-98v16M0 82v16"/>
    </g>
    ${constellations}
  </svg>`;
}

function selectDiscipline(next, { scroll = false } = {}) {
  category = next;
  $$('[data-filter]').forEach(filter => filter.setAttribute('aria-pressed', String(filter.dataset.filter === category)));
  renderProjects();
  renderSky();
  if (scroll && category !== 'all') {
    dome?.scrollIntoView({ block: 'nearest' });
  }
}

$$('[data-filter]').forEach(button => button.addEventListener('click', () => {
  if (!projects) return;
  const next = button.dataset.filter;
  const isTelescope = button.classList.contains('telescope-card');
  const resolved = (next !== 'all' && category === next) ? 'all' : next;
  selectDiscipline(resolved, { scroll: isTelescope });
}));

if (sky) {
  sky.addEventListener('click', event => {
    const projectStar = event.target.closest('[data-open]');
    if (projectStar) {
      showProject(projectStar.dataset.open);
      return;
    }
    const group = event.target.closest('[data-sky-scope]');
    if (group) selectDiscipline(group.dataset.skyScope);
  });
  sky.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const projectStar = event.target.closest('[data-open]');
    if (projectStar) {
      event.preventDefault();
      showProject(projectStar.dataset.open);
      return;
    }
    const group = event.target.closest('[data-sky-scope]');
    if (group) {
      event.preventDefault();
      selectDiscipline(group.dataset.skyScope);
    }
  });
}

$('#close-sky')?.addEventListener('click', () => {
  const selected = $('.telescope-card[aria-pressed=true]');
  selectDiscipline('all');
  selected?.focus();
});

const certs = {
  scrum: { image: 'cert-scrum.jpg', titleKey: 'certScrumTitle', badgeKey: 'certScrumBadge', textKey: 'certScrumText' },
  area303: { image: 'cert-area303.jpg', titleKey: 'certAreaTitle', badgeKey: 'certAreaBadge', textKey: 'certAreaText' },
  aisc26: { image: 'cert-aisc26.png', titleKey: 'certAiscTitle', badgeKey: 'certAiscBadge', textKey: 'certAiscText' },
  tiktok: { image: 'cert-tiktok.jpg', titleKey: 'certTiktokTitle', badgeKey: 'certTiktokBadge', textKey: 'certTiktokText' },
};

function showCertificate(id) {
  const cert = certs[id];
  if (!cert || !copy) return;
  $('#dialog-content').innerHTML = `<div class="dialog-body">
    <p class="eyebrow">${escape(text(cert.badgeKey))}</p>
    <h2 id="dialog-title">${escape(text(cert.titleKey))}</h2>
    <img src="./assets/${encodeURIComponent(cert.image)}" alt="${escape(text(cert.titleKey))}">
    <p class="dialog-description">${escape(text(cert.textKey))}</p>
  </div>`;
  dialog.showModal();
}

$('#project-grid').addEventListener('click', event => {
  const trigger = event.target.closest('[data-open]');
  if (trigger) showProject(trigger.dataset.open);
});
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-cert]');
  if (trigger) showCertificate(trigger.dataset.cert);
});
$('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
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
const syncHeader = () => header.classList.toggle('scrolled', window.scrollY > 12);
window.addEventListener('scroll', syncHeader, { passive: true });
syncHeader();

window.addEventListener('popstate', () => { if (copy) setLanguage(resolveLanguage(location.search, language)); });

try {
  const response = await fetch('./api/portfolio', { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('Portfolio unavailable');
  const payload = await response.json();
  if (!payload.copy?.vi || !payload.copy?.en || !Array.isArray(payload.projects)) throw new Error('Invalid portfolio response');
  ({ copy, projects } = payload);
  setLanguage(language);
} catch {
  $('#project-count').textContent = '';
  $('#project-grid').innerHTML = '<p role="status">Chưa tải được dự án / Projects could not be loaded. <a class="text-link" href="https://github.com/HquanhocUIT" target="_blank" rel="noopener noreferrer">GitHub</a></p>';
}
