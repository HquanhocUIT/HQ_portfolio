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

const gallery = $('#work');
const stage = $('.door-stage');
const strip = $('.doors');
const doors = $$('.doorway');
const preview = $('.door-preview');
const room = $('#room');
const roomList = $('#room-projects');
const roomEvidence = $('#room-evidence');
const compact = matchMedia('(max-width: 820px)');
const doorFor = key => doors.find(link => link.dataset.room === key);
const roomFromURL = () => doorFor(new URLSearchParams(location.search).get('room'))?.dataset.room;
let currentRoom;
let highlighted = doors[0];
let travelling = false;

function roomURL(key) {
  const url = new URL(location.href);
  url.hash = '';
  url.searchParams.set('room', key);
  return url;
}

function skillList(key) {
  return [1, 2, 3, 4].map(n => `<li>${escape(text(key + 'Skill' + n))}</li>`).join('');
}

function previewDoor(door) {
  if (!copy || !door) return;
  highlighted = door;
  doors.forEach(item => {
    item.classList.toggle('selected', item === door);
    if (item === door) item.setAttribute('aria-describedby', 'preview-skills');
    else item.removeAttribute('aria-describedby');
  });
  const key = door.dataset.room;
  stage.dataset.preview = key;
  const description = key === 'ai'
    ? `<p id="preview-skills" class="room-status">${escape(text('ongoingStatusLabel'))}</p>`
    : `<p>${escape(text(key + 'Focus'))}</p><ul id="preview-skills">${skillList(key)}</ul>`;
  preview.innerHTML = `<h3>${escape(text(key))}</h3>${description}`;
  for (const dot of $$('.door-dots button')) {
    dot.setAttribute('aria-pressed', String(dot.dataset.dot === key));
  }
}

function centerDoor(door, behavior = 'instant') {
  if (!compact.matches || !strip.clientWidth) return;
  const left = door.offsetLeft + (door.offsetWidth - strip.clientWidth) / 2;
  strip.scrollTo({ left, behavior });
}

function clearPreview() {
  if (!compact.matches) stage.classList.remove('previewing');
}

for (const door of doors) {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.dataset.dot = dot.dataset.label = door.dataset.room;
  dot.setAttribute('aria-label', door.querySelector('.plaque').textContent);
  dot.addEventListener('click', () => centerDoor(door, reducedMotion.matches ? 'instant' : 'smooth'));
  $('.door-dots').append(dot);

  function highlight() {
    if (travelling || !copy) return;
    if (highlighted !== door) previewDoor(door);
    if (!compact.matches) stage.classList.add('previewing');
  }
  door.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') highlight();
  });
  door.addEventListener('pointerleave', clearPreview);
  door.addEventListener('focus', () => {
    if (door.matches(':focus-visible')) {
      highlight();
      centerDoor(door);
    }
  });
  door.addEventListener('blur', clearPreview);
}
strip.addEventListener('scroll', () => {
  if (!compact.matches || travelling) return;
  const center = strip.getBoundingClientRect().left + strip.clientWidth / 2;
  const distance = el => Math.abs(el.getBoundingClientRect().left + el.offsetWidth / 2 - center);
  const nearest = doors.reduce((a, b) => distance(a) < distance(b) ? a : b);
  if (nearest !== highlighted) previewDoor(nearest);
}, { passive: true });
compact.addEventListener('change', () => {
  stage.classList.remove('previewing');
  centerDoor(highlighted);
});

function visual(project) {
  if (project.image) return `<img src="./assets/${encodeURIComponent(project.image)}" alt="${escape(text(project.imageKey))}" width="1200" height="750" decoding="async">`;
  const symbols = ['weather', 'route', 'news'];
  return `<span class="travel-visual"><span class="area-wordmark">VietJourney</span><span class="visual-label">${escape(text('visualTravel'))}</span><span class="visual-nodes">${['One', 'Two', 'Three'].map((suffix, index) => `<span class="visual-node">${icon(symbols[index])}<span>${escape(text('travelVisual' + suffix))}</span></span>`).join('')}</span></span>`;
}

function projectPanel(project) {
  const id = escape(project.id);
  const title = escape(project.title[language]);
  const businessAnalysis = currentRoom === 'ba' && project.gallery?.room === 'ba';
  const categoryLabel = businessAnalysis ? text('ba') : project.categoryLabel[language];
  const description = businessAnalysis ? project.gallery.summary[language] : project.description[language];
  const tags = businessAnalysis ? ['UML', 'Use Case', 'Activity', 'Sequence', 'Class', 'State'] : project.stack;
  const award = project.awardUrl
    ? `<a href="${safeURL(project.awardUrl)}" target="_blank" rel="noopener noreferrer">${escape(project.award)} <span aria-hidden="true">↗</span></a>`
    : escape(project.award ?? '');
  return `<article class="project-panel" data-project="${id}"><div class="panel-inner">
    <div class="panel-copy">
      <div class="panel-meta">${escape(categoryLabel)}${award ? ' · ' + award : ''}</div>
      <h2>${title}</h2>
      ${businessAnalysis ? '' : `<p class="panel-role">${escape(project.role[language])}</p>`}
      <p>${escape(description)}</p>
      <div class="stack">${tags.map(item => `<span>${escape(item)}</span>`).join('')}</div>
      <div class="panel-links">
        <button type="button" class="button primary" data-open="${id}">${escape(text('details'))} ${icon('right')}</button>
        ${project.demo ? `<a href="${safeURL(project.demo)}" target="_blank" rel="noopener noreferrer">${escape(text('website'))} ↗</a>` : ''}
        <a href="${safeURL(project.source)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
      </div>
    </div>
    <button type="button" class="monitor" data-open="${id}" aria-label="${escape(text('details'))} · ${title}">
      <span class="screen">${visual(project)}</span><span class="stand"></span>
    </button>
  </div></article>`;
}

function renderEvidence(gallery) {
  if (!gallery) {
    roomEvidence.replaceChildren();
    return;
  }
  roomEvidence.innerHTML = `<section class="evidence-section" aria-labelledby="evidence-title">
    <h2 id="evidence-title">${escape(text(gallery.heading))}</h2>
    <div class="evidence-grid">
      ${gallery.images.map((image, index) => `<figure class="evidence-figure">
        <button class="evidence-preview${image.portrait ? ' evidence-portrait' : ''}" type="button" data-evidence-index="${index}"
          aria-label="${escape(text('viewImage'))} · ${escape(image.group)} · ${escape(image[language])}"
          aria-haspopup="dialog" aria-controls="project-dialog">
          <img src="./assets/${encodeURIComponent(image.file)}" alt="" loading="lazy" decoding="async">
          <span class="evidence-expand" aria-hidden="true">↗</span>
        </button>
        <figcaption><strong>${escape(image.group)}</strong><span>${escape(image[language])}</span></figcaption>
      </figure>`).join('')}
    </div>
  </section>`;
}

function renderRoom() {
  if (!currentRoom) return;
  document.title = text(currentRoom) + ' — ' + text('title');
  $('#room-title').textContent = text(currentRoom);
  const intro = $('#room-intro');
  const inProgress = currentRoom === 'ai';
  intro.textContent = text(inProgress ? 'ongoingStatusLabel' : currentRoom + 'Intro');
  intro.classList.toggle('room-status', inProgress);
  const selected = filterProjects(projects, currentRoom);
  const panels = selected.map(projectPanel);
  roomList.innerHTML = panels.join('');
  renderEvidence(selected.find(project => project.gallery?.room === currentRoom)?.gallery);
  updatePanels();
}

roomEvidence.addEventListener('click', event => {
  const trigger = event.target.closest('[data-evidence-index]');
  if (!trigger) return;
  const gallery = projects.find(project => project.gallery?.room === currentRoom)?.gallery;
  const image = gallery?.images[Number(trigger.dataset.evidenceIndex)];
  if (!image) return;
  lastDialogTrigger = trigger;
  const asset = './assets/' + encodeURIComponent(image.file);
  $('#dialog-content').innerHTML = `<div class="dialog-body evidence-dialog">
    <h2 id="dialog-title">${escape(image.group)}</h2>
    <p>${escape(image[language])}</p>
    <img src="${asset}" alt="${escape(image[language])}">
    <a class="text-link" href="${asset}" target="_blank" rel="noopener noreferrer">${escape(text('originalImage'))} ↗</a>
  </div>`;
  dialog.showModal();
});

function updatePanels() {
  if (!currentRoom) return;
  const cards = [...roomList.children];
  const bounds = cards.map(card => card.getBoundingClientRect());
  const availableHeight = innerHeight - header.offsetHeight - 36;
  cards.forEach((card, i) => {
    const rect = bounds[i];
    const sticky = !reducedMotion.matches && rect.height < availableHeight;
    card.classList.toggle('pinned', sticky);
    const overlap = sticky && bounds[i+1] ? Math.max(0, Math.min(1, (rect.bottom - bounds[i+1].top) / rect.height)) : 0;
    card.style.setProperty('--overlap', overlap);
  });
}

// Bring a covered project back into view when tabbing through the stack.
roomList.addEventListener('focusin', event => {
  if (!event.target.matches(':focus-visible')) return;
  const card = event.target.closest('.project-panel');
  const next = card?.nextElementSibling;
  if (next && next.getBoundingClientRect().top < event.target.getBoundingClientRect().bottom) {
    card.classList.remove('pinned');
    card.scrollIntoView({ block: 'start', behavior: 'instant' });
    schedulePanels();
  }
});

let panelFrame;
function schedulePanels() {
  if (currentRoom && !panelFrame) panelFrame = requestAnimationFrame(() => {
    panelFrame = null;
    updatePanels();
  });
}
window.addEventListener('scroll', schedulePanels, { passive: true });
window.addEventListener('resize', schedulePanels);
reducedMotion.addEventListener('change', schedulePanels);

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
  previewDoor(highlighted);
  for (const link of $$('.doorway, [data-switch]')) link.href = roomURL(link.dataset.room || link.dataset.switch);
  renderRoom();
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
  oneaquahealth: { image: 'cert-oneaquahealth-2026.webp', titleKey: 'certAquaTitle', badgeKey: 'certAquaBadge', textKey: 'certAquaText' },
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

// Zoom the whole gallery into the open part of the arch so the other doors
// and the wall keep their relative positions during both directions of travel.
const veil = $('.door-veil');
async function animateDoor(door, reverse) {
  const box = door.getBoundingClientRect();
  const wall = gallery.getBoundingClientRect();
  const x = box.left + box.width * .695;
  const y = box.top + box.height * .55;
  const zoom = Math.max(innerWidth / (box.width * .405), innerHeight / (box.height * .64));
  const end = 'translate(' + (innerWidth / 2 - x) + 'px,' + (innerHeight / 2 - y) + 'px) scale(' + zoom + ')';
  gallery.style.transformOrigin = (x - wall.left) + 'px ' + (y - wall.top) + 'px';
  door.classList.add('opening');
  const timing = { duration: reverse ? 1170 : 1540, fill: 'both', direction: reverse ? 'reverse' : 'normal' };
  const leaf = door.querySelector('.door-leaf');
  const animations = [
    leaf.animate([
      { transform: reverse ? 'rotateY(0)' : getComputedStyle(leaf).transform, easing: 'cubic-bezier(.15,.7,.23,1)' },
      { transform: 'rotateY(66deg)', offset: .46 }, { transform: 'rotateY(66deg)' },
    ], timing),
    gallery.animate([
      { transform: 'none' },
      { transform: 'none', offset: .36, easing: 'cubic-bezier(.61,.01,.73,.26)' },
      { transform: end },
    ], timing),
    veil.animate([{ opacity: 0 }, { opacity: 0, offset: .88 }, { opacity: 1 }], timing),
  ];
  await Promise.allSettled(animations.map(animation => animation.finished));
  animations.forEach(animation => animation.cancel());
  door.classList.remove('opening');
  gallery.style.transformOrigin = '';
}

function displayRoom(key) {
  currentRoom = key;
  document.body.classList.toggle('in-room', !!key);
  room.hidden = !key;
  document.title = text('title');
  if (key) renderRoom();
  else {
    roomList.replaceChildren();
    roomEvidence.replaceChildren();
  }
  syncHeader();
  scheduleStory();
}

async function navigate(key, { push = false, home = false, animate = true } = {}) {
  if (travelling || !copy || key === currentRoom) return;
  if (dialog.open) dialog.close();
  closeMenu();
  stage.classList.remove('previewing');
  const door = doorFor(key || currentRoom);
  const entering = !currentRoom && !!key;
  const returning = !key && !home;
  const motion = animate && !reducedMotion.matches;
  travelling = true;
  document.documentElement.classList.add('travelling');
  try {
    if (entering) {
      centerDoor(door);
      if (motion) await animateDoor(door, false);
    }
    if (returning && motion) await veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 230 }).finished;
    if (push) {
      if (entering) {
        const back = new URL(location.href);
        back.hash = 'work';
        history.replaceState(history.state, '', back);
        history.pushState({ fromDoors: true }, '', roomURL(key));
      } else {
        // Switching disciplines stays within the same gallery visit.
        history.replaceState(history.state, '', roomURL(key));
      }
    }
    displayRoom(key);
    if (returning) {
      previewDoor(door);
      gallery.scrollIntoView({ block: 'start', behavior: 'instant' });
      centerDoor(door);
      if (motion) await animateDoor(door, true);
      door.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (key) {
        $('#room-title').focus({ preventScroll: true });
        if (motion) {
          veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 330 });
          room.animate([{ transform: 'translateY(42px)' }, { transform: 'none' }],
            { duration: 570, easing: 'cubic-bezier(.2,.8,.24,1)' });
        }
      }
    }
  } finally {
    travelling = false;
    document.documentElement.classList.remove('travelling');
    if (returning) centerDoor(door);
    syncHeader();
    schedulePanels();
    // Back/forward may have been pressed mid-animation.
    if (roomFromURL() !== currentRoom) navigate(roomFromURL(), { animate: false });
  }
}

function backToDoors() {
  if (travelling || !currentRoom) return;
  if (history.state?.fromDoors) {
    history.back();
  } else {
    const url = new URL(location.href);
    url.searchParams.delete('room');
    url.hash = 'work';
    history.replaceState(null, '', url);
    navigate(undefined);
  }
}

document.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !copy) return;
  const link = event.target.closest('a');
  if (!link) return;
  const key = link.dataset.room || link.dataset.switch;
  if (key) {
    event.preventDefault();
    if (currentRoom === key) window.scrollTo({ top: 0 });
    else navigate(key, { push: true });
  } else if (currentRoom && link.matches('[href="#contact"], .return-top, .footer-logo, .back-top')) {
    event.preventDefault();
    $(link.hash).scrollIntoView();
  } else if (currentRoom && link.matches('.room-back')) {
    event.preventDefault();
    backToDoors();
  } else if (currentRoom && link.matches('.brand, #navigation [href="#top"]')) {
    event.preventDefault();
    const url = new URL(location.href);
    url.searchParams.delete('room');
    url.hash = 'top';
    history.pushState(null, '', url);
    navigate(undefined, { home: true });
  }
});

roomList.addEventListener('click', event => {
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
  if (event.key !== 'Escape' || dialog.open) return;
  if (menu.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); }
  else if (currentRoom) backToDoors();
  else clearPreview();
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
const sections = navLinks.map(link => link.hash ? $(link.hash) : null);
function syncHeader() {
  header.classList.toggle('scrolled', window.scrollY > 12);
  const active = currentRoom && $('#contact').getBoundingClientRect().top > innerHeight * .36
    ? navLinks.findIndex(link => link.dataset.switch === currentRoom)
    : sections.findLastIndex(section => section && section.getBoundingClientRect().top <= innerHeight * .36);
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
  if (currentRoom) return;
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
  const key = roomFromURL();
  if (key !== currentRoom) {
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) url.searchParams.set('lang', language);
    history.replaceState(history.state, '', url);
    navigate(key, { home: location.hash === '#top' });
  }
});

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (travelling || reducedMotion.matches) continue;
      const delay = entry.target.matches('.doorway, .cert-card, .skill-group')
        ? [...entry.target.parentElement.children].indexOf(entry.target) % 4 * 65
        : 0;
      entry.target.animate([
        { opacity: 0, transform: 'translateY(32px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 640, delay, fill: 'backwards', easing: 'cubic-bezier(.22,.82,.28,1)' });
    }
  }, { threshold: 0.1 });
  $$('.hero-footer, .gallery-heading, .doorway, .story-timeline li, .story-award, .certifications > .eyebrow, .cert-card, .skill-group, .about-copy, .learning, .contact-grid > *').forEach(el => observer.observe(el));
}

try {
  const response = await fetch('./api/portfolio', { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('Portfolio unavailable');
  const payload = await response.json();
  if (!payload.copy?.vi || !payload.copy?.en || !Array.isArray(payload.projects)) throw new Error('Invalid portfolio response');
  ({ copy, projects } = payload);
  setLanguage(language);
  if (roomFromURL()) {
    displayRoom(roomFromURL());
    schedulePanels();
  } else if (location.hash === '#projects') {
    history.replaceState(null, '', '#work');
    gallery.scrollIntoView({ behavior: 'instant' });
  }
} catch {
  $('#room-error').hidden = false;
}
