/* ══════════════════════════════════════════════════════
   🌌 NOVA Alert — Constellation Alert Overlay | JS
   Plein écran, simple : une supernova centrale + une carte,
   file d'attente pour ne jamais superposer deux alertes.
   ══════════════════════════════════════════════════════ */
'use strict';

let fieldData = {};
const queue = [];
let isPlaying = false;

const fd = k => fieldData[k];

// Palette "cozy" — toujours l'univers NOVA (ciel nocturne, étoiles) mais en
// teintes chaudes (lanterne, feu de camp, laine) plutôt que néon froid.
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

// Termes clairs et reconnaissables par défaut — personnalisables dans SE
// (groupe "📝 Textes des événements", champ label_<type>).
const EV_LABEL = {
  follow: 'NOUVEAU FOLLOW',
  sub:    'NOUVEL ABONNÉ',
  resub:  'RÉABONNEMENT',
  gift:   'ABONNEMENT OFFERT',
  bits:   'BITS REÇUS',
  don:    'NOUVEAU DON',
  raid:   'RAID',
  host:   'HOST',
};

// Objets illustrés dans la carte, par type d'événement — plus détaillés que
// de simples icônes trait-fin (inspiré du niveau de détail de l'alerte
// Diablo du profil), mais en version "cozy" : lanterne, mug, cadeau,
// bocal de lucioles, enveloppe cachetée, étoile filante, feu de camp.
// `currentColor` = couleur de l'événement, les détails sombres fixes sont
// en #2b1608 (brun nuit chaude) pour rester lisibles sur toutes les couleurs.
const DARK = '#2b1608';
// Petite étincelle à 4 branches, réutilisée pour saupoudrer un peu de magie
// autour de chaque objet (identité "constellation" même en version cozy).
const SPARK = (cx, cy, s, dur, delay) =>
  `<path d="M${cx} ${cy - s}c.6 ${s * .8} ${s * .2} ${s} ${s} ${s * 1.2}c-${s * .8} .2-${s} .6-${s * 1.2} ${s}c-.2-${s * .8}-.6-${s}-${s * 1.2}-${s * 1.2}c.8-.2 1-.6 1.2-1z" fill="currentColor" opacity=".85"><animate attributeName="opacity" values="0;.9;0" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/></path>`;
const EV_ICON = {
  // Lanterne suspendue à sa chaînette, flamme vive, étincelles autour
  follow: `<svg viewBox="0 0 48 56"><path d="M24 0v3" stroke="currentColor" stroke-width="1.6" opacity=".7"/>
    <path d="M20 3h8v5h-8z" fill="currentColor"/><path d="M24 8v4" stroke="currentColor" stroke-width="2"/>
    <rect x="8" y="14" width="32" height="30" rx="8" fill="currentColor" opacity=".24" stroke="currentColor" stroke-width="2"/>
    <path d="M8 22h32M8 36h32" stroke="currentColor" stroke-width="1.4" opacity=".5"/>
    <path d="M13 18v22M35 18v22" stroke="currentColor" stroke-width="1.2" opacity=".35"/>
    <circle cx="24" cy="29" r="9" fill="currentColor"/>
    <path d="M24 22c2.6 2.6 4 5.4 1.4 8.2-2.6-1.4-4-4-1.4-8.2z" fill="${DARK}" opacity=".55"/>
    <rect x="15" y="44" width="18" height="5" rx="1.5" fill="currentColor"/>
    ${SPARK(41, 10, 2.4, 1.6, 0)}${SPARK(6, 30, 1.8, 1.9, .6)}</svg>`,
  // Mug fumant avec cœur dans la vapeur, filet de vapeur plus vivant
  sub: `<svg viewBox="0 0 48 48"><path d="M15 4c-3 3-3 6 0 8M22 2c-3 3-3 7 0 9M29 4c-3 3-3 6 0 8" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".75"/>
    <path d="M10 18h22v14a11 11 0 01-11 11 11 11 0 01-11-11V18z" fill="currentColor"/>
    <path d="M10 18h22v4H10z" fill="${DARK}" opacity=".2"/>
    <path d="M32 21h4a6 6 0 010 12h-4" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M21 26c-3-2.6-6.4-.6-6.4 2.4 0 2.6 3 5 6.4 7.6 3.4-2.6 6.4-5 6.4-7.6 0-3-3.4-5-6.4-2.4z" fill="${DARK}" opacity=".6"/>
    ${SPARK(6, 12, 2, 1.7, .3)}</svg>`,
  // Cœur enroulé dans un fil tricoté (réabonnement = fidélité douillette)
  resub: `<svg viewBox="0 0 48 48"><path d="M24 40S6 28 6 15.5C6 8 12 4 18 4c3 0 5 1.6 6 4 1-2.4 3-4 6-4 6 0 12 4 12 11.5C42 28 24 40 24 40z" fill="currentColor"/>
    <path d="M10 16c4 2 8 2 12-1M10 22c5 2.4 9.5 2 14-1.5M26 15c4 2.4 7.5 2 11-1M26 21c4.5 2.4 8 2 12-1.4" stroke="${DARK}" stroke-width="1.6" fill="none" opacity=".45" stroke-linecap="round"/>
    ${SPARK(40, 8, 2.2, 1.8, 0)}${SPARK(8, 10, 1.8, 2.1, .8)}</svg>`,
  // Cadeau avec ruban, étincelles au-dessus du nœud
  gift: `<svg viewBox="0 0 48 48"><rect x="7" y="20" width="34" height="22" rx="2" fill="currentColor"/>
    <rect x="7" y="14" width="34" height="8" rx="2" fill="currentColor"/>
    <rect x="21" y="14" width="6" height="28" fill="${DARK}" opacity=".5"/>
    <path d="M24 14c-4-8-13-7-11-1h11zm0 0c4-8 13-7 11-1H24z" fill="currentColor"/>
    <path d="M7 27h34M7 35h34" stroke="${DARK}" stroke-width="1" opacity=".2"/>
    ${SPARK(38, 6, 2.4, 1.6, .2)}${SPARK(9, 8, 1.8, 1.9, .9)}</svg>`,
  // Bocal de lucioles dorées, plus scintillant
  bits: `<svg viewBox="0 0 48 52"><path d="M15 6h18v6l3 4v26a6 6 0 01-6 6H18a6 6 0 01-6-6V16l3-4V6z" fill="currentColor" opacity=".2" stroke="currentColor" stroke-width="2"/>
    <rect x="14" y="4" width="20" height="6" rx="2" fill="currentColor"/>
    <circle cx="20" cy="24" r="2.6" fill="currentColor"><animate attributeName="opacity" values="1;.3;1" dur="1.8s" repeatCount="indefinite"/></circle>
    <circle cx="29" cy="32" r="2.2" fill="currentColor"><animate attributeName="opacity" values=".4;1;.4" dur="1.4s" repeatCount="indefinite"/></circle>
    <circle cx="23" cy="38" r="1.8" fill="currentColor"><animate attributeName="opacity" values="1;.5;1" dur="2.1s" repeatCount="indefinite"/></circle>
    <circle cx="26" cy="20" r="1.4" fill="currentColor"><animate attributeName="opacity" values=".3;1;.3" dur="1.6s" repeatCount="indefinite"/></circle>
    ${SPARK(8, 8, 2, 1.7, .4)}</svg>`,
  // Enveloppe avec cachet de cire en forme de cœur
  don: `<svg viewBox="0 0 48 36"><rect x="3" y="4" width="42" height="28" rx="3" fill="currentColor" opacity=".25" stroke="currentColor" stroke-width="2"/>
    <path d="M3 6l21 16L45 6" fill="none" stroke="currentColor" stroke-width="2.2"/>
    <circle cx="24" cy="18" r="7" fill="currentColor"/>
    <path d="M24 21s-3.4-2.1-3.4-4.3c0-1.2 1-2.1 2.1-2.1.6 0 1 .3 1.3.7.3-.4.7-.7 1.3-.7 1.1 0 2.1.9 2.1 2.1 0 2.2-3.4 4.3-3.4 4.3z" fill="${DARK}" opacity=".55"/>
    ${SPARK(41, 4, 2, 1.8, .1)}${SPARK(5, 30, 1.8, 2, .7)}</svg>`,
  // Étoile filante avec traînée douce et poussière d'étoiles (au lieu d'une comète épique)
  raid: `<svg viewBox="0 0 48 48"><path d="M30 8l2.4 6.6 6.6 2.4-6.6 2.4-2.4 6.6-2.4-6.6L21 17l6.6-2.4z" fill="currentColor"/>
    <circle cx="14" cy="34" r="3" fill="currentColor"/>
    <path d="M17 31c6-8 12-11 20-11" stroke="currentColor" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/>
    <circle cx="22" cy="27" r="1.4" fill="currentColor" opacity=".7"><animate attributeName="opacity" values=".7;.1;.7" dur="1.2s" repeatCount="indefinite"/></circle>
    <circle cx="29" cy="22" r="1.1" fill="currentColor" opacity=".6"><animate attributeName="opacity" values=".2;.8;.2" dur="1.5s" repeatCount="indefinite"/></circle>
    ${SPARK(40, 34, 2, 1.7, .5)}</svg>`,
  // Feu de camp avec bûches croisées et double flamme
  host: `<svg viewBox="0 0 48 40"><path d="M6 36l14-8 8 8 14-8" stroke="currentColor" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M13 33l16-9M35 33l-16-9" stroke="${DARK}" stroke-width="2" opacity=".3" stroke-linecap="round"/>
    <path d="M24 6c4.4 5 6.4 8.4 6.4 12.4a6.4 6.4 0 01-12.8 0c0-2 1-3.6 2-5.2-.4 3.2 1 5 2.6 5-1-3.2.2-6.4 1.8-12.2z" fill="currentColor"/>
    <path d="M20 20c1.4 2.6 3 3.8 5.2 3.8-1.8-2-1.6-4.4-.6-7.4-.8 1.6-.6 3-.6 3.6-1.6-1-2.6-.8-4 0z" fill="${DARK}" opacity=".4"/>
    ${SPARK(9, 8, 2.2, 1.6, .2)}${SPARK(40, 12, 1.8, 1.9, .8)}</svg>`,
};

// Formes utilisées par les particules de décoration — versions simplifiées
// (sans les <animate> internes des icônes, coûteux à multiplier en masse).
const DECO_SHAPE = {
  heart: `<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.4-9.5-8.5C.5 8.5 2 4.5 6 4.5c2 0 3.5 1.2 4.5 3 .5-1.8 2.5-3 4.5-3 4 0 5.5 4 3.5 8-2.5 4.1-9.5 8.5-9.5 8.5z" fill="currentColor"/></svg>`,
  gem:   `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" fill="currentColor"/></svg>`,
  bill:  '<svg viewBox="0 0 32 20"><rect x="1" y="1" width="30" height="18" rx="2.5" fill="currentColor" opacity=".95"/><rect x="1" y="1" width="30" height="18" rx="2.5" fill="none" stroke="#2b1608" stroke-width="1" opacity=".35"/><circle cx="16" cy="10" r="5.5" fill="none" stroke="#2b1608" stroke-width="1" opacity=".5"/></svg>',
  comet: `<svg viewBox="0 0 24 24"><circle cx="17" cy="7" r="2.6" fill="currentColor"/><line x1="17" y1="7" x2="5" y2="19" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".5"/></svg>`,
  star:  `<svg viewBox="0 0 24 24"><path d="M12 2l2.6 7.9H23l-6.7 4.9L18.9 22 12 17.1 5.1 22l2.6-7.2L1 9.9h8.4L12 2z" fill="currentColor"/></svg>`,
};

// Coin décoratif façon cadre ouvragé (ligne + point + petite flèche) — même
// esprit que l'alerte Diablo du profil, recoloré via currentColor.
const CORNER_SVG = `<svg viewBox="0 0 60 60"><polyline points="57,3 3,3 3,57" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/>
  <polyline points="57,8 8,8 8,57" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="square" opacity=".5"/>
  <circle cx="3" cy="3" r="4.5" fill="#0a0603" stroke="currentColor" stroke-width="1.3"/>
  <circle cx="3" cy="3" r="2.2" fill="currentColor" opacity=".85"/>
  <polygon points="55,3 57,1 59,3 57,5" fill="currentColor"/>
  <polygon points="3,55 1,57 3,59 5,57" fill="currentColor"/></svg>`;

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function rand(a, b) { return Math.random() * (b - a) + a; }

// ── Réglages ─────────────────────────────────────────────
function applySettings() {
  const R = document.documentElement;
  R.style.setProperty('--card-bg',         fd('cardBgColor')      || '#1c1108');
  R.style.setProperty('--card-bg-opacity', (parseInt(fd('cardBgOpacity'), 10) || 85) / 100);
  R.style.setProperty('--text-color',       fd('textColor')       || '#fdeee0');
  R.style.setProperty('--dim-opacity',     (parseInt(fd('dimOpacity'), 10) || 35) / 100);
  R.style.setProperty('--glow-intensity',  (parseInt(fd('glowIntensity'), 10) || 100) / 100);
  R.style.setProperty('--center-scale',    (parseInt(fd('centerScale'), 10) || 100) / 100);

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
}

// ── Étoiles flottantes pendant l'alerte ─────────────────
function spawnAlertStars(color, count) {
  const layer = document.getElementById('alert-stars');
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const s = document.createElement('span');
      s.className = 'alert-star';
      const size = (Math.random() * 3 + 1.5).toFixed(1);
      const dur = (Math.random() * 2 + 2.5).toFixed(1);
      s.style.width = s.style.height = size + 'px';
      s.style.left = (Math.random() * 100) + '%';
      s.style.top = (Math.random() * 100) + '%';
      s.style.background = color;
      s.style.boxShadow = `0 0 ${size * 3}px ${color}`;
      s.style.animationDuration = dur + 's';
      layer.appendChild(s);
      setTimeout(() => s.remove(), dur * 1000 + 100);
    }, i * 60);
  }
}

// ── Décorations en forme par événement (cœurs, gemmes, pièces...) ──
function spawnDeco(shape, color, opts) {
  const layer = document.getElementById('alert-stars');
  const count = opts.count || 10;
  const stagger = opts.stagger || 70;
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'deco deco-' + opts.motion;
      el.style.color = color;
      el.innerHTML = DECO_SHAPE[shape];
      const size = rand(opts.minSize || 14, opts.maxSize || 22);
      el.style.width = size + 'px';
      el.style.height = (shape === 'bill' ? size * 0.62 : size) + 'px';
      // Pas de filter:drop-shadow ici — très coûteux multiplié par plusieurs
      // dizaines de particules simultanées, c'était la principale source de
      // lag. La couleur + le mouvement suffisent à les rendre lisibles.

      if (opts.motion === 'diagonal') {
        el.style.left = rand(0, 30) + '%';
        el.style.top = rand(0, 30) + '%';
      } else if (opts.motion === 'fall' || opts.motion === 'flutter') {
        el.style.left = rand(5, 95) + '%';
        el.style.top = '-3%';
      } else {
        el.style.left = rand(5, 95) + '%';
        el.style.top = rand(15, 90) + '%';
      }

      const dur = rand(opts.minDur || 2, opts.maxDur || 3.2);
      el.style.animationDuration = dur + 's';
      layer.appendChild(el);
      setTimeout(() => el.remove(), dur * 1000 + 150);
    }, i * stagger);
  }
}

function spawnSignalRings(color, count) {
  const layer = document.getElementById('alert-stars');
  for (let i = 0; i < (count || 3); i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'deco-signal';
      el.style.borderColor = color;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1600);
    }, i * 320);
  }
}

// Choisit la décoration adaptée au type d'événement.
// `wave` : 1 = vague initiale complète, plus petit = vague d'entretien
// (utilisé pour faire durer les particules pendant toute l'alerte au lieu
// d'un seul tir au tout début).
function spawnEventDecoration(evType, color, wave) {
  wave = wave || 1;
  const intensity = (parseInt(fd('particleIntensity'), 10) || 100) / 100;
  wave = wave * intensity;
  const n = f => Math.max(1, Math.round(f * wave));
  switch (evType) {
    case 'sub':
    case 'gift':
      spawnDeco('heart', color, { motion: 'drift-up', count: n(18), minSize: 14, maxSize: 26, minDur: 2.5, maxDur: 4 });
      break;
    case 'resub':
      spawnDeco('heart', color, { motion: 'pop', count: n(12), minSize: 16, maxSize: 24, minDur: 1.6, maxDur: 2.2 });
      break;
    case 'bits':
      spawnDeco('gem', color, { motion: 'fall', count: n(24), minSize: 10, maxSize: 18, minDur: 2, maxDur: 3 });
      break;
    case 'don':
      spawnDeco('bill', color, { motion: 'flutter', count: n(16), minSize: 26, maxSize: 38, minDur: 2.6, maxDur: 3.8, stagger: 90 });
      break;
    case 'raid':
      spawnDeco('comet', color, { motion: 'diagonal', count: n(9), minSize: 28, maxSize: 42, minDur: 1, maxDur: 1.6, stagger: 130 });
      break;
    case 'host':
      spawnSignalRings(color, n(4));
      break;
    default:
      spawnDeco('star', color, { motion: 'pop', count: n(15), minSize: 10, maxSize: 16, minDur: 1.5, maxDur: 2.2 });
  }
  spawnAlertStars(color, n(14));
}

// ── Détail contextuel (bits, mois, nb raid...) ──────────
function buildDetail(evType, data) {
  if (evType === 'bits' && data.amount) return `${data.amount} bits`;
  if (evType === 'don' && data.amount) return `${parseFloat(data.amount).toFixed(2)} €`;
  if (evType === 'gift' && data.amount) return `${data.amount} abonnements offerts`;
  if (evType === 'raid' && data.amount) return `${data.amount} viewers`;
  if ((evType === 'sub' || evType === 'resub') && data.months) return `${data.months} mois`;
  return '';
}

// ── Construction + lecture d'une alerte ─────────────────
function buildCard(evType, name, detail, message) {
  const card = document.getElementById('alert-card');
  const label = fd(`label_${evType}`) || EV_LABEL[evType] || 'ÉVÉNEMENT';
  const icon = EV_ICON[evType] || EV_ICON.follow;
  // Tout le centre (image + texte + infos) vit dans #alert-card-inner, un
  // seul bloc — le curseur "Taille du centre" scale ce bloc entier d'un
  // coup, jamais juste le texte ou juste l'image séparément.
  card.innerHTML = `
    <div id="alert-card-inner">
      <div class="alert-corners">
        <div class="alert-corner-svg tl">${CORNER_SVG}</div>
        <div class="alert-corner-svg tr">${CORNER_SVG}</div>
        <div class="alert-corner-svg bl">${CORNER_SVG}</div>
        <div class="alert-corner-svg br">${CORNER_SVG}</div>
      </div>
      <div class="alert-icon-wrap"><div class="alert-icon">${icon}</div></div>
      <div class="alert-frame-line"></div>
      <div class="alert-kind">${label}</div>
      <div class="alert-name">${name || 'Quelqu\'un'}</div>
      ${detail ? `<div class="alert-detail">${detail}</div>` : ''}
      ${message ? `<div class="alert-message">${message}</div>` : ''}
      <div class="alert-frame-line"></div>
    </div>
  `;
}

function fire(id, durationMs) {
  const el = document.getElementById(id);
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  setTimeout(() => el.classList.remove('on'), durationMs);
}

// Événements avec plus d'impact visuel — secousse d'écran + salve
// supplémentaire de supernova en cours d'alerte.
const HIGH_IMPACT = new Set(['raid', 'don', 'gift', 'bits']);

function shakeScreen() {
  const root = document.getElementById('alert-root');
  root.classList.remove('shaking');
  void root.offsetWidth;
  root.classList.add('shaking');
  setTimeout(() => root.classList.remove('shaking'), 650);
}

function playAlert(item) {
  return new Promise(resolve => {
    const color = fd('alertColorMode') === 'mono' ? (fd('alertMonoColor') || '#8ec8ff') : (EV_COLOR[item.evType] || '#8ec8ff');
    const R = document.documentElement;
    R.style.setProperty('--ev', color);

    const duration = (parseInt(fd('alertDuration'), 10) || 8) * 1000;
    const highImpact = HIGH_IMPACT.has(item.evType);

    if (fd('dimEnabled') !== false) document.getElementById('alert-dim').classList.add('on');
    fire('nova-flash', 1000);
    fire('nova-ring-1', 1300);
    fire('nova-ring-2', 1300);
    spawnEventDecoration(item.evType, color, 1);
    if (highImpact && fd('shakeEnabled') !== false) setTimeout(shakeScreen, 120);

    buildCard(item.evType, item.name, item.detail, item.message);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.getElementById('alert-card').classList.add('on');
    }));

    // Vagues de particules d'entretien tout au long de l'alerte, pour que
    // l'effet reste vivant jusqu'à la fin plutôt que de s'éteindre après
    // les 2-3 premières secondes.
    const wave1 = setTimeout(() => spawnEventDecoration(item.evType, color, 0.35), Math.min(2200, duration * 0.35));
    const wave2 = setTimeout(() => {
      spawnEventDecoration(item.evType, color, 0.3);
      // Deuxième salve de supernova — un petit rappel visuel à mi-parcours.
      fire('nova-ring-1', 1100);
      if (highImpact) fire('nova-ring-2', 1100);
    }, duration * 0.55);

    setTimeout(() => {
      clearTimeout(wave1); clearTimeout(wave2);
      const card = document.getElementById('alert-card');
      card.classList.remove('on');
      card.classList.add('leaving');
      document.getElementById('alert-dim').classList.remove('on');
      setTimeout(() => {
        card.classList.remove('leaving');
        card.innerHTML = '';
        resolve();
      }, 500);
    }, duration);
  });
}

function processQueue() {
  if (queue.length === 0) { isPlaying = false; return; }
  isPlaying = true;
  const item = queue.shift();
  playAlert(item).then(() => setTimeout(processQueue, 400));
}

function queueAlert(evType, name, detail, message) {
  const max = parseInt(fd('queueMax'), 10) || 20;
  if (queue.length >= max) return;
  queue.push({ evType, name, detail, message });
  if (!isPlaying) processQueue();
}

// ══ STREAMELEMENTS EVENTS ══════════════════════════════════

window.addEventListener('onWidgetLoad', obj => {
  fieldData = (obj && obj.detail && obj.detail.fieldData) ? obj.detail.fieldData : {};
  applySettings();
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
  let evType = MAP[listener];
  if (!evType) return;
  if (evType === 'sub' && event.gifted) evType = 'gift';
  else if (evType === 'sub' && event.amount && parseInt(event.amount, 10) > 1) evType = 'resub';

  const enableKey = (evType === 'resub' || evType === 'gift') ? 'enable_sub' : `enable_${evType}`;
  if (fd(enableKey) === false) return;

  queueAlert(evType, event.name || '', buildDetail(evType, event), event.message || '');
});

window.addEventListener('onFieldChange', obj => {
  if (!obj || !obj.detail) return;
  const fieldName = obj.detail.fieldName || obj.detail.name || '';
  const value = obj.detail.value;
  if (!fieldName) return;

  fieldData[fieldName] = value;
  applySettings();
});
