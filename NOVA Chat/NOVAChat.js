/* ══════════════════════════════════════════════════════
   🌌 NOVA — Constellation Chat | JS
   Chaque message devient une étoile reliée aux précédentes
   par un fil lumineux — le chat dessine sa propre constellation.
   ══════════════════════════════════════════════════════ */
'use strict';

let fieldData = {};
let msgCount  = 0;
let lastBgKey = '';

const BOTS    = new Set(['streamelements','nightbot','moobot','fossabot','streamlabs','wizebot','commanderroot','botrixoficial']);
const PALETTE = ['#8ec8ff','#a99bff','#ff9bd6','#6ee7c9','#ffd18e','#9be7ff','#c9a3ff','#7cf0c2','#ffb1a3','#b5d8ff'];
const colorCache = {};

const list   = document.getElementById('chat-list');
const bgStars = document.getElementById('bg-stars');

const fd  = k => fieldData[k];
const now = () => { const d = new Date(); return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; };

function userColor(name, raw) {
  if (fd('starColorMode') === 'mono') return '';
  if (raw && raw !== '' && raw !== '#000000' && raw !== '#000') return raw;
  if (!colorCache[name]) {
    let sum = 0;
    for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
    colorCache[name] = PALETTE[sum % PALETTE.length];
  }
  return colorCache[name];
}

function safeText(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/@(\w+)/g, '<span class="mention">@$1</span>');
}

function emoteUrl(e) {
  if (!e || !e.urls) return '';
  return e.urls['4'] || e.urls['3'] || e.urls['2'] || e.urls['1'] || Object.values(e.urls)[0] || '';
}

// SE ne fournit PAS de texte déjà rendu (pas de champ "renderedText" sur
// l'event réel) : les emotes arrivent séparément dans data.emotes, avec des
// index start/end à l'intérieur de data.text — c'est au widget de découper
// le texte et d'insérer les <img> lui-même.
function buildMessageHtml(text, emotes) {
  text = String(text || '');
  const list = Array.isArray(emotes)
    ? emotes.slice().sort((a, b) => Number(a.start) - Number(b.start))
    : [];

  let html = '';
  let cursor = 0;
  for (const e of list) {
    const start = Number(e.start);
    const end = Number(e.end);
    if (isNaN(start) || isNaN(end) || start < cursor || end < start) continue;
    html += safeText(text.slice(cursor, start));
    const url = emoteUrl(e);
    const name = e.name || text.slice(start, end + 1);
    html += url
      ? `<img src="${url}" alt="${name}" title="${name}">`
      : safeText(text.slice(start, end + 1));
    cursor = end + 1;
  }
  html += safeText(text.slice(cursor));
  return html;
}

// ── Thème ────────────────────────────────────────────────
function applyTheme() {
  const R = document.documentElement;

  R.style.setProperty('--width',        (fd('chatWidth')         || 380)  + 'px');
  R.style.setProperty('--gutter',       (fd('gutterWidth')       || 34)   + 'px');
  R.style.setProperty('--spacing',      (fd('msgSpacing')        || 10)   + 'px');
  R.style.setProperty('--font-size',    (fd('fontSize')          || 14)   + 'px');
  R.style.setProperty('--uname-size',   (fd('usernameFontSize')  || 13)   + 'px');
  R.style.setProperty('--text',          fd('textColor')         || '#d7e2ff');
  R.style.setProperty('--star-size',    (fd('starSize')          || 9)    + 'px');
  R.style.setProperty('--star-glow',    (fd('starGlow')          || 14)   + 'px');
  R.style.setProperty('--star-mono',     fd('starMonoColor')     || '#8ec8ff');
  R.style.setProperty('--line-color',    fd('lineColor')         || '#4d6fa8');
  R.style.setProperty('--line-opacity', (parseInt(fd('lineOpacity'), 10) || 45) / 100);
  R.style.setProperty('--line-width',   (fd('lineWidth')         || 2)    + 'px');
  R.style.setProperty('--sky-top',       fd('skyColorTop')       || '#05070f');
  R.style.setProperty('--sky-bottom',    fd('skyColorBottom')    || '#0c1230');
  R.style.setProperty('--anim-in',      (fd('animInDuration')    || 420)  + 'ms');
  R.style.setProperty('--mention-color', fd('mentionColor')      || '#ffe9a8');

  const scrimOpacity = parseInt(fd('msgScrimOpacity'), 10);
  R.style.setProperty('--scrim-opacity', (isNaN(scrimOpacity) ? 25 : scrimOpacity) / 100);
  const scrimBlur = fd('msgScrimBlur');
  R.style.setProperty('--scrim-blur', (scrimBlur === undefined || scrimBlur === '' ? 6 : scrimBlur) + 'px');

  document.body.classList.toggle('chat-right', fd('chatSide') === 'right');
  document.body.classList.toggle('grow-down', fd('growthDirection') === 'down');

  const bgOn = fd('bgEnabled') !== false;
  document.body.classList.toggle('no-bg', !bgOn);
  document.getElementById('sky').style.display = bgOn ? '' : 'none';

  const font = fd('fontName') || 'Space Grotesk';
  R.style.setProperty('--font', `"${font}"`);
  let link = document.getElementById('dyn-font');
  if (!link) {
    link = document.createElement('link');
    link.id  = 'dyn-font';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  link.href = `https://fonts.googleapis.com/css2?family=${font.replace(/ /g, '+')}:wght@400;500;700&display=swap`;

  const density = parseInt(fd('bgStarDensity'), 10);
  const twinkle = fd('bgStarTwinkle') !== false;
  const key = `${density}|${twinkle}`;
  if (key !== lastBgKey) { generateBgStars(isNaN(density) ? 35 : density, twinkle); lastBgKey = key; }
}

function generateBgStars(count, twinkle) {
  bgStars.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'bg-star' + (twinkle ? '' : ' static');
    const size = (Math.random() * 1.6 + 0.6).toFixed(1);
    s.style.width  = size + 'px';
    s.style.height = size + 'px';
    s.style.left   = (Math.random() * 100) + '%';
    s.style.top    = (Math.random() * 100) + '%';
    s.style.animationDelay = (Math.random() * 3.5).toFixed(2) + 's';
    bgStars.appendChild(s);
  }
}

// ── Mention ────────────────────────────────────────────────
// Fait briller le message qui a déclenché la mention, pour qu'on sache
// immédiatement lequel c'est sans avoir à le chercher dans le chat.
function highlightMentionedMsg(li) {
  if (!li) return;
  li.classList.add('mentioned');
  setTimeout(() => li.classList.remove('mentioned'), 2200);
}

function checkMention(text, li) {
  if (fd('mentionHighlightEnabled') === false) return;
  const raw = fd('mentionAliases') || 'Maintainer,Demo';
  const aliases = raw.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const lower = String(text).toLowerCase();
  if (aliases.some(a => a && lower.indexOf(a) !== -1)) highlightMentionedMsg(li);
}

// ── Ajout message ──────────────────────────────────────────
function addMessage(data) {
  if (!data) return;
  if (fd('hideCommands') && String(data.text || '').charAt(0) === '!') return;
  const lname = String(data.displayName || '').toLowerCase();
  if (fd('hideBots') !== false && BOTS.has(lname)) return;
  if (String(data.text || '').trim().length < (parseInt(fd('minMessageLength'), 10) || 1)) return;

  const uc = userColor(data.displayName || 'anon', data.displayColor || '');

  const li = document.createElement('li');
  li.className  = 'msg';
  li.dataset.id  = 'msg-' + (++msgCount);
  li.dataset.uid = lname;
  li.dataset.mid = data.msgId || '';
  if (uc) li.style.setProperty('--uc', uc);

  const badges = Array.isArray(data.badges) ? data.badges : [];
  const bt = badges.map(b => String(b.type || b.t || '').toLowerCase());
  const boost = fd('badgeBoost') !== false;
  let starClass = 'star';
  let rankColor = '';
  if (bt.includes('broadcaster')) { li.classList.add('is-broadcaster'); li.style.setProperty('--uc', '#ff5d5d'); rankColor = '#ff5d5d'; if (boost) { li.style.setProperty('--boost', '1.9'); starClass += ' boosted pulse'; } }
  else if (bt.includes('moderator')) { li.classList.add('is-mod'); li.style.setProperty('--uc', '#3dffc0'); rankColor = '#3dffc0'; if (boost) { li.style.setProperty('--boost', '1.5'); starClass += ' boosted'; } }
  else if (bt.includes('vip'))       { li.classList.add('is-vip'); li.style.setProperty('--uc', '#ffcf4d'); rankColor = '#ffcf4d'; if (boost) { li.style.setProperty('--boost', '1.5'); starClass += ' boosted'; } }
  else if (bt.includes('subscriber')){ li.classList.add('is-sub'); if (boost) { li.style.setProperty('--boost', '1.25'); starClass += ' boosted'; } }

  // Le fil de constellation flashe brièvement à l'arrivée d'un message
  // de rang élevé, pour renforcer sa présence au-delà de la simple étoile.
  if (rankColor && boost) {
    list.style.setProperty('--rank-flash-color', rankColor);
    list.classList.add('rank-flash');
    setTimeout(() => list.classList.remove('rank-flash'), 700);
  }

  li.innerHTML = `
    <div class="node"><span class="${starClass}"></span></div>
    <div class="content">
      <div class="msg-header">
        <span class="msg-badges"></span>
        <span class="msg-username"></span>
        <span class="msg-timestamp"></span>
      </div>
      <div class="msg-body"></div>
    </div>`;

  li.querySelector('.msg-username').textContent = data.displayName || 'Anonyme';

  const tsEl = li.querySelector('.msg-timestamp');
  if (fd('showTimestamp')) tsEl.textContent = now(); else tsEl.style.display = 'none';

  if (fd('showBadges') !== false && badges.length) {
    const bdgEl = li.querySelector('.msg-badges');
    badges.forEach(b => {
      if (b.url) { const img = document.createElement('img'); img.src = b.url; img.alt = b.type || ''; bdgEl.appendChild(img); }
    });
  }

  li.querySelector('.msg-body').innerHTML = buildMessageHtml(data.text || '', data.emotes);

  list.appendChild(li);

  requestAnimationFrame(() => requestAnimationFrame(() => li.classList.add('visible')));

  const max = parseInt(fd('maxMessages'), 10) || 9;
  const all = list.querySelectorAll('.msg');
  if (all.length > max) removeMsg(all[0]);

  const life = parseInt(fd('msgLifetime'), 10);
  if (life > 0) setTimeout(() => removeMsg(li), life * 1000);

  checkMention(data.text || '', li);
}

// ── Pack-NOVA : réaction aux événements (follow/sub/bits/don/raid/host) ──
// Même palette et mêmes libellés que NOVA Alert, pour que tout le pack
// réagisse dans la même couleur au même instant.
const EV_COLOR = {
  follow: '#ffb877', sub: '#ff9d9d', resub: '#ff8a8a', gift: '#ffcf7a',
  bits: '#ffe28a', don: '#f2b880', raid: '#ffa94d', host: '#ffc078',
};
const EV_LABEL = {
  follow: 'NOUVEAU FOLLOW', sub: 'NOUVEL ABONNÉ', resub: 'RÉABONNEMENT',
  gift: 'ABONNEMENT OFFERT', bits: 'BITS REÇUS', don: 'NOUVEAU DON',
  raid: 'RAID', host: 'HOST',
};
const EV_ICON = {
  follow: '🏮', sub: '☕', resub: '🧶', gift: '🎁',
  bits: '✨', don: '✉️', raid: '☄️', host: '🔥',
};

function triggerChatAlert(evType, name, detail) {
  if (fd('alertsEnabled') === false) return;

  const mono = fd('alertColorMode') === 'mono';
  const color = mono ? (fd('alertMonoColor') || '#ffb877') : (EV_COLOR[evType] || '#ffb877');
  document.documentElement.style.setProperty('--ev', color);

  const root = document.getElementById('widget-root');
  root.classList.remove('nova-pulse');
  void root.offsetWidth;
  root.classList.add('nova-pulse');
  setTimeout(() => root.classList.remove('nova-pulse'), 1400);

  if (fd('showAlertBubble') === false) return;
  addSystemMessage(evType, name, detail);
}

function addSystemMessage(evType, name, detail) {
  const li = document.createElement('li');
  li.className = 'msg sys-msg';
  li.dataset.id = 'sysmsg-' + (++msgCount);
  const icon = EV_ICON[evType] || '✨';
  const label = EV_LABEL[evType] || 'ÉVÉNEMENT';
  li.innerHTML = `
    <div class="content">
      <span class="sys-pill">
        <span class="sys-icon">${icon}</span>
        <span>${label}</span>
        <span class="sys-name">${name ? '— ' + name : ''}${detail ? ' · ' + detail : ''}</span>
      </span>
    </div>`;
  list.appendChild(li);
  requestAnimationFrame(() => requestAnimationFrame(() => li.classList.add('visible')));

  const max = parseInt(fd('maxMessages'), 10) || 9;
  const all = list.querySelectorAll('.msg');
  if (all.length > max) removeMsg(all[0]);

  setTimeout(() => removeMsg(li), 6000);
}

function buildEventDetail(evType, data) {
  if (evType === 'bits' && data.amount) return `${data.amount} bits`;
  if (evType === 'don' && data.amount) return `${parseFloat(data.amount).toFixed(2)} €`;
  if (evType === 'gift' && data.amount) return `${data.amount} abos offerts`;
  if (evType === 'raid' && data.amount) return `${data.amount} viewers`;
  if ((evType === 'sub' || evType === 'resub') && data.months) return `${data.months} mois`;
  return '';
}

function removeMsg(el) {
  if (!el || el.classList.contains('leaving')) return;
  el.classList.add('leaving');
  setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 500);
}

// ══ STREAMELEMENTS EVENTS ══════════════════════════════════

const TEST_USERS = [
  { name: 'Astra_Vega',   color: '#8ec8ff', badge: null },
  { name: 'NightRaven_',  color: '#ff9bd6', badge: null },
  { name: 'ModOnDuty',    color: '',        badge: 'moderator' },
  { name: 'VIP_Comet',    color: '',        badge: 'vip' },
  { name: 'CryptoMike42', color: '#6ee7c9', badge: null },
  { name: 'Maintainer',   color: '',        badge: 'broadcaster' },
];
const TEST_MSGS = [
  'Cet overlay est magnifique ✨', 'GG ez clap', 'PogChamp le skill !!',
  "C'est quoi ce jeu ?", 'Clip ça vite !', "Let's go !!",
  'Bonsoir tout le monde !', 'La musique est feu', 'OMEGALUL',
];

window.addEventListener('onWidgetLoad', obj => {
  fieldData = (obj && obj.detail && obj.detail.fieldData) ? obj.detail.fieldData : {};
  applyTheme();
});

window.addEventListener('onEventReceived', obj => {
  if (!obj || !obj.detail) return;
  const listener = obj.detail.listener;
  const event = obj.detail.event;
  if (!event) return;

  if (listener === 'message') { if (event.data) addMessage(event.data); return; }
  if (listener === 'delete-message') {
    const el = list.querySelector(`[data-mid="${event.msgId}"]`);
    if (el) removeMsg(el);
    return;
  }
  if (listener === 'delete-messages') {
    const uid = String(event.userId || event.username || '').toLowerCase();
    list.querySelectorAll('.msg').forEach(m => { if (m.dataset.uid === uid) removeMsg(m); });
    return;
  }

  const ALERT_MAP = {
    'follower-latest': 'follow', 'subscriber-latest': 'sub', 'cheer-latest': 'bits',
    'tip-latest': 'don', 'raid-latest': 'raid', 'host-latest': 'host',
  };
  const evType = ALERT_MAP[listener];
  if (evType) {
    const finalType = (evType === 'sub' && event.gifted) ? 'gift' : evType;
    triggerChatAlert(finalType, event.name || '', buildEventDetail(finalType, event));
  }
});

window.addEventListener('onFieldChange', obj => {
  if (!obj || !obj.detail) return;
  const fieldName = obj.detail.fieldName || obj.detail.name || '';
  const value = obj.detail.value;
  if (!fieldName) return;

  fieldData[fieldName] = value;
  applyTheme();
});

// Pas de boutons de test dans le panel FIELDS (le champ type:"button" ne
// relaie pas fiablement le clic jusqu'à l'instance qui tourne dans OBS,
// limitation constatée côté StreamElements). Ces fonctions restent
// exposées globalement pour un test manuel depuis la console DevTools de
// l'instance réelle (clic droit sur la source OBS → Interact → Inspect).
function sendTestMsg() {
  const u = TEST_USERS[Math.floor(Math.random() * TEST_USERS.length)];
  const t = TEST_MSGS[Math.floor(Math.random() * TEST_MSGS.length)];
  addMessage({
    displayName: u.name,
    displayColor: u.color,
    text: t,
    badges: u.badge ? [{ type: u.badge }] : [],
    msgId: 'test-' + Date.now(),
  });
}
function clearAllMsgs() {
  list.querySelectorAll('.msg').forEach(removeMsg);
}
function sendTestMentionMsg() {
  const aliases = (fd('mentionAliases') || 'Maintainer').split(',');
  const name = (aliases[0] || 'Maintainer').trim();
  addMessage({
    displayName: 'HypeViewer',
    displayColor: '',
    text: `Hey @${name} cet overlay déchire !`,
    badges: [],
    msgId: 'test-mention-' + Date.now(),
  });
}
function sendTestAlert(evType) {
  triggerChatAlert(evType, TEST_USERS[Math.floor(Math.random() * TEST_USERS.length)].name, '');
}
window.sendTestMsg        = sendTestMsg;
window.clearAllMsgs       = clearAllMsgs;
window.sendTestMentionMsg = sendTestMentionMsg;
window.sendTestAlert      = sendTestAlert;
