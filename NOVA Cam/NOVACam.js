/* ══════════════════════════════════════════════════════
   🌌 NOVA Cam — Constellation Camera Overlay | JS
   Même DA que NOVA Chat : cadre discret, étoiles, fil de
   constellation — et une "supernova" en guise d'alerte.
   ══════════════════════════════════════════════════════ */
'use strict';

let fieldData = {};
let lastBgKey = '';

const fd = k => fieldData[k];

const SIZES = {
  '16:9': { w: 640, h: 360 },
  '1:1':  { w: 480, h: 480 },
  '9:16': { w: 270, h: 480 },
};

// Palette Pack-NOVA — identique à NOVA Alert et NOVA Chat, pour que les
// 3 overlays réagissent dans exactement la même couleur au même instant
// (StreamElements diffuse le même onEventReceived à tous les widgets).
const EV_COLOR = {
  follow: '#ffb877',
  sub:    '#ff9d9d',
  resub:  '#ff8a8a',
  gift:   '#ffcf7a',
  bits:   '#ffe28a',
  don:    '#f2b880',
  raid:   '#ffa94d',
  host:   '#ffc078',
};

const EV_LABEL = {
  follow: ['NOUVELLE ÉTOILE', 'BIENVENUE'],
  sub:    ['ÉTOILE LIÉE', 'REJOINT LA CONSTELLATION'],
  resub:  ['FIDÈLE À L\'ORBITE'],
  gift:   ['CADEAU STELLAIRE'],
  bits:   ['ÉCLAT DE LUMIÈRE'],
  don:    ['SUPERNOVA'],
  raid:   ['CONSTELLATION EN VUE'],
  host:   ['SIGNAL REÇU'],
};

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ── Thème ────────────────────────────────────────────────
function applyTheme() {
  const R = document.documentElement;

  const fmt = fd('camFormat') || '16:9';
  if (fmt === 'custom') {
    R.style.setProperty('--cw', (parseInt(fd('camWidth'), 10) || 640) + 'px');
    R.style.setProperty('--ch', (parseInt(fd('camHeight'), 10) || 360) + 'px');
  } else {
    const s = SIZES[fmt] || SIZES['16:9'];
    R.style.setProperty('--cw', s.w + 'px');
    R.style.setProperty('--ch', s.h + 'px');
  }

  R.style.setProperty('--radius',      (fd('cornerRadius')  || 10)   + 'px');
  R.style.setProperty('--frame-thick', (parseInt(fd('frameThickness'), 10) || 16) + 'px');
  R.style.setProperty('--frame-bg',     fd('frameBgColor')  || '#05070f');
  R.style.setProperty('--frame-bg-opacity', (parseInt(fd('frameBgOpacity'), 10) || 90) / 100);
  R.style.setProperty('--line-color',   fd('lineColor')     || '#4d6fa8');
  R.style.setProperty('--line-opacity', (parseInt(fd('lineOpacity'), 10) || 60) / 100);
  R.style.setProperty('--star-size',   (fd('starSize')      || 7)    + 'px');
  R.style.setProperty('--star-glow',   (fd('starGlow')      || 12)   + 'px');
  R.style.setProperty('--star-color',   fd('starColor')     || '#8ec8ff');
  R.style.setProperty('--nametag-op',  (parseInt(fd('nametagOpacity'), 10) || 85) / 100);

  const badge = document.getElementById('live-badge');
  badge.classList.toggle('show', fd('showLiveBadge') !== false);

  const tag = document.getElementById('cam-nametag');
  const tagEl = document.getElementById('cam-nametext');
  tag.classList.toggle('show', fd('showNametag') !== false);
  tagEl.textContent = fd('channelName') || 'Pseudo';
  tag.classList.remove('pos-tl', 'pos-tr', 'pos-bl', 'pos-br');
  tag.classList.add('pos-' + (fd('nametagPos') || 'bl'));

  const font = fd('fontName') || 'Space Grotesk';
  R.style.setProperty('--font', `"${font}"`);
  let link = document.getElementById('dyn-font');
  if (!link) {
    link = document.createElement('link');
    link.id = 'dyn-font';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  link.href = `https://fonts.googleapis.com/css2?family=${font.replace(/ /g, '+')}:wght@400;700&display=swap`;

  const density = parseInt(fd('starDensity'), 10);
  const key = `${density}`;
  if (key !== lastBgKey) { generateStars(isNaN(density) ? 18 : density); lastBgKey = key; }
}

function generateStars(count) {
  const layer = document.getElementById('bg-stars-cam');
  layer.innerHTML = '';
  if (fd('showAmbientStars') === false) return;
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'cam-star';
    const size = (Math.random() * 1.6 + 0.6).toFixed(1);
    s.style.width = s.style.height = size + 'px';
    s.style.left = (Math.random() * 100) + '%';
    s.style.top = (Math.random() * 100) + '%';
    s.style.animationDelay = (Math.random() * 4).toFixed(2) + 's';
    layer.appendChild(s);
  }
}

// ── Alerte "supernova" ──────────────────────────────────
function triggerAlert(evType, name) {
  if (fd('alertsEnabled') === false) return;

  const mono = fd('alertColorMode') === 'mono';
  const color = mono ? (fd('alertMonoColor') || '#8ec8ff') : (EV_COLOR[evType] || '#8ec8ff');
  const durMult = (parseInt(fd('alertIntensity'), 10) || 100) / 100;
  const dur = 1.1 * durMult;

  const R = document.documentElement;
  R.style.setProperty('--ev', color);
  R.style.setProperty('--ev-dur', dur + 's');

  const cam = document.getElementById('cam');
  cam.classList.add('alerting');
  setTimeout(() => cam.classList.remove('alerting'), dur * 1000 + 150);

  fire('nova-flash', dur * 1000 + 200);
  fire('nova-ring', dur * 1000 + 200);
  spawnCornerSparks(color);

  if (fd('showEventLabel') !== false) showEventLabel(evType, name, dur * 1000 + 2200);
}

// Petites étincelles qui jaillissent de chaque coin — renforce la réaction
// au-delà du simple pulse du cadre, dans le même esprit que les étincelles
// de NOVA Alert.
function spawnCornerSparks(color) {
  const corners = document.querySelectorAll('#cam-corners .node');
  corners.forEach(node => {
    for (let i = 0; i < 3; i++) {
      const s = document.createElement('span');
      s.className = 'corner-spark';
      const angle = Math.random() * 360;
      const dist = 18 + Math.random() * 22;
      s.style.setProperty('--sx', (Math.cos(angle) * dist).toFixed(1) + 'px');
      s.style.setProperty('--sy', (Math.sin(angle) * dist).toFixed(1) + 'px');
      s.style.background = color;
      s.style.boxShadow = `0 0 6px ${color}`;
      s.style.animationDelay = (i * 60) + 'ms';
      node.appendChild(s);
      setTimeout(() => s.remove(), 900);
    }
  });
}

function fire(id, durationMs) {
  const el = document.getElementById(id);
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  setTimeout(() => el.classList.remove('on'), durationMs);
}

function showEventLabel(evType, name, clearMs) {
  const el = document.getElementById('event-label');
  const labels = EV_LABEL[evType] || ['ÉVÉNEMENT'];
  el.innerHTML = `<span class="ev-kind">${pick(labels)}</span><span class="ev-name">${name || ''}</span>`;
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  setTimeout(() => { el.classList.remove('on'); }, clearMs);
}

// ══ STREAMELEMENTS EVENTS ══════════════════════════════════

window.addEventListener('onWidgetLoad', obj => {
  fieldData = (obj && obj.detail && obj.detail.fieldData) ? obj.detail.fieldData : {};
  applyTheme();
});

window.addEventListener('onEventReceived', obj => {
  if (!obj || !obj.detail) return;
  const listener = obj.detail.listener;
  const event = obj.detail.event;
  if (!event) return;

  const MAP = {
    'follower-latest':   'follow',
    'subscriber-latest': 'sub',
    'cheer-latest':      'bits',
    'tip-latest':        'don',
    'raid-latest':       'raid',
    'host-latest':       'host',
  };
  const evType = MAP[listener];
  if (!evType) return;

  const finalType = (evType === 'sub' && event.gifted) ? 'gift' : evType;
  triggerAlert(finalType, event.name || '');
});

window.addEventListener('onFieldChange', obj => {
  if (!obj || !obj.detail) return;
  const fieldName = obj.detail.fieldName || obj.detail.name || '';
  const value = obj.detail.value;
  if (!fieldName) return;

  fieldData[fieldName] = value;
  applyTheme();
});
