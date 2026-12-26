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

function renderProjectCards(grid, selected) {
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
  $$('[data-count-for]').forEach(el => {
    const scope = el.dataset.countFor;
    el.textContent = `${filterProjects(projects, scope).length} ${text('projectCount')}`;
  });
  try { localStorage.setItem('portfolio-language', language); } catch { /* Page remains usable without storage. */ }
  $$('[data-room]').forEach(button => { button.disabled = false; });
  renderProjectCards($('#project-grid'), projects);
  $('#project-count').textContent = `${projects.length} ${text('projectCount')}`;
  if (room.open) renderRoom(room.dataset.discipline);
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
    history.replaceState(history.state, '', url);
    setLanguage(button.dataset.lang);
  });
});

const room = $('#work-room');
const roomProjects = $('#room-projects');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ongoing = { ba: ['ongoingBaTitle', 'ongoingBaText'], ai: ['ongoingAiTitle', 'ongoingAiText'] };
let activeEntry;

function renderRoom(discipline) {
  room.dataset.discipline = discipline;
  const notes = ['B1', 'B2', 'B3', 'B4'];
  $('#room-summary').innerHTML = `
    <div>
      <p class="eyebrow">${escape(text(discipline + 'Tag'))}</p>
      <h2 id="room-title">${escape(text(discipline))}</h2>
    </div>
    <ul>${notes.map(note => `<li>${escape(text(discipline + note))}</li>`).join('')}</ul>
  `;
  if (ongoing[discipline]) {
    const [title, description] = ongoing[discipline];
    roomProjects.innerHTML = `<section class="room-progress"><span>${escape(text('ongoingBadge'))}</span><h3>${escape(text(title))}</h3><p>${escape(text(description))}</p></section>`;
  } else {
    renderProjectCards(roomProjects, filterProjects(projects, discipline));
  }
}

async function enterDoor(entry) {
  if (reducedMotion.matches) return;
  const doorway = entry.querySelector('.doorway');
  const { left, top, width, height } = doorway.getBoundingClientRect();
  if (!width || !height || top < -height || top > innerHeight) return;
  const flight = document.createElement('div');
  flight.className = 'door-flight';
  flight.dataset.discipline = entry.dataset.room;
  flight.setAttribute('aria-hidden', 'true');
  const movingDoor = doorway.cloneNode(true);
  Object.assign(movingDoor.style, {
    width: `${width}px`, height: `${height}px`, left: `${left}px`, top: `${top}px`,
  });
  flight.append(movingDoor);
  document.body.append(flight);
  const x = (innerWidth - width) / 2 - left;
  const y = (innerHeight - height) / 2 - top;
  const scale = Math.max(innerWidth / width, innerHeight / height) * 1.18;
  try {
    await movingDoor.animate([
      { transform: 'none' },
      { transform: `translate(${x}px,${y}px) scale(${scale})` },
    ], { duration: 690, fill: 'forwards', easing: 'cubic-bezier(.53,.04,.26,1)' }).finished;
  } finally {
    flight.remove();
  }
}

async function openRoom(entry, { fromHistory = false } = {}) {
  if (!projects || room.open || $('.door-flight')) return;
  activeEntry = entry;
  const discipline = entry.dataset.room;
  if (!fromHistory) {
    await enterDoor(entry);
    const url = new URL(location.href);
    url.searchParams.set('room', discipline);
    history.pushState({ ...history.state, openedRoom: true }, '', url);
  }
  renderRoom(discipline);
  room.showModal();
  room.scrollTop = 0;
}

$$('[data-room]').forEach(entry => entry.addEventListener('click', () => openRoom(entry)));
$('#close-room').addEventListener('click', () => room.close());
room.addEventListener('close', () => {
  if (room.open) return;
  const focused = document.activeElement;
  if (focused === document.body || room.contains(focused)) activeEntry?.focus({ preventScroll: true });
  roomProjects.replaceChildren();
  const url = new URL(location.href);
  if (!url.searchParams.has('room')) return;
  if (history.state?.openedRoom) {
    history.back();
  } else {
    url.searchParams.delete('room');
    history.replaceState(null, '', url);
  }
});

const certs = {
  scrum: { image: 'cert-scrum.jpg', titleKey: 'certScrumTitle', badgeKey: 'certScrumBadge', textKey: 'certScrumText' },
  area303: { image: 'cert-area303.jpg', titleKey: 'certAreaTitle', badgeKey: 'certAreaBadge', textKey: 'certAreaText' },
  aisc26: { image: 'cert-aisc26.png', titleKey: 'certAiscTitle', badgeKey: 'certAiscBadge', textKey: 'certAiscText' },
  tiktok: { image: 'cert-tiktok.jpg', titleKey: 'certTiktokTitle', badgeKey: 'certTiktokBadge', textKey: 'certTiktokText' },
  swin: { image: 'cert-swin-2026.png', titleKey: 'certSwinTitle', badgeKey: 'certSwinTeam', textKey: 'certSwinText' },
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

[$('#project-grid'), roomProjects].forEach(grid => grid.addEventListener('click', event => {
  const trigger = event.target.closest('[data-open]');
  if (trigger) showProject(trigger.dataset.open);
}));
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

const timeline = $$('.story-timeline li');
const storyYear = $('.story-year');
const storyPeriod = $('.story-period');
let currentMilestone = timeline[0];
let storyFrame;
function syncStory() {
  storyFrame = undefined;
  const next = timeline.findLast(item => item.getBoundingClientRect().top <= innerHeight * .42) ?? timeline[0];
  if (next === currentMilestone) return;
  currentMilestone.removeAttribute('aria-current');
  next.setAttribute('aria-current', 'step');
  currentMilestone = next;
  storyYear.textContent = next.dataset.year;
  storyPeriod.textContent = next.querySelector('time').textContent;
  if (!reducedMotion.matches) storyYear.animate([
    { opacity: .35, transform: 'translateY(.14em)' },
    { opacity: 1, transform: 'translateY(0)' },
  ], { duration: 280, easing: 'ease-out' });
}
function scheduleStory() { storyFrame ??= requestAnimationFrame(syncStory); }
window.addEventListener('scroll', scheduleStory, { passive: true });
window.addEventListener('resize', scheduleStory);
scheduleStory();

function syncRoomFromURL() {
  const discipline = new URLSearchParams(location.search).get('room');
  const entry = $$('[data-room]').find(item => item.dataset.room === discipline);
  if (entry) openRoom(entry, { fromHistory: true });
  else if (room.open) room.close();
}
window.addEventListener('popstate', () => {
  if (!copy) return;
  const requested = resolveLanguage(location.search, language);
  if (requested !== language) setLanguage(requested);
  syncRoomFromURL();
});

try {
  const response = await fetch('./api/portfolio', { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('Portfolio unavailable');
  const payload = await response.json();
  if (!payload.copy?.vi || !payload.copy?.en || !Array.isArray(payload.projects)) throw new Error('Invalid portfolio response');
  ({ copy, projects } = payload);
  setLanguage(language);
  syncRoomFromURL();
} catch {
  $('#project-count').textContent = '';
  $('#project-grid').innerHTML = '<p role="status">Chưa tải được dự án / Projects could not be loaded. <a class="text-link" href="https://github.com/HquanhocUIT" target="_blank" rel="noopener noreferrer">GitHub</a></p>';
}
