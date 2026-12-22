/* Gate Rush 1.7.1 (c) 2026 mrvk64. All rights reserved. */












































import { clamp, ease, fmtCoins, fmtCompact, storage, hasHaptics } from './util.js';
import {
STRINGS, HINTS, JUICE, LEVELS, BOSSES, UPGRADES, upgradeCost, PALETTE, RENDER, WEAPONS, GEAR, PICKUPS, SQUAD,
DISTRICTS, DISTRICT_RULES, districtForLevel,
starNeed, eBossOf, isFinale,
CODEX, GATE_RULES,
LEVEL_TYPES, levelTypeOf, eTargetOf, starThreeOf, nextLevelOfType, HORDE_GEN, NIGHT,
HARD, hardPay, hardHp,
} from './data.js';





const UIJ = JUICE.ui;
const REF_W = UIJ.refBox[0];
const REF_H = UIJ.refBox[1];
const UI_MIN = UIJ.uiScaleClamp[0];
const UI_MAX = UIJ.uiScaleClamp[1];
const HUD_PERIOD = 1 / UIJ.hudHz;
const FADE_MS = UIJ.screenFadeMs;
const COIN_TWEEN_S = UIJ.coinTweenMs / 1000;



const HINT_S = UIJ.hintSeconds;
const HINT_BASE_S = UIJ.hintBaseSeconds > 0 ? UIJ.hintBaseSeconds : 0;
const HINT_WORD_S = UIJ.hintPerWordSeconds > 0 ? UIJ.hintPerWordSeconds : 0;
const HINT_MAX_S = UIJ.hintMaxSeconds > HINT_S ? UIJ.hintMaxSeconds : HINT_S;
const HINT_MARK_S = UIJ.hintMarkSeconds > 0 ? UIJ.hintMarkSeconds : 0;
const HINT_IDLE_S = UIJ.hintIdleS > 0 ? UIJ.hintIdleS : Infinity;
const HINT_HOLD_MAX_S = UIJ.hintHoldMaxSeconds > 0 ? UIJ.hintHoldMaxSeconds : HINT_MAX_S;
const HINT_CUT_S = UIJ.hintCutSeconds >= 0 ? UIJ.hintCutSeconds : 0.15;
const HINT_WORD_RE = /\s+/;


const HINT_TONE = Object.freeze({ red: 'warn', single: 'warn', bite: 'warn', brute: 'warn', spitter: 'warn', runner: 'warn',
crawler: 'warn', lesser: 'warn', toll: 'warn', 'boss.stomp': 'warn', more: 'gain', x2: 'gain', div: 'gain', tryx2: 'gain' });

const LESSON_SLOWMO = Object.freeze({ red: true, single: true, div: true, toll: true });
const HINT_BACK_OPTS = { hold: 0, until: null, event: -1 };


const GUIDE_IDS = Object.freeze(CODEX.sections.reduce((a, s) => a.concat(s.ids), []));
const SEEN_K = Object.freeze(GUIDE_IDS.reduce((o, id) => { o[id] = 'seen:' + id; return o; }, {}));
const READ_K = Object.freeze(GUIDE_IDS.reduce((o, id) => { o[id] = 'read:' + id; return o; }, {}));
const CODEX_MIGRATED = 'codex:v1';



const CODEX_ICON_DEFAULT = Object.freeze({ k: 'key', t: '?' });
const CODEX_ICON = (() => {
const o = {
'ctl.steer': { k: 'key', t: '← →' }, 'ctl.fire': { k: 'key', t: 'SPACE' }, 'ctl.pause': { k: 'key', t: 'ESC' }, 'ctl.mute': { k: 'key', t: 'M' },
'gate.plus': { k: 'gate', g: 'plus', t: '+5' }, 'gate.max': { k: 'gate', g: 'max', t: 'MAX' }, 'gate.minus': { k: 'gate', g: 'minus', t: '−8' },
'gate.mult': { k: 'gate', g: 'mult', t: '×2' }, 'gate.div': { k: 'gate', g: 'div', t: '÷2' }, 'gate.zero': { k: 'gate', g: 'zero', t: '×1' },
'gate.item': { k: 'gate', g: 'item', t: '' }, 'gate.single': { k: 'gate', g: 'minus', t: '−N', wide: true }, 'gate.toll': { k: 'gate', g: 'zero', t: 'MAX' },
'gate.guards': { k: 'zombie', z: 'walker', t: '' },
'pickup.crate': { k: 'crate' }, 'pickup.coins': { k: 'item', id: 'coins' }, coins: { k: 'item', id: 'coins' },
'pickup.duplicate': { k: 'item', id: 'coins' },
'hud.progress': { k: 'bar' }, 'hud.bossbar': { k: 'bossbar' }, 'hud.stars': { k: 'stars', t: '★★★' }, 'hud.fire': { k: 'fire', t: 'FIRE' },
'hud.shield': { k: 'item', id: 'gear.armor' }, 'hud.pills': { k: 'pill' },
'hold.supply': { k: 'crate' }, 'hold.surges': { k: 'bar' },
};
for (let s = 0; s < CODEX.sections.length; s++) {
const sec = CODEX.sections[s];
for (const id of sec.ids) {
if (o[id]) continue;
if (sec.id === 'weapons' || sec.id === 'gear' || sec.id === 'troops') o[id] = { k: 'item' };
else if (sec.id === 'zombies') o[id] = { k: 'zombie', z: id.slice(id.indexOf('.') + 1) };
else if (sec.id === 'bosses') o[id] = { k: 'boss' };
else if (id.indexOf('type.') === 0) o[id] = { k: 'type', key: id.slice(5) };

else if (sec.id === 'hold') o[id] = { k: 'type', key: 'horde' };
else if (sec.id === 'night') o[id] = { k: 'type', key: 'night' };
}
}
return Object.freeze(o);
})();

const NEWCARD_S = UIJ.newCardSeconds > 0 ? UIJ.newCardSeconds : 3.5;
const NEWCARD_QMAX = UIJ.newCardQueueMax > 0 ? UIJ.newCardQueueMax : 2;
const PHASE_LABEL_S = UIJ.bossPhaseLabelSeconds > 0 ? UIJ.bossPhaseLabelSeconds : 1.5;
const STAR_STAGGER = UIJ.starStagger;
const STAR_FROM = UIJ.starScaleFrom;
const COUNT_RATE = UIJ.countUpPerSec;
const CONFIRM_S = UIJ.confirmResetSeconds;
const CONFIRM_MIN_S = UIJ.confirmMinS;
const HINT_BOTTOM = UIJ.hintBottomPx;
const HINT_MAXW_PCT = UIJ.hintMaxWidthPct;
const HINT_ALPHA = UIJ.hintAlpha;
const HINT_QMAX = UIJ.hintQueueMax;



const HINT_MIN_S = UIJ.hintMinSeconds > 0 ? Math.min(UIJ.hintMinSeconds, HINT_S) : HINT_S;
const HINT_QUEUE_AGE_S = UIJ.hintQueueMaxAgeS > 0 ? UIJ.hintQueueMaxAgeS : 10;


const HINT_HAND_IDS = Object.freeze({ steer: true, shoot: true });

const FIRE_ICON_PX = 128;
const FIRE_CLICK_SUPPRESS_S = 0.6;
const GAMEPAD_FIRE_BUTTON = 0;
const FIRE_WEAPON_IDS = Object.freeze([WEAPONS.shotgun.id, WEAPONS.minigun.id, WEAPONS.rocket.id, WEAPONS.railgun.id, WEAPONS.laser.id]);
const ERROR_HIDE_MS = UIJ.errorAutoHideSeconds * 1000;
const BOSS_IN_MS = UIJ.bossBarInMs;
const BOSS_OUT_S = UIJ.bossBarOutMs / 1000;
const NAMECARD_S = BOSSES.intro.nameCard;
const SKULL_PERIOD_MS = 1000 / UIJ.skullPulseHz;
const BLINK_LAST = JUICE.powerup.pillBlinkLast;
const BLINK_HZ = JUICE.powerup.pillBlinkHz;
const LETTERBOX_PCT = RENDER.letterboxPct;
const MAX_PILLS = 3;
const FIRE_POS = MAX_PILLS + 2;
const MAX_TICKS = PICKUPS.perLevel.cap * 3;
const PILL_ICON_PX = 64;
const CARD_ICON_PX = 96;
const COUNT_UP_MAX_S = 1.5;
const PCT_STEPS = 1000;
const OPA_STEPS = 100;
const RING_STEPS = 72;
const SECONDS_TABLE = 100;

const STAR_POINTS = Object.freeze([50, 2, 62.5, 34, 97, 36, 70, 58, 79.5, 93, 50, 73.5, 20.5, 93, 30, 58, 3, 36, 37.5, 34]);
const STAR_PITCH = [1, 1.12, 1.26];
const VIGNETTE_ALPHA = 0.75;
const HAND_SWAY_PX = 5;
const HAND_SWAY_MS = 900;
const BLINK_DIM = 0.3;
const BLINK_DIM_IDX = Math.round(BLINK_DIM * OPA_STEPS);
const COIN_FALLBACK_PX = [64, 36];
const PILL_ROW_FALLBACK_PX = 82;
const STAR_PLAY_OPTS = [{ volume: 1, pitch: STAR_PITCH[0] }, { volume: 1, pitch: STAR_PITCH[1] }, { volume: 1, pitch: STAR_PITCH[2] }];


const LABEL_PX = SQUAD.label.px + 2 * SQUAD.label.outlinePx;
const LABEL_ADV = RENDER.atlas.advance.digit;
const HINT_LABEL_MARGIN = 12;
const SHIFT_STEP_PX = 4;
const SHIFT_STEPS = 512;
const PROG_BAR_PX = 220;
const LEVEL_WINDOW = 30;



const BOOT_STEP_AT = [0.05, 0.30, 0.39, 0.43, 0.63, 0.90];





const PREWARM_BUDGET_MS = 12;
const PREWARM_IDLE_MS = 4;
const PREWARM_SHOW_FRAMES = 3;
const PREWARM_HOLD_FRAMES = 6;
const PREWARM_GAP_FRAMES = 7;
const PREWARM_LEAD_FRAMES = 20;
const PREWARM_FALLBACK_MS = 100;
const CANVAS_CPU = Object.freeze({ willReadFrequently: true });
const SHIELD_GAP_PX = 8;
const EDGE_PX = [12, 8, 16, 8];
const PX_STEPS = 4096;
const BOSS_P2 = BOSSES.phaseThresholds[0];
const BOSS_P3 = BOSSES.phaseThresholds[1];
const ENDLESS_CHUNK = LEVELS.endless.chunk;
const MINI_EVERY = LEVELS.endless.miniBossEvery;
const FULLSCREEN_OPTS = { navigationUI: 'hide' };
const NOOP = () => {};






const SCROLL_LIST_ID = Object.freeze({ title: 'scr-title', levels: 'level-grid', shop: 'shop-list', endless: 'endless-stats',
guide: 'guide-list' });





const FADE_LIST_IDS = Object.freeze(['level-grid', 'shop-list', 'guide-list']);

const TEXT_ENTRY_SELECTOR = 'input:not([type]), input[type="text"], input[type="search"], input[type="number"], input[type="email"], input[type="password"], input[type="tel"], input[type="url"], textarea, select, [contenteditable]:not([contenteditable="false"])';
const WHEEL_LINE_PX = 40;
const PAGE_FRAC = 0.85;
const BOSS_NAME_PAD_R = 4;


const PENDING_FALLBACK_MS = UIJ.pendingScreenFallbackMs > 0 ? UIJ.pendingScreenFallbackMs : 250;



const STALE_CLICK_MAX_MS = UIJ.staleClickMaxMs > 0 ? UIJ.staleClickMaxMs : 2000;



const HUD_ARM_MS = UIJ.hudArmMs > 0 ? UIJ.hudArmMs : 1000;

const REAL_DT_MAX = UIJ.realDtMax > 0 ? UIJ.realDtMax : 0.25;

const BD_KEYS = Object.freeze(['kills', 'gates', 'piles', 'boss', 'bonus']);

const END_ICON_OF = Object.freeze({ hold: 'barricade', chase: 'safe', escort: 'flag' });



const TAG_SPLIT = /( · |\u00A0— )/;
const TAG_MARK_DOT = '\u00A0·';
const TAG_MARK_DASH = '\u00A0—';
const TAG_SPLIT_DOT = ' · ';



const DB = DISTRICT_RULES && DISTRICT_RULES.banner ? DISTRICT_RULES.banner : { seconds: 1.6, inSeconds: 0.22, outSeconds: 0.3, risePx: 6 };
const DB_S = DB.seconds > 0 ? DB.seconds : 1.6;
const DB_IN = clamp(DB.inSeconds / DB_S, 0, 0.5);
const DB_OUT = clamp(DB.outSeconds / DB_S, 0, 0.5);
const KF_DB = [
{ opacity: 0, transform: 'translateY(-' + DB.risePx + 'px)', easing: 'ease-out' },
{ opacity: 1, transform: 'translateY(0)', offset: DB_IN },
{ opacity: 1, transform: 'translateY(0)', offset: 1 - DB_OUT, easing: 'ease-in' },
{ opacity: 0, transform: 'translateY(0)' },
];
const KF_DB_RM = [
{ opacity: 0, easing: 'ease-out' }, { opacity: 1, offset: DB_IN }, { opacity: 1, offset: 1 - DB_OUT, easing: 'ease-in' }, { opacity: 0 },
];
const T_DB = { duration: DB_S * 1000, fill: 'both' };



const DB_NEW_S = DB.newSeconds > DB_S ? DB.newSeconds : DB_S;
const DB_NEW_IN = clamp(DB.inSeconds / DB_NEW_S, 0, 0.5);
const DB_NEW_OUT = clamp(DB.outSeconds / DB_NEW_S, 0, 0.5);
const KF_DB_NEW = [
{ opacity: 0, transform: 'translateY(-' + DB.risePx + 'px) scale(0.96)', easing: 'ease-out' },
{ opacity: 1, transform: 'translateY(0) scale(1)', offset: DB_NEW_IN },
{ opacity: 1, transform: 'translateY(0) scale(1)', offset: 1 - DB_NEW_OUT, easing: 'ease-in' },
{ opacity: 0, transform: 'translateY(0) scale(1)' },
];
const KF_DB_NEW_RM = [
{ opacity: 0, easing: 'ease-out' }, { opacity: 1, offset: DB_NEW_IN }, { opacity: 1, offset: 1 - DB_NEW_OUT, easing: 'ease-in' }, { opacity: 0 },
];
const T_DB_NEW = { duration: DB_NEW_S * 1000, fill: 'both' };
const DB_GLOW_ALPHA = 0.32;
const TILE_BAND_LEVELS = DISTRICT_RULES && DISTRICT_RULES.levelsPerDistrict > 0 ? DISTRICT_RULES.levelsPerDistrict : 5;
const TILE_TINT_ALPHA = 0.16;



const SW_CHECK_S = 1800;
const SW_FIRST_CHECK_MS = 2500;
const SW_RELOAD_FALLBACK_MS = 4000;
const SW_SKIP_MSG = Object.freeze({ type: 'SKIP_WAITING' });


const SW_BUILD_MSG = Object.freeze({ type: 'GET_BUILD' });
const SW_ASK_MS = 3000;
const SW_ASK_PAGE = 0, SW_ASK_CAND = 1;


const TYPES_PREVIEW_ON = Object.freeze({ horde: true, night: true });
const BRIEF_HINT = 'mode.';
const TYPE_ROW = 'type.';
const ANCHOR_SLOP_PX = 8;
const SEGMENTS_MAX = 6;
const ENRAGE_WARN_S = 5;
const ENRAGE_HINT = 'boss.enrage';
const ENRAGE_HINT_OPTS = Object.freeze({ priority: true });
const ANCHOR_CLASS = Object.freeze({ repair: 'anchor an-repair', rebuild: 'anchor an-repair', gap: 'anchor an-gap', busy: 'anchor an-gap', nokits: 'anchor an-nokits', info: 'anchor an-info' });
const P_ANCHOR_TAP = { id: '' };
const P_ACTION = { id: '' };
const P_BRIEF = { brief: '' };




const SCREEN_EL_ID = Object.freeze({
boot: 'scr-boot', title: 'scr-title', levels: 'scr-levels', shop: 'scr-shop', settings: 'scr-settings',
pause: 'scr-pause', complete: 'scr-complete', gameover: 'scr-gameover', endless: 'scr-endless', guide: 'scr-guide', brief: 'scr-brief',
hard: 'scr-hard', hardnew: 'scr-hardnew',
});
const SCREEN_IDS = Object.freeze(['boot', 'title', 'levels', 'shop', 'settings', 'pause', 'complete', 'gameover', 'endless', 'guide', 'brief', 'hard', 'hardnew']);
const OVERLAY_IDS = Object.freeze({ settings: true, guide: true, hard: true, hardnew: true });

const HUD_UNDER = Object.freeze({ pause: true, complete: true, gameover: true, endless: true, brief: true });

const BACK_STATES = Object.freeze(['title', 'complete', 'gameover']);
const UPGRADE_IDS = Object.freeze(Object.keys(UPGRADES));
const QUALITY_OPTIONS = Object.freeze(['auto', 'low', 'med', 'high']);


const P_SCREEN = { id: null, prev: null };
const P_BUTTON = { id: '' };
const P_SETTINGS = { key: '', value: null };
const P_BUY = { id: '', rank: 0, cost: 0 };


const KF_SLIDE_DOWN = [{ transform: 'translateY(-140%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }];
const KF_POP_IN = [{ transform: 'scale(0.6)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }];
const KF_STAR = [{ transform: 'scale(' + STAR_FROM + ') rotate(-25deg)', opacity: 0 }, { transform: 'scale(0.9) rotate(4deg)', opacity: 1, offset: 0.75 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 }];
const KF_PUNCH = [{ transform: 'scale(1)' }, { transform: 'scale(' + JUICE.coinFlight.punch + ')' }, { transform: 'scale(1)' }];
const KF_PULSE = [{ transform: 'scale(1)', opacity: 0.85 }, { transform: 'scale(1.35)', opacity: 1 }, { transform: 'scale(1)', opacity: 0.85 }];
const KF_SHAKE = [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }];
const KF_FLASH = [{ filter: 'brightness(1.8)' }, { filter: 'brightness(1)' }];
const KF_LB_TOP = [{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }];
const KF_LB_BOTTOM = [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }];
const KF_HAND = [{ transform: 'translateX(-' + HAND_SWAY_PX + 'px)' }, { transform: 'translateX(' + HAND_SWAY_PX + 'px)' }];
const KF_BOSS_RAGE = [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }];
const T_BOSS_IN = { duration: BOSS_IN_MS, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.2)', fill: 'backwards' };
const T_NAMECARD = { duration: UIJ.bossBarInMs, easing: 'ease-out', fill: 'backwards' };
const T_STAR = { duration: STAR_STAGGER * 1000, easing: 'ease-out', fill: 'backwards' };
const T_PUNCH = { duration: JUICE.coinFlight.seconds * 500, easing: 'ease-out' };
const T_PULSE = { duration: SKULL_PERIOD_MS, iterations: Infinity, easing: 'ease-in-out' };
const T_SHAKE = { duration: UIJ.purchaseFlashMs, easing: 'ease-out' };
const T_FLASH = { duration: UIJ.purchaseFlashMs, easing: 'ease-out' };
const T_LETTERBOX = { duration: UIJ.bossBarInMs, easing: 'ease-out', fill: 'backwards' };
const T_HAND = { duration: HAND_SWAY_MS, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' };
const T_RAGE = { duration: SKULL_PERIOD_MS * 0.6, iterations: Infinity, easing: 'ease-in-out' };

const KF_FIRE_DENY = [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }];
const T_FIRE_DENY = { duration: 260, easing: 'ease-out' };


const FIRE_EMPTY_S = (UIJ.fireEmptyMs > 0 ? UIJ.fireEmptyMs : 900) / 1000;
const KF_FIRE_EMPTY = [
{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, transform: 'translateX(-5px)', offset: 0.12 }, { transform: 'translateX(5px)', offset: 0.24 },
{ transform: 'translateX(-3px)', offset: 0.36 }, { opacity: 1, transform: 'translateX(0)', offset: 0.75 }, { opacity: 0, transform: 'scale(0.96)' },
];
const T_FIRE_EMPTY = { duration: FIRE_EMPTY_S * 1000, easing: 'ease-out' };





function hexCss(hex) {
return '#' + (((hex >>> 0) & 0xFFFFFF).toString(16).padStart(6, '0'));
}

function rgbaCss(hex, a) {
const h = (hex >>> 0) & 0xFFFFFF;
return 'rgba(' + ((h >> 16) & 255) + ',' + ((h >> 8) & 255) + ',' + (h & 255) + ',' + a + ')';
}


function itemEntry(id) {
if (typeof id !== 'string') return null;
const dot = id.indexOf('.');
if (dot < 0) return null;
const cat = id.slice(0, dot), key = id.slice(dot + 1);
if (cat === 'weapon') return WEAPONS[key] || null;
if (cat === 'gear') return GEAR[key] || null;
return null;
}

function isWeaponId(id) { return typeof id === 'string' && id.indexOf('weapon.') === 0; }



function isBossHint(id) { return typeof id === 'string' && (id.indexOf('boss') === 0 || id.indexOf('dodge.') === 0); }


function isBlackout(L, type) { return !!type && type.night === true && NIGHT.blackout.districts.indexOf(districtForLevel(L).id) !== -1; }


const LEGEND2_KEYS = Object.freeze(['horde', 'night', 'chase', 'escort']);


function typeBadgeClass(key, blackout) {
const t = LEVEL_TYPES[key];
if (!t || !t.badge) return '';
if (t.badge === 'crescent') return blackout ? 'tt tt-blackout' : 'tt tt-crescent';
return t.night ? 'tt tt-' + t.badge + ' tt-chip' : 'tt tt-' + t.badge;
}


function typeName(key, blackout) { return blackout ? STRINGS.types.blackout : STRINGS.modes[key]; }


function paintBadge(node, key, blackout) {
if (!node) return;
const cls = typeBadgeClass(key, blackout);
const keep = node.dataset.keep || '';
node.className = cls ? (keep ? keep + ' ' + cls : cls) : keep;
if (cls) node.style.setProperty('--tt-color', hexCss(LEVEL_TYPES[key].color));
if (node.hidden === !!cls) node.hidden = !cls;
}

function prefersReducedMotion() {
try {
if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
return !!(mq && mq.matches);
}
} catch (_) { }
return false;
}


function prefersDesktopSteerHint() {
try {
const fine = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && !!window.matchMedia('(pointer: fine)').matches;
const noTouch = typeof navigator !== 'undefined' && !!navigator && navigator.maxTouchPoints === 0;
return fine || noTouch;
} catch (_) {
return false;
}
}


function typesPreview() {
try {
return new URLSearchParams(location.search).get('typesPreview') === '1';
} catch (_) {
return false;
}
}


function fmtMetres(m) {
return String(m).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0') + '\u00A0m';
}

function byId(doc, id) {
try { return doc.getElementById(id); } catch (_) { return null; }
}


function drawIcon(px, draw) {
try {
if (typeof document === 'undefined') return '';
const c = document.createElement('canvas');
c.width = px; c.height = px;
const g = c.getContext('2d');
if (!g) return '';
g.scale(px / 64, px / 64);
draw(g);
return c.toDataURL('image/png');
} catch (_) {
return '';
}
}

function roundRect(g, x, y, w, h, r) {
g.beginPath();
g.moveTo(x + r, y);
g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
g.closePath();
}

const OUTLINE = hexCss(PALETTE.glyph.outline);


const CARD_ICON_DRAW = {
squad(g) {
const heads = [[20, 38], [44, 38], [32, 28]];
for (let i = 0; i < heads.length; i++) {
const x = heads[i][0], y = heads[i][1];
g.fillStyle = hexCss(PALETTE.soldier.uniform);
roundRect(g, x - 11, y + 8, 22, 18, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = OUTLINE; g.stroke();
g.beginPath(); g.arc(x, y + 2, 8, 0, Math.PI * 2); g.fillStyle = hexCss(PALETTE.soldier.skin); g.fill(); g.stroke();
g.beginPath(); g.arc(x, y, 10, Math.PI, 0); g.closePath(); g.fillStyle = hexCss(PALETTE.soldier.helmet); g.fill(); g.stroke();
}
},
fireRate(g) {
g.lineWidth = 3; g.strokeStyle = OUTLINE;
for (let i = 0; i < 3; i++) {
const y = 16 + i * 14, x = 18 + i * 6;
g.fillStyle = hexCss(PALETTE.gate.max);
g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 22, y - 5); g.quadraticCurveTo(x + 34, y, x + 22, y + 5); g.lineTo(x, y + 5); g.closePath(); g.fill(); g.stroke();
g.strokeStyle = rgbaCss(PALETTE.ui.text, 0.75); g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x - 4, y); g.stroke(); g.strokeStyle = OUTLINE;
}
},
damage(g) {
const n = 8;
g.beginPath();
for (let i = 0; i < n * 2; i++) {
const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, r = i % 2 === 0 ? 28 : 13;
const x = 32 + Math.cos(a) * r, y = 32 + Math.sin(a) * r;
if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
}
g.closePath(); g.fillStyle = hexCss(PALETTE.ui.danger); g.fill(); g.lineWidth = 3; g.strokeStyle = OUTLINE; g.stroke();
g.beginPath(); g.arc(32, 32, 9, 0, Math.PI * 2); g.fillStyle = hexCss(PALETTE.ui.primary); g.fill();
},


coinMult(g) {
g.beginPath(); g.arc(26, 38, 21, 0, Math.PI * 2); g.fillStyle = hexCss(PALETTE.ui.coin); g.fill(); g.lineWidth = 3; g.strokeStyle = OUTLINE; g.stroke();
g.beginPath(); g.arc(26, 38, 14, 0, Math.PI * 2); g.strokeStyle = hexCss(PALETTE.ui.primaryBorder); g.lineWidth = 2.5; g.stroke();
g.fillStyle = rgbaCss(0xFFFFFF, 0.55); g.beginPath(); g.arc(19, 31, 5, 0, Math.PI * 2); g.fill();
roundRect(g, 30, 4, 32, 24, 11); g.fillStyle = hexCss(PALETTE.ui.primary); g.fill(); g.lineWidth = 3; g.strokeStyle = OUTLINE; g.stroke();
g.fillStyle = hexCss(PALETTE.ui.primaryText); g.lineWidth = 2; g.lineJoin = 'round';
g.beginPath(); g.moveTo(46, 7.5); g.lineTo(55, 16.5); g.lineTo(50, 16.5); g.lineTo(50, 24.5); g.lineTo(42, 24.5); g.lineTo(42, 16.5); g.lineTo(37, 16.5);
g.closePath(); g.fill(); g.stroke();
},
bossDamage(g) {
g.lineWidth = 3; g.strokeStyle = OUTLINE;
g.fillStyle = hexCss(PALETTE.ui.text);
g.beginPath(); g.arc(32, 28, 20, Math.PI * 0.9, Math.PI * 2.1); g.lineTo(46, 46); g.lineTo(18, 46); g.closePath(); g.fill(); g.stroke();
roundRect(g, 22, 42, 20, 12, 3); g.fill(); g.stroke();
g.fillStyle = hexCss(PALETTE.ui.danger);
g.beginPath(); g.arc(24, 30, 6, 0, Math.PI * 2); g.fill();
g.beginPath(); g.arc(40, 30, 6, 0, Math.PI * 2); g.fill();
g.fillStyle = OUTLINE; g.beginPath(); g.moveTo(32, 36); g.lineTo(29, 42); g.lineTo(35, 42); g.closePath(); g.fill();
},
};


function drawHandIcon(g) {
g.lineWidth = 4; g.strokeStyle = OUTLINE; g.lineJoin = 'round';
g.fillStyle = hexCss(PALETTE.ui.text);
for (let s = -1; s <= 1; s += 2) {
g.beginPath(); g.moveTo(32 + s * 30, 32); g.lineTo(32 + s * 19, 22); g.lineTo(32 + s * 19, 42); g.closePath(); g.fill(); g.stroke();
}
g.beginPath(); g.arc(32, 32, 13, 0, Math.PI * 2); g.fillStyle = rgbaCss(PALETTE.ui.text, 0.35); g.fill();
g.beginPath(); g.arc(32, 32, 8, 0, Math.PI * 2); g.fillStyle = hexCss(PALETTE.ui.text); g.fill(); g.stroke();
}


const DEFAULT_SETTINGS = Object.freeze({ sound: 100, music: 70, haptics: true, quality: 'auto', reducedMotion: null, hcGates: false, largeText: false, sensitivity: 1,
nightBright: false, leftHanded: false });






export class UI {
constructor(ctx) {
this.ctx = ctx;

this.debugPanel = null;

this._doc = null;
this._el = null;
this._screens = null;
this._unsubs = [];
this._domOff = [];
this._mq = null;
this._mqReduced = false;


this._pct = null;
this._opa = null;
this._secs = null;
this._ringCache = new Map();
this._iconCache = new Map();


this._clock = 0.5; this._clock = 0;
this._tclock = 0.5; this._tclock = 0;
this._hudAcc = 0.5; this._hudAcc = 0;
this._reduced = false;
this._blur = false;
this._htmlDirty = false;
this._uiScale = 1;
this._uiScaleStr = '';


this._current = 'boot';
this._beforeSettings = null;
this._pendingSet = false;
this._pendingId = null;
this._pendingTimer = 0;
this._onPendingTimer = () => { this._pendingTimer = 0; if (this._pendingSet) this._flushPendingScreen(); };




this._downStamp = 0;
this._shownStamp = 0;
this._shownWait = 0;
this._shownAt = 0;
this._paintArmed = false;
this._inUpdate = false;
this._hudArm = false;


this._paintRaf = 0;
this._onPaintFrame = () => { this._paintRaf = 0; if (this._shownWait > 0) { this._shownWait = 0; this._armPaintMark(); } };
this._onPaintMark = () => {
if (!this._paintArmed) return;
this._paintArmed = false;
this._shownStamp = Math.min(this._perfMs(), this._shownAt + STALE_CLICK_MAX_MS);
};
this._lastReal = 0.5; this._lastReal = 0;
this._ncTagText = '';
this._ncTagGaps = [];
this._ncTagCheck = false;
this._bootHiding = false;
this._bootProgress = 0.5; this._bootProgress = 0;
this._bootPct = -1;
this._bootStep = -1;
this._bootCaptionSet = false;
this._pq = null;
this.runReady = true;
this._runWait = null;
this._prewarmAnims = [];
this._bootHold = false;
this._bootHideReq = false;


this._fireShown = false;
this._fireId = '';
this._fireBusy = -1;
this._fireCount = -1;
this._fireRingId = '';
this._fireRingStr = null;
this._fireRing = -1;
this._fireDur = 0.5; this._fireDur = 0;
this._fireClickUntil = 0;
this._fireEmptyUntil = 0;
this._fireAnim = null;
this._fireIcons = new Map();
this._gpSeen = false;
this._gpOk = true;
this._gpA = false;
this._startingBtn = null;
this._hudVisible = false;
this._lastCompleteEndless = false;
this._saveDirty = false;
this._shopBadge = false;
this._prevBest = -1;
this._volatileShown = false;
this._fsAvailable = false;
this._iconsReady = false;


this._hudResetPending = false;
this._runLevel = 1;
this._runEndless = false;
this._tickFrac = new Float32Array(MAX_TICKS);
this._tickCount = 0;
this._ticksDirty = false;
this._tickEls = null;
this._txPct = null;



this._progBarW = 0.5; this._progBarW = 0;
this._progFrac = 0.5; this._progFrac = 0;
this._progDirty = false;
this._progIdx = -1;
this._skullPulse = false;
this._skullDirty = false;
this._skullAnim = null;


this._coinShown = -1;
this._coinValue = 0.5; this._coinValue = 0;
this._coinFrom = 0.5; this._coinFrom = 0;
this._coinTo = 0.5; this._coinTo = 0;
this._coinT = 0.5; this._coinT = 0;
this._coinTween = false;
this._coinTotal = 0.5; this._coinTotal = 0;
this._coinHold = false;


this._puId = ['', '', ''];
this._puDur = new Float64Array(MAX_PILLS);
this._puStart = new Float64Array(MAX_PILLS);
this._puLeft = new Float64Array(MAX_PILLS);
this._puFlash = new Uint8Array(MAX_PILLS);
this._puCount = 0;
this._puEls = null;
this._puShownId = ['', '', ''];
this._puRing = new Int16Array(MAX_PILLS);
this._puSec = new Int16Array(MAX_PILLS);
this._puOpa = new Int16Array(MAX_PILLS);
this._puRings = [null, null, null];

this._puIcon = ['', '', ''];
this._puColor = new Int32Array(MAX_PILLS).fill(-1);
this._puHud = new Uint8Array(MAX_PILLS);


this._plates = 0;
this._platesShown = -1;
this._shieldAnchorOk = false;
this._shieldW = 0;
this._shieldH = 0;
this._shieldX = -0.5; this._shieldX = -1;
this._shieldY = -0.5; this._shieldY = -1;


this._lx = 0.5; this._lx = 0; this._ly = 0.5; this._ly = 0; this._lhw = 0.5; this._lhw = 0; this._lhh = 0.5; this._lhh = 0;
this._appW = 0; this._appH = 0;
this._px = null;


this._progDist = 0.5; this._progDist = 0;
this._progLen = 0.5; this._progLen = 0;
this._skullShown = true;
this._metresShown = -1;


this._pointerMode = false;


this._bossShowPending = false;
this._bossOn = false;
this._bossName = '';
this._bossMini = false;
this._bossHold = false;
this._bossTwins = false;
this._bossFrac = 0.5; this._bossFrac = 1;
this._bossPhase = 1;
this._bossShieldUp = false;
this._bossDirty = false;
this._bossHideAt = 0.5; this._bossHideAt = 0;
this._bossIdx = -1;
this._bossColor = '';
this._bossRage = null;
this._bossColors = null;
this._lbOn = false;
this._lbShown = false;
this._ncPending = false;
this._ncUntil = 0.5; this._ncUntil = 0;
this._ncShown = false;





this._hintId = '';
this._hintText = '';
this._hintHideReq = false;
this._hintShown = false;
this._hintUntil = 0.5; this._hintUntil = 0;
this._hintAt = 0.5; this._hintAt = 0;
this._hintHold = 0.5; this._hintHold = 0;
this._hintKey = null;
this._hintPri = false;
this._hintEv = -1;
this._hintMarked = false;
this._hintCut = false;
this._hintTone = '';
this._handAnim = null;
this._hqId = new Array(HINT_QMAX).fill('');
this._hqText = new Array(HINT_QMAX).fill('');
this._hqAt = new Float64Array(HINT_QMAX);
this._hqHold = new Float64Array(HINT_QMAX);
this._hqKey = new Array(HINT_QMAX).fill(null);
this._hqPri = new Uint8Array(HINT_QMAX);
this._hqEv = new Float64Array(HINT_QMAX).fill(-1);
this._hqBack = new Uint8Array(HINT_QMAX);
this._hqLen = 0;
this._slowedRun = [];

this._ncdQ = [];
this._ncdShown = false;
this._ncOn = false;
this._ncdUntil = 0.5; this._ncdUntil = 0;
this._ncdHideReq = false;

this._guideBuilt = false;
this._guideRows = null;
this._guideSeen = [];
this._guideScrollTo = null;
this._guideNew = -1;
this._guideHeads = null;
this._codexMigrated = false;

this._bossArch = '';
this._bossPhaseLabel = '';
this._bossPhaseUntil = 0.5; this._bossPhaseUntil = 0;
this._bossPhaseReq = false;
this._lbDock = false;
this._lbDockN = -1;

this._ro = null;
this._hintBoxOk = false;
this._hintBL = 0; this._hintBT = 0; this._hintBW = 0; this._hintBH = 0;
this._hintEdgeL = EDGE_PX[3]; this._hintEdgeR = EDGE_PX[1];
this._hintShift = 0;
this._shiftStr = null;


this._flashHex = -1;
this._flashCss = '';
this._flashCssDirty = false;
this._flashA0 = 0.5; this._flashA0 = 0;
this._flashDur = 0.5; this._flashDur = 0;
this._flashT = 0.5; this._flashT = 0;
this._flashOn = false;
this._flashOpa = -1;
this._vigHex = -1;
this._vigCss = '';
this._vigCssDirty = false;
this._vigDur = 0.5; this._vigDur = 0;
this._vigT = 0.5; this._vigT = 0;
this._vigA0 = 0.5; this._vigA0 = 1;
this._vigOn = false;
this._vigOpa = -1;


this._coinPosDirty = true;
this._coinX = 0.5; this._coinX = 0; this._coinY = 0.5; this._coinY = 0;
this._mx = 0.5; this._mx = 0; this._my = 0.5; this._my = 0;
this._puPosDirty = true;
this._puPos = new Float32Array(MAX_PILLS * 2 + 6);
this._puPosOk = new Uint8Array(MAX_PILLS + 3);


this._cmp = { level: 1, stars: 0, coins: 0, survivors: 0, eBoss: 0, score: 0, kills: 0, gates: 0, piles: 0, boss: 0, bonus: 0,
bonusStars: 0, bonusSurv: 0, split: false,
typeKey: 'standard', eTarget: 0, metric: 0, modeKills: 0, bonusMode: 0, hard: null };
this._cmpFresh = false;
this._cmpAnimating = false;
this._cmpT = 0.5; this._cmpT = 0;
this._cmpStarsShown = 0;
this._cmpCoinShown = -1;


this._cmpDrive = false;
this._cmpBase = 0;
this._cmpWalletFrom = 0;
this._fail = { level: 1, fraction: 0, coinsKept: 0, idle: false, cause: '', base: '', counted: true, hold: false, holdActions: 0, surgesCleared: 0, kills: 0, total: 0, hard: null };
this._end = { distance: 0, score: 0, best: 0, coins: 0, chunks: 0, newBest: false };


this._cards = null;
this._cardIconsDone = false;
this._shopNoteText = '';


this._confirmArmed = false;
this._confirmUntil = 0;
this._confirmArmedAt = 0;


this._lvTiles = null;
this._lvEndless = null;
this._hardMode = false;
this._hardL = 0;
this._hardMods = 0;
this._lvScrollPending = false;


this._fatalShown = false;
this._fatalMsg = '';
this._errorTimer = 0;
this._pendingErr = '';
this._debugText = '';


this._onClickDom = (e) => this._click(e);
this._onInputDom = (e) => this._input(e, false);
this._onChangeDom = (e) => this._input(e, true);
this._onKeyDom = (e) => this._key(e);
this._onWheelDom = (e) => this._wheel(e);
this._onFirePointer = (e) => this._firePointer(e);
this._onActionPointer = (e) => this._actionPointer(e);
this._onGamepad = () => { this._gpSeen = true; };


this._onPointerDom = (e) => {
if (this._paintArmed) this._onPaintMark();
if (e && e.isTrusted && e.timeStamp > 0) this._downStamp = e.timeStamp;
if (!this._pointerMode) this._setPointerMode(true);
};
this._onFsChange = () => this._fsChanged();
this._onFsRefused = () => this._syncFullscreenButton();
this._scrollLists = null;
this._fadeLists = [];
this._fadeCss = [];
this._bnRoom = -1;
this._onListScroll = (e) => { if (e && e.currentTarget) this._listFade(e.currentTarget); };
this._onMqChange = () => this._mediaChanged();
this._onErrorTimeout = () => this._hideErrorToast();
this._onResize = (entries) => this._observed(entries);
this._bitmapsReq = 0;
this._blobUrls = [];
this._shieldWaiting = false;
this._focusPending = null;


this._dbLabel = '';
this._dbAccent = -1;
this._dbShownLabel = '';
this._dbShownAccent = -1;
this._dbReq = false;
this._dbHideReq = false;
this._dbShown = false;
this._dbUntil = 0.5; this._dbUntil = 0;
this._dbAnim = null;
this._dbAnimPaused = false;

this._dbNew = false;
this._dbKicker = '';
this._dbShownKicker = null;
this._dbShownNew = false;
this._dbShownAt = 0.5; this._dbShownAt = 0;
this._dbDur = 0.5; this._dbDur = 0;
this._dbAnimMs = -1;
this._puOn = false;
this._runDistrict = '';
this._dbKickColor = -1;
this._dbShownKickColor = -2;



this._typesOn = null;
this._runETarget = 0;
this._briefKey = '';
this._briefReq = false;
this._clockAt = 0;
this._clockFor = 0;
this._clockShown = -1;
this._clockWarn = false;
this._clockReq = -1;
this._clockMode = 0;

this._hkSegs = 0;
this._hkFilled = 0;
this._hkEnd = 'skull';
this._hkLabel = '';
this._hkProgDirty = false;
this._hkSegsShown = -1; this._hkEndShown = ''; this._hkLabelShown = null;
this._hcText = ''; this._hcRed = false; this._hcDirty = false; this._hcShownOn = false; this._hcShownText = '';
this._anN = 0;
this._anId = []; this._anX = []; this._anY = []; this._anState = []; this._anLabel = [];
this._anDirty = false;
this._anEls = null;
this._tapSeq = 0;
this._ac = { on: false, id: '', icon: '', label: '', badge: -1, disabled: false };
this._acDirty = false;
this._acShown = { on: false, icon: '', label: '', badge: -2, disabled: false };
this._acClickUntil = 0;
this._acAnim = null;
this._hb = { text: '', kicker: '', color: -1, seconds: 0, top: false };
this._hbReq = false; this._hbShown = false; this._hbUntil = 0; this._hbTop = false;
this._hbShownKicker = null; this._hbShownColor = -2;
this._hlb = []; this._hlbNext = 0; this._hlbOn = false;


this._swReg = null;
this._swHadController = false;
this._swWaiting = null;
this._swUpdate = false;
this._swShown = false;
this._swDirty = false;
this._swReloading = false;
this._swCheckedAt = 0.5; this._swCheckedAt = -SW_CHECK_S;
this._swCheckTimer = 0;
this._swFirstDone = false;

this._swPageSw = '';
this._swPageKnown = false;
this._swCand = null;
this._swCandInfo = null;
this._swCandDone = false;
this._swAskTimer = [0, 0];
this._swAskPort = [null, null];
this._swAskGen = [0, 0];
this._onSwCheck = () => this._swCheckNow();
this._onSwController = () => this._swControllerChanged();
this._onSwUpdateFound = () => { const r = this._swReg; if (r && r.installing) this._swTrack(r.installing); };
}






init() {
const doc = typeof document !== 'undefined' ? document : null;
this._doc = doc;
if (!doc) return this;
this._buildTables();
this._typesOn = typesPreview() ? TYPES_PREVIEW_ON : null;
this._cacheDom(doc);
this._buildPills(doc);
this._buildTicks(doc);
this._buildShopCards(doc);
this._buildSegments(doc);
this._applyStaticText(doc);
this._buildTypeUi(doc);
this._hideUnsupported();
this._wireDom(doc);
this._subscribe();
this._probeMedia();
this._applyHtmlClasses();
const el = this._el;
this.debugPanel = el.debug || null;
if (el.debug) el.debug.hidden = !(this.ctx.config && this.ctx.config.debug);
this._fsAvailable = this._probeFullscreen();


if (el.rowFullscreen && el.rowFullscreen.hidden === this._fsAvailable) el.rowFullscreen.hidden = !this._fsAvailable;
try {
const rs = doc.documentElement.style;
rs.setProperty('--screen-fade', FADE_MS + 'ms');
rs.setProperty('--hint-bottom', String(HINT_BOTTOM));
rs.setProperty('--hint-maxw', HINT_MAXW_PCT + '%');
rs.setProperty('--hint-alpha', String(HINT_ALPHA));
} catch (_) { }


for (let i = 0; i < SCREEN_IDS.length; i++) {
const s = this._screens[SCREEN_IDS[i]];
if (s) { try { s.classList.add('enter'); } catch (_) { } }
}
if (el.hud) { try { el.hud.classList.add('enter'); } catch (_) { } }
this._observe();
this._swInit();
this.showScreen('boot');
this.refit();
this._pq = this._prewarmSteps();
this.runReady = false;
return this;
}


dispose() {
for (let i = 0; i < this._unsubs.length; i++) {
try { this._unsubs[i](); } catch (_) { }
}
this._unsubs.length = 0;
for (let i = 0; i < this._domOff.length; i++) {
const d = this._domOff[i];
try { d[0].removeEventListener(d[1], d[2], d[3]); } catch (_) { }
}
this._domOff.length = 0;
if (this._mq) {
try {
if (typeof this._mq.removeEventListener === 'function') this._mq.removeEventListener('change', this._onMqChange);
else if (typeof this._mq.removeListener === 'function') this._mq.removeListener(this._onMqChange);
} catch (_) { }
this._mq = null;
}
if (this._errorTimer) { try { clearTimeout(this._errorTimer); } catch (_) { } this._errorTimer = 0; }
if (this._pendingTimer) { try { clearTimeout(this._pendingTimer); } catch (_) { } this._pendingTimer = 0; }
if (this._paintRaf) { try { cancelAnimationFrame(this._paintRaf); } catch (_) { } this._paintRaf = 0; }
this._cancelAnim(this._skullAnim); this._skullAnim = null;
this._cancelAnim(this._bossRage); this._bossRage = null;
this._cancelAnim(this._handAnim); this._handAnim = null;
this._cancelAnim(this._dbAnim); this._dbAnim = null;
this._cancelAnim(this._acAnim); this._acAnim = null;
this._swReg = null; this._swWaiting = null;
if (this._swCheckTimer) { try { clearTimeout(this._swCheckTimer); } catch (_) { } this._swCheckTimer = 0; }
this._swAskEnd(SW_ASK_PAGE); this._swAskEnd(SW_ASK_CAND); this._swCand = null;
if (this._ro) { try { this._ro.disconnect(); } catch (_) { } this._ro = null; }
for (let i = 0; i < this._blobUrls.length; i++) { try { URL.revokeObjectURL(this._blobUrls[i]); } catch (_) { } }
this._blobUrls.length = 0;
this._bitmapsReq = 0;
}





_buildTables() {
const pct = new Array(PCT_STEPS + 1);
for (let i = 0; i <= PCT_STEPS; i++) pct[i] = (i / (PCT_STEPS / 100)) + '%';
this._pct = pct;
const opa = new Array(OPA_STEPS + 1);
for (let i = 0; i <= OPA_STEPS; i++) opa[i] = String(i / OPA_STEPS);
this._opa = opa;
const secs = new Array(SECONDS_TABLE);
for (let i = 0; i < SECONDS_TABLE; i++) secs[i] = STRINGS.hud.seconds(i);
this._secs = secs;
const px = new Array(PX_STEPS);
for (let i = 0; i < PX_STEPS; i++) px[i] = i + 'px';
this._px = px;


const txFill = new Array(PCT_STEPS + 1), txPos = new Array(PCT_STEPS + 1);
for (let i = 0; i <= PCT_STEPS; i++) {
const p = i / (PCT_STEPS / 100);
txFill[i] = 'translateX(' + (p - 100) + '%)';
txPos[i] = 'translateX(' + p + '%)';
}
this._txFill = txFill;
this._txPct = txPos;
const sh = new Array(SHIFT_STEPS * 2 + 1);
for (let k = -SHIFT_STEPS; k <= SHIFT_STEPS; k++) sh[k + SHIFT_STEPS] = (k * SHIFT_STEP_PX) + 'px 0px';
this._shiftStr = sh;
const U = PALETTE.ui;
this._bossColors = { base: hexCss(U.bossBar), p2: hexCss(U.bossBarPhase2), p3: hexCss(U.bossBarPhase3), shield: hexCss(U.bossBarShield) };
}

_cacheDom(doc) {
const g = (id) => byId(doc, id);
const el = {
app: this.ctx.app || g('app'), ui: g('ui'), hud: g('hud'),
btnPause: g('btn-pause'), progressLabel: g('progress-label'), progressFill: g('progress-fill'), progressSquad: g('progress-squad'),
progressSkull: g('progress-skull'), progressTicks: g('progress-ticks'),
coins: g('coins'), coinsValue: g('coins-value'), coinIcon: null,
powerups: g('powerups'), shield: g('shield'), shieldValue: g('shield-value'), shieldIcon: null,
bossbar: g('bossbar'), bossName: g('boss-name'), bossTrack: g('boss-track'), bossFill: g('boss-fill'),
letterbox: g('letterbox'), letterboxBottom: g('letterbox-bottom'),
hint: g('hint'), hintHand: g('hint-hand'), hintText: g('hint-text'), namecard: g('namecard'), ncLabel: null, ncName: null,
flash: g('flash'), vignette: g('vignette'),
bootBar: g('boot-bar'), bootFill: g('boot-fill'), bootText: g('boot-text'),
btnSettings: g('btn-settings'), titleCoins: g('title-coins'), titleCoinsValue: null, btnPlay: g('btn-play'), titleCaption: g('title-caption'),
btnShop: g('btn-shop'), btnLevels: g('btn-levels'), btnEndless: g('btn-endless'), btnFullscreen: g('btn-fullscreen'), version: g('version'),
levelGrid: g('level-grid'), shopCoins: g('shop-coins'), shopCoinsValue: null, shopList: g('shop-list'),
setSound: g('set-sound'), setMusic: g('set-music'), setHaptics: g('set-haptics'), setQuality: g('set-quality'),
setReduced: g('set-reduced'), setHc: g('set-hc'), setLarge: g('set-large'), setSens: g('set-sens'), btnResetSave: g('btn-reset-save'),
setFullscreen: g('set-fullscreen'), rowFullscreen: g('row-fullscreen'),
qualityNote: g('quality-note'), shopNote: g('shop-note'), pauseControls: g('pause-controls'), retryNote: g('retry-note'),
btnResume: g('btn-resume'), btnRestart: g('btn-restart'), btnPauseSettings: g('btn-pause-settings'), btnQuit: g('btn-quit'),
completeTitle: g('complete-title'), stars: null, completeCoins: g('complete-coins'), completeBreakdown: g('complete-breakdown'),
completeBest: g('complete-best'), btnNext: g('btn-next'), btnReplay: g('btn-replay'), btnCompleteShop: g('btn-complete-shop'), btnCompleteHome: g('btn-complete-home'),
gameoverLevel: g('gameover-level'), gameoverInfo: g('gameover-info'), btnRetry: g('btn-retry'), btnGameoverShop: g('btn-gameover-shop'), btnHome: g('btn-home'),
endlessStats: g('endless-stats'), btnEndlessRetry: g('btn-endless-retry'), btnEndlessHome: g('btn-endless-home'),
overlayMsg: g('overlay-msg'), overlayText: g('overlay-text'),
errorBox: g('error-box'), errorText: g('error-text'), btnReload: g('btn-reload'),
debug: g('debug'),
btnFire: g('btn-fire'), fireRing: null, fireIcon: null, fireBadge: null, fireLabel: null, fireKey: null,
districtBanner: g('district-banner'), dbText: null, titleDistrict: null, btnUpdate: g('btn-update'), updText: null,
dbKicker: null, ncTag: null, lbCount: null, bnName: null, bnPhase: null,

newcard: g('newcard'), ncdIcon: null, ncdKicker: null, ncdName: null, ncdLine: null,
guideList: g('guide-list'), btnGuide: g('btn-guide'), btnPauseGuide: g('btn-pause-guide'), levelsLegend: g('levels-legend'),

briefBadge: g('brief-badge'), briefName: g('brief-name'), briefTagline: g('brief-tagline'), briefRows: g('brief-rows'), briefGoal: g('brief-goal'),
hudCounter: g('hud-counter'), hudAnchors: g('hud-anchors'), btnAction: g('btn-action'), actIcon: null, actLabel: null, actBadge: null,
hudBanner: g('hud-banner'), hbKicker: null, hbText: null, progressSegs: g('progress-segs'), bossClock: g('boss-clock'),
levelsLegend2: g('levels-legend2'), completeKicker: g('complete-kicker'), completeLine: g('complete-line'),
gameoverTitle: g('gameover-title'), gameoverTip: g('gameover-tip'),
setLeft: g('set-lefthand'), setNight: g('set-night'), rowNight: g('row-night'), playType: null, nextType: null,
btnHard: g('btn-hard'), btnHardMode: g('btn-hard-mode'), hardKicker: g('hard-kicker'), hardMark: g('hard-mark'),
hardChips: g('hard-chips'), hardBest: g('hard-best'), btnHardGo: g('btn-hard-go'), completeHard: g('complete-hard'), btnNormal: g('btn-normal'),
};
try { if (el.districtBanner) el.dbText = el.districtBanner.querySelector('.db-text'); } catch (_) { el.dbText = null; }

if (el.districtBanner && el.dbText) {
try {
el.dbKicker = el.districtBanner.querySelector('.db-kicker');
if (!el.dbKicker) {
el.dbKicker = doc.createElement('span'); el.dbKicker.className = 'db-kicker'; el.dbKicker.hidden = true;
el.districtBanner.insertBefore(el.dbKicker, el.dbText);
}
} catch (_) { el.dbKicker = null; }
}
if (el.newcard) {
try {
el.ncdIcon = el.newcard.querySelector('.ncd-icon'); el.ncdKicker = el.newcard.querySelector('.ncd-kicker');
el.ncdName = el.newcard.querySelector('.ncd-name'); el.ncdLine = el.newcard.querySelector('.ncd-line');
} catch (_) { el.ncdIcon = null; }
if (el.ncdKicker) el.ncdKicker.textContent = STRINGS.codex.kicker;
}


if (el.bossName) {
el.bossName.textContent = '';
el.bnName = doc.createElement('span'); el.bnName.className = 'bn-name';
el.bnPhase = doc.createElement('span'); el.bnPhase.className = 'bn-phase'; el.bnPhase.hidden = true;
el.bossName.appendChild(el.bnName); el.bossName.appendChild(el.bnPhase);
}

if (el.letterboxBottom) {
el.lbCount = doc.createElement('span'); el.lbCount.className = 'lb-count'; el.lbCount.hidden = true;
el.letterboxBottom.appendChild(el.lbCount);
}
try { if (el.btnUpdate) el.updText = el.btnUpdate.querySelector('.upd-text'); } catch (_) { el.updText = null; }
if (el.btnFire) {
try {
el.fireRing = el.btnFire.querySelector('.fire-ring');
el.fireIcon = el.btnFire.querySelector('.fire-icon');
el.fireBadge = el.btnFire.querySelector('.fire-badge');
el.fireLabel = el.btnFire.querySelector('.fire-label');
el.fireKey = el.btnFire.querySelector('.fire-key');
} catch (_) { el.fireRing = null; el.fireIcon = null; el.fireBadge = null; el.fireLabel = null; el.fireKey = null; }
if (el.fireLabel) el.fireLabel.textContent = STRINGS.fire.label;
if (el.fireKey) el.fireKey.textContent = STRINGS.fire.key;
el.btnFire.setAttribute('aria-label', STRINGS.fire.label);
}

if (el.titleCaption) {
el.titleDistrict = doc.createElement('span');
el.titleDistrict.className = 'caption-district';
}
try { if (el.coins) el.coinIcon = el.coins.querySelector('.coin-icon'); } catch (_) { el.coinIcon = null; }
try { if (el.shield) el.shieldIcon = el.shield.querySelector('.shield-icon'); } catch (_) { el.shieldIcon = null; }
try { const s = g('stars'); el.stars = s ? s.querySelectorAll('i') : null; } catch (_) { el.stars = null; }

el.titleCoinsValue = this._fillCoinPill(doc, el.titleCoins);
el.shopCoinsValue = this._fillCoinPill(doc, el.shopCoins);

if (el.namecard) {
el.namecard.textContent = '';
el.ncLabel = doc.createElement('span'); el.ncLabel.className = 'nc-label'; el.ncLabel.textContent = STRINGS.boss.label;
el.ncName = doc.createElement('span'); el.ncName.className = 'nc-name';

el.ncTag = doc.createElement('span'); el.ncTag.className = 'nc-tag';
el.namecard.appendChild(el.ncLabel); el.namecard.appendChild(el.ncName); el.namecard.appendChild(el.ncTag);
}

if (el.progressFill && el.progressFill.parentNode && el.progressFill.parentNode.id !== 'progress-clip') {
try {
const clip = doc.createElement('div');
clip.id = 'progress-clip';
el.progressFill.parentNode.insertBefore(clip, el.progressFill);
clip.appendChild(el.progressFill);
} catch (_) { }
}

if (el.letterbox) el.letterbox.style.height = LETTERBOX_PCT + '%';
if (el.letterboxBottom) el.letterboxBottom.style.height = LETTERBOX_PCT + '%';

if (el.bossTrack) {
try {
const ticks = el.bossTrack.querySelectorAll('.tick');
for (let i = 0; i < ticks.length && i < BOSSES.phaseThresholds.length; i++) ticks[i].style.left = (BOSSES.phaseThresholds[i] * 100) + '%';
} catch (_) { }
}
this._el = el;
const screens = {};
for (let i = 0; i < SCREEN_IDS.length; i++) screens[SCREEN_IDS[i]] = g(SCREEN_EL_ID[SCREEN_IDS[i]]);
this._screens = screens;

const lists = {};
const listScreens = Object.keys(SCROLL_LIST_ID);
for (let i = 0; i < listScreens.length; i++) lists[listScreens[i]] = g(SCROLL_LIST_ID[listScreens[i]]);
this._scrollLists = lists;
for (let i = 0; i < FADE_LIST_IDS.length; i++) { const f = g(FADE_LIST_IDS[i]); if (f) this._fadeLists.push(f); }
}


_fillCoinPill(doc, pill) {
if (!pill) return null;
let value = null;
try { value = pill.querySelector('.pill-value'); } catch (_) { value = null; }
if (value) return value;
pill.textContent = '';
const icon = doc.createElement('span'); icon.className = 'coin-icon'; icon.setAttribute('aria-hidden', 'true');
value = doc.createElement('span'); value.className = 'pill-value';
pill.appendChild(icon); pill.appendChild(value);
pill.setAttribute('aria-label', STRINGS.aria.coins);
return value;
}

_buildPills(doc) {
const host = this._el.powerups;
const els = [];
if (host) host.textContent = '';
for (let i = 0; i < MAX_PILLS; i++) {
const root = doc.createElement('div'); root.className = 'pill pu'; root.hidden = true;
const ring = doc.createElement('div'); ring.className = 'ring';
const icon = doc.createElement('span'); icon.className = 'pu-icon'; icon.setAttribute('aria-hidden', 'true');
const time = doc.createElement('span'); time.className = 'pu-time';
root.appendChild(ring); root.appendChild(icon); root.appendChild(time);
if (host) host.appendChild(root);
els.push({ root, ring, icon, time });
}
this._puEls = els;
}

_buildTicks(doc) {
const host = this._el.progressTicks;
const els = [];
if (host) host.textContent = '';
for (let i = 0; i < MAX_TICKS; i++) {
const t = doc.createElement('i'); t.className = 'tick'; t.hidden = true;
if (host) host.appendChild(t);
els.push(t);
}
this._tickEls = els;
}

_buildShopCards(doc) {
const host = this._el.shopList;
const cards = {};
if (host) host.textContent = '';
for (let i = 0; i < UPGRADE_IDS.length; i++) {
const id = UPGRADE_IDS[i];
const u = UPGRADES[id];
const card = doc.createElement('div'); card.className = 'card'; card.dataset.id = id;
const icon = doc.createElement('span'); icon.className = 'card-icon'; icon.setAttribute('aria-hidden', 'true');
const body = doc.createElement('div'); body.className = 'card-body';
const name = doc.createElement('div'); name.className = 'card-name'; name.textContent = u.name;


const what = doc.createElement('div'); what.className = 'card-what'; what.textContent = u.desc || '';
const pips = doc.createElement('div'); pips.className = 'pips';
const pipEls = [];
for (let k = 0; k < u.ranks; k++) { const p = doc.createElement('i'); pips.appendChild(p); pipEls.push(p); }
const effect = doc.createElement('div'); effect.className = 'card-effect';
const estimate = doc.createElement('div'); estimate.className = 'card-estimate';
body.appendChild(name); body.appendChild(what); body.appendChild(pips); body.appendChild(effect);



const act = doc.createElement('div'); act.className = 'card-act';
const buy = doc.createElement('button'); buy.className = 'btn primary buy'; buy.dataset.id = id; buy.type = 'button';
const bIcon = doc.createElement('span'); bIcon.className = 'coin-icon'; bIcon.setAttribute('aria-hidden', 'true');
const price = doc.createElement('span'); price.className = 'price';
buy.appendChild(bIcon); buy.appendChild(price);
const then = doc.createElement('div'); then.className = 'card-then';
act.appendChild(buy); act.appendChild(then); act.appendChild(estimate);
card.appendChild(icon); card.appendChild(body); card.appendChild(act);
if (host) host.appendChild(card);
cards[id] = { card, icon, name, what, pips: pipEls, pipsHost: pips, effect, estimate, buy, bIcon, price, then, iconDone: false, tip: '' };
}
this._cards = cards;
}


_buildSegments(doc) {
const segs = [[this._el.setQuality, STRINGS.settings.qualityOptions], [this._el.setSens, STRINGS.settings.sensitivityOptions],
[this._el.setNight, STRINGS.types.nightBright]];
for (let s = 0; s < segs.length; s++) {
const seg = segs[s][0], labels = segs[s][1];
if (!seg) continue;
const opts = String(seg.getAttribute('data-options') || '').split(',');
seg.textContent = '';
seg.setAttribute('role', 'group');
for (let i = 0; i < opts.length; i++) {
const v = opts[i].trim();
if (!v) continue;
const b = doc.createElement('button');
b.type = 'button';
b.dataset.value = v;
b.textContent = labels && labels[v] !== undefined ? labels[v] : v;
b.setAttribute('aria-pressed', 'false');
seg.appendChild(b);
}
}
}


_applyStaticText(doc) {
const el = this._el;
const set = (node, text) => { if (node && typeof text === 'string') node.textContent = text; };
set(el.btnPlay, STRINGS.title.play); set(el.btnShop, STRINGS.title.shop); set(el.btnLevels, STRINGS.title.levels); set(el.btnEndless, STRINGS.title.endless);
set(el.btnResume, STRINGS.pause.resume); set(el.btnRestart, STRINGS.pause.restart); set(el.btnPauseSettings, STRINGS.pause.settings); set(el.btnQuit, STRINGS.pause.quit);
set(el.btnNext, STRINGS.complete.next); set(el.btnReplay, STRINGS.complete.replay); set(el.btnCompleteShop, STRINGS.complete.shop);
set(el.btnRetry, STRINGS.gameover.retry); set(el.btnGameoverShop, STRINGS.gameover.shop);
set(el.btnEndlessRetry, STRINGS.endless.retry);
set(el.btnResetSave, STRINGS.settings.resetSave); set(el.btnReload, STRINGS.errors.reload);
set(el.bootText, STRINGS.boot.text);


set(el.qualityNote, STRINGS.settings.qualityNote); set(el.retryNote, STRINGS.gameover.retryNote);
const aria = (node, label) => { if (node && typeof label === 'string') node.setAttribute('aria-label', label); };
aria(el.btnPause, STRINGS.aria.pause); aria(el.btnSettings, STRINGS.aria.settings); aria(el.btnFullscreen, STRINGS.aria.fullscreen);


const homeLabel = STRINGS.aria.home || STRINGS.gameover.home;
aria(el.btnCompleteHome, homeLabel); aria(el.btnHome, homeLabel); aria(el.btnEndlessHome, homeLabel);
aria(el.coins, STRINGS.aria.coins);

const upd = STRINGS.update || null;
set(el.updText, upd && typeof upd.ready === 'string' ? upd.ready : 'Update — tap to reload');
aria(el.btnUpdate, upd && typeof upd.aria === 'string' ? upd.aria : 'Update ready. Reload to update the game');

aria(el.btnGuide, STRINGS.aria.guide); aria(el.btnPauseGuide, STRINGS.aria.guide);
if (el.levelsLegend) {
try { const t = el.levelsLegend.querySelector('.legend-text'); if (t) t.textContent = STRINGS.levels.legend; } catch (_) { }
}
const titles = { levels: STRINGS.levels.title, shop: STRINGS.shop.title, settings: STRINGS.settings.title, pause: STRINGS.pause.title, gameover: STRINGS.gameover.title, endless: STRINGS.endless.title,
guide: STRINGS.codex.title };
const keys = Object.keys(titles);
for (let i = 0; i < keys.length; i++) {
const scr = this._screens ? this._screens[keys[i]] : null;
if (!scr) continue;
try { const h = scr.querySelector('h1'); if (h) h.textContent = titles[keys[i]]; } catch (_) { }
}
try {
const logos = doc.querySelectorAll('#ui .logo');
for (let i = 0; i < logos.length; i++) logos[i].textContent = STRINGS.boot.logo;
const backs = doc.querySelectorAll('#ui [data-back]:not([data-keep])');
for (let i = 0; i < backs.length; i++) { backs[i].textContent = STRINGS.common.back; backs[i].setAttribute('aria-label', STRINGS.aria.back); }
} catch (_) { }



const rows = [[el.setSound, STRINGS.settings.sound], [el.setMusic, STRINGS.settings.music], [el.setHaptics, STRINGS.settings.haptics],
[el.setQuality, STRINGS.settings.quality], [el.setReduced, STRINGS.settings.reducedMotion], [el.setHc, STRINGS.settings.hcGates],
[el.setLarge, STRINGS.settings.largeText], [el.setSens, STRINGS.settings.sensitivity], [el.setFullscreen, STRINGS.settings.fullscreen]];
for (let i = 0; i < rows.length; i++) {
const ctl = rows[i][0];
if (!ctl || !ctl.parentNode) continue;
const first = ctl.parentNode.firstChild;
if (first && first.nodeType === 1 && first.classList && first.classList.contains('row-label')) first.textContent = rows[i][1];
else if (first && first.nodeType === 3) first.nodeValue = rows[i][1];
ctl.setAttribute('aria-label', rows[i][1]);
}
}





_buildTypeUi(doc) {
const el = this._el;
const badge = (btn) => {
if (!btn) return null;
const b = doc.createElement('span'); b.dataset.keep = 'btn-tt'; b.className = 'btn-tt'; b.hidden = true; b.setAttribute('aria-hidden', 'true');
btn.appendChild(b);
return b;
};
el.playType = badge(el.btnPlay);
el.nextType = badge(el.btnNext);
const q = (n, s) => (n ? n.querySelector(s) : null);
el.actIcon = q(el.btnAction, '.act-icon'); el.actLabel = q(el.btnAction, '.act-label'); el.actBadge = q(el.btnAction, '.act-badge');
el.hbKicker = q(el.hudBanner, '.hb-kicker'); el.hbText = q(el.hudBanner, '.hb-text');
if (el.hudAnchors) {
this._anEls = [];
for (const root of el.hudAnchors.children) this._anEls.push({ root, label: root.lastChild, x: -1, y: -1, cls: '', text: null });
}
for (const node of doc.querySelectorAll('.hud-label')) this._hlb.push({ node, id: '', text: '', x: 0, y: 0, seconds: 0, until: 0, req: false });

for (const key of LEGEND2_KEYS) {
const chip = q(el.levelsLegend2, '.lg-' + key + ' .tt');
if (chip) chip.style.setProperty('--tt-color', hexCss(LEVEL_TYPES[key].color));
}
}


_hideUnsupported() {
const hap = this._el.setHaptics;
if (hap && !hasHaptics) {
try { const row = hap.closest('.row'); if (row) row.hidden = true; } catch (_) { }
}
}



_observe() {
if (typeof ResizeObserver !== 'function') return;
const el = this._el;
try {
const ro = new ResizeObserver(this._onResize);
if (el.hint) ro.observe(el.hint);
if (el.shield) ro.observe(el.shield);
if (el.app) ro.observe(el.app);

if (el.coins) ro.observe(el.coins);
if (el.bossTrack) ro.observe(el.bossTrack);
this._ro = ro;
} catch (_) { this._ro = null; }
for (let i = 0; i < this._fadeLists.length; i++) this._observeList(this._fadeLists[i]);
}



_observeList(list) {
const ro = this._ro;
if (!ro || !list) return;
try {
ro.observe(list);
for (let c = list.firstElementChild; c; c = c.nextElementSibling) ro.observe(c);
} catch (_) { }
}







_listFade(list) {
const max = list.scrollHeight - list.clientHeight;
const top = list.scrollTop;
let t = false, b = false;
if (max > 1) {
const cs = this._fadeStyle(list);
const padT = cs ? parseFloat(cs.paddingTop) || 0 : 0;
const padB = cs ? parseFloat(cs.paddingBottom) || 0 : 0;
t = top > padT + 1;
b = top < max - padB - 1;
}
try {
const cl = list.classList;
if (cl.contains('fade-t') !== t) cl.toggle('fade-t', t);
if (cl.contains('fade-b') !== b) cl.toggle('fade-b', b);
} catch (_) { }
}



_fadeStyle(list) {
const fl = this._fadeLists;
for (let i = 0; i < fl.length; i++) {
if (fl[i] !== list) continue;
let cs = this._fadeCss[i];
if (cs === undefined) {
const view = this._doc ? this._doc.defaultView : null;
try { cs = view && typeof view.getComputedStyle === 'function' ? view.getComputedStyle(list) : null; } catch (_) { cs = null; }
this._fadeCss[i] = cs;
}
return cs;
}
return null;
}

_observed(entries) {
const el = this._el;
if (!el) return;
let hint = false;
let bossName = false;
let fade = 0;
const fl = this._fadeLists;
for (let i = 0; i < entries.length; i++) {
const t = entries[i].target;
let k = -1;
for (let j = 0; j < fl.length; j++) if (t === fl[j] || t.parentElement === fl[j]) { k = j; break; }
if (k >= 0) {
fade |= 1 << k;
} else if (t === el.coins || t === el.bossTrack) {
bossName = true;
} else if (t === el.shield) {
const w = el.shield.offsetWidth, h = el.shield.offsetHeight;
if (w > 0 && h > 0) { this._shieldW = w; this._shieldH = h; }
} else {
hint = true;
}
}
if (hint && el.hint) {
const h = el.hint;
const w = h.offsetWidth, hh = h.offsetHeight;
if (this._hintShown && w > 0 && hh > 0) {
this._hintBL = h.offsetLeft; this._hintBT = h.offsetTop; this._hintBW = w; this._hintBH = hh;
this._hintBoxOk = true;

const cs = el.hud && el.hud.classList.contains('action-on') ? getComputedStyle(h) : null;
this._hintEdgeL = cs ? Math.max(EDGE_PX[3], parseFloat(cs.left) || 0) : EDGE_PX[3];
this._hintEdgeR = cs ? Math.max(EDGE_PX[1], parseFloat(cs.right) || 0) : EDGE_PX[1];
} else {
this._hintBoxOk = false;
}
}
for (let j = 0; j < fl.length; j++) if (fade & (1 << j)) this._listFade(fl[j]);
if (bossName) this._bossNameRoom();
}






_bossNameRoom() {
const el = this._el;
const bb = el.bossbar, tr = el.bossTrack, co = el.coins;
if (!bb || !tr || !co) return;
const tw = tr.offsetWidth, cw = co.offsetWidth;
if (!(tw > 0) || !(cw > 0) || tr.offsetParent !== bb || co.offsetParent !== bb.offsetParent) return;
let room = Math.floor(co.offsetLeft - (bb.offsetLeft + tr.offsetLeft + tw) + BOSS_NAME_PAD_R - 1);
if (room < 0) room = 0;
if (room === this._bnRoom) return;
this._bnRoom = room;
try { bb.style.setProperty('--bn-room', room + 'px'); } catch (_) { }
}

_listen(target, type, fn, options) {
if (!target || typeof target.addEventListener !== 'function') return;
try {
target.addEventListener(type, fn, options);
this._domOff.push([target, type, fn, options]);
} catch (_) { }
}

_wireDom(doc) {
const el = this._el;
this._listen(el.ui, 'click', this._onClickDom, false);
const settings = this._screens.settings;
this._listen(settings, 'input', this._onInputDom, false);
this._listen(settings, 'change', this._onChangeDom, false);
if (typeof window !== 'undefined') {
this._listen(window, 'keydown', this._onKeyDom, true);
this._listen(window, 'pointerdown', this._onPointerDom, true);
this._listen(window, 'gamepadconnected', this._onGamepad, false);
}


this._setPointerMode(true);


this._listen(el.btnFire, 'pointerdown', this._onFirePointer, false);
this._listen(el.btnAction, 'pointerdown', this._onActionPointer, false);

this._listen(el.app, 'wheel', this._onWheelDom, { passive: true });

for (let i = 0; i < this._fadeLists.length; i++) this._listen(this._fadeLists[i], 'scroll', this._onListScroll, { passive: true });
this._listen(doc, 'fullscreenchange', this._onFsChange, false);
this._listen(doc, 'webkitfullscreenchange', this._onFsChange, false);
this._listen(doc, 'fullscreenerror', this._onFsRefused, false);
this._listen(doc, 'webkitfullscreenerror', this._onFsRefused, false);


if (el.btnReload && el.btnReload.dataset) el.btnReload.dataset.wired = '1';
}

_subscribe() {
const events = this.ctx.events;
if (!events) return;
const on = (name, fn) => { this._unsubs.push(events.on(name, fn)); };
on('state:change', (p) => this._onState(p));

on('coins:change', (p) => { if (p && Number.isFinite(p.total)) { this._coinTotal = p.total; this._coinHold = true; } });
on('save:change', () => { this._saveDirty = true; });
on('level:start', (p) => this._onLevelStart(p));
on('district:change', (p) => this._onDistrictChange(p));
on('level:progress', (p) => { if (p) { this._progFrac = p.fraction; this._progDist = p.distance; this._progLen = p.length; this._progDirty = true; } });
on('level:runup', () => { this._skullPulse = true; this._skullDirty = true; });

on('weapon:start', (p) => { if (p) { this._pillAdd(p.id, p.duration); this._hintActed('fire'); } });
on('weapon:end', (p) => { if (p) this._pillRemove(p.id); });
on('gear:start', (p) => { if (p && Number.isFinite(p.duration)) this._pillAdd(p.id, p.duration); });
on('gear:end', (p) => { if (p) this._pillRemove(p.id); });
on('armor:change', (p) => { if (p) this._plates = p.plates | 0; });
on('boss:spawn', (p) => this._onBossSpawn(p));
on('boss:intro', (p) => this._onBossIntro(p));
on('boss:hp', (p) => { if (p) { this._bossFrac = p.fraction; this._bossDirty = true; } });
on('boss:phase', (p) => this._onBossPhase(p));
on('boss:shield', (p) => { if (p) { this._bossShieldUp = !!p.up; this._bossDirty = true; } });
on('boss:dead', () => this._onBossDead());
on('hint:show', (p) => { if (p) this.showHint(p.id, p.text, p); });
on('hint:release', (p) => { if (p) this._releaseHint(p.key); });
on('codex:new', (p) => this._onCodexNew(p));
on('boss:fight', (p) => this._onBossFight(p));
on('boss:enrage', () => this._onBossEnrage());

on('hud:progress', (p) => this._onHudProgress(p));
on('hud:counter', (p) => { this._hcText = p.on ? p.text : ''; this._hcRed = !!p.red; this._hcDirty = true; });
on('hud:anchors', (p) => this._onHudAnchors(p));
on('hud:action', (p) => { Object.assign(this._ac, p); this._acDirty = true; });
on('hud:banner', (p) => { this._hb.kicker = ''; this._hb.color = -1; this._hb.top = false; Object.assign(this._hb, p); this._hbReq = true; });
on('hud:pill', (p) => this._onHudPill(p));
on('level:complete', (p) => this._copyComplete(p));
on('level:failed', (p) => this._copyFailed(p));
on('endless:end', (p) => this._copyEndless(p));
on('quality:change', (p) => {
const b = !!(p && p.params && p.params.blur);
if (b !== this._blur) { this._blur = b; this._htmlDirty = true; }
});
on('settings:change', (p) => {
if (p && (p.key === 'largeText' || p.key === 'reducedMotion' || p.key === 'hcGates' || p.key === 'leftHanded')) this._htmlDirty = true;
});
on('error', (p) => {
if (!p) return;
if (p.fatal) this.showError(p.message, true);
else this._pendingErr = typeof p.message === 'string' && p.message ? p.message : STRINGS.errors.generic;
});
}

_probeMedia() {
try {
if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
if (mq) {
this._mq = mq;
this._mqReduced = !!mq.matches;
if (typeof mq.addEventListener === 'function') mq.addEventListener('change', this._onMqChange);
else if (typeof mq.addListener === 'function') mq.addListener(this._onMqChange);
}
}
} catch (_) { this._mq = null; this._mqReduced = false; }
}

_mediaChanged() {
this._mqReduced = this._mq ? !!this._mq.matches : prefersReducedMotion();
this._htmlDirty = true;
}

_settings() {
const save = this.ctx.save;
let s = null;
try { s = save ? save.settings : null; } catch (_) { s = null; }
return s || DEFAULT_SETTINGS;
}


_applyHtmlClasses() {
this._htmlDirty = false;
const doc = this._doc;
if (!doc || !doc.documentElement) return;
const s = this._settings();
const reduced = s.reducedMotion === null || s.reducedMotion === undefined ? this._mqReduced : !!s.reducedMotion;
this._reduced = reduced;
const cl = doc.documentElement.classList;
try {
cl.toggle('reduced-motion', reduced);
cl.toggle('large-text', !!s.largeText);
cl.toggle('hc-gates', !!s.hcGates);
cl.toggle('left-handed', !!s.leftHanded);
cl.toggle('blur', this._blur);
} catch (_) { }
this._coinPosDirty = true;
this._puPosDirty = true;
}

_probeFullscreen() {
if (this.ctx.config && this.ctx.config.isArtifact) return false;
try {
const d = this._doc;
const root = d.documentElement;
const enabled = !!(d.fullscreenEnabled || d.webkitFullscreenEnabled);
const req = root.requestFullscreen || root.webkitRequestFullscreen;
if (!enabled || typeof req !== 'function') return false;
if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
const mq = window.matchMedia('(display-mode: fullscreen)');
if (mq && mq.matches) return false;
}
return true;
} catch (_) {
return false;
}
}











setBootProgress(t01) {
if (!this._el || !this._txFill) return;
const f = Number.isFinite(t01) ? clamp(t01, 0, 1) : 0;
if (f < this._bootProgress) return;
this._bootProgress = f;
const fill = this._el.bootFill;
if (fill) {

try { if (fill.classList.contains('creep')) fill.classList.remove('creep'); } catch (_) { }
fill.style.transform = this._txFill[Math.round(f * PCT_STEPS)];
}
const bar = this._el.bootBar;
const pct = Math.round(f * 100);
if (bar && pct !== this._bootPct) {
this._bootPct = pct;
try { bar.setAttribute('aria-valuenow', String(pct)); } catch (_) { }
}
if (!this._bootCaptionSet) {
let k = 0;
while (k < BOOT_STEP_AT.length && f >= BOOT_STEP_AT[k]) k++;
this._writeBootCaption(k);
}
}



setBootCaption(index) {
this._bootCaptionSet = true;
this._writeBootCaption(Number.isFinite(index) ? index | 0 : 0);
}

_writeBootCaption(k) {
const steps = STRINGS.boot.steps;
const node = this._el ? this._el.bootText : null;
if (!steps || steps.length === 0 || !node) return;
const i = clamp(k, 0, steps.length - 1);
if (i === this._bootStep) return;
this._bootStep = i;
node.textContent = steps[i];
}



hideBoot() {
this.setBootProgress(1);
this._setupIcons();
if (this._pq) this._pq.last = this._pq.frame + PREWARM_LEAD_FRAMES - PREWARM_GAP_FRAMES;
if (this._bootHold) this._bootHideReq = true; else this._bootHiding = true;
}











prewarm(all, onProgress) {
const q = this._pq;
if (!q) return Promise.resolve();
if (all) q.all = true;
if (onProgress) q.onProgress = onProgress;
if (q.boot) return q.boot;
this._bootHold = true;
q.boot = new Promise((resolve) => {
let seq = 0;

const next = () => {
const my = ++seq, run = () => { if (my === seq) { seq++; tick(); } };
if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
setTimeout(run, PREWARM_FALLBACK_MS);
};
const tick = () => {
if (this._pq === q) this._prewarmFrame(q, PREWARM_BUDGET_MS, 1);
if (q.onProgress) q.onProgress(q.next / (q.all ? q.steps.length : q.runEnd));
if (this._pq === q && (q.all || !this.runReady)) { next(); return; }
this._bootHold = false;
if (this._bootHideReq) { this._bootHideReq = false; this._bootHiding = true; }
resolve();
};
next();
});
return q.boot;
}




_prewarmFrame(q, ms, gap) {
const shown = q.shown;
q.frame++;
while (shown.length > 0 && q.frame - shown[1] >= PREWARM_SHOW_FRAMES) {
const n = shown.splice(0, 2)[0];
if (shown.indexOf(n) < 0) this._prePaint(n, false);
}
if (q.frame === q.last) this._prewarmStill();
const end = this.runReady ? q.steps.length : q.runEnd;
if (q.next === end) {
if (shown.length > 0) return;
if (this.runReady) this._pq = null; else this._prewarmRestore();
return;
}
if (gap > 0 && q.frame < q.last + gap) return;
const t0 = this._realNow();
do {
let nodes = null;
this._prewarmStill();
try { nodes = q.steps[q.next](); } catch (_) { nodes = null; }
q.next++;
if (!nodes) continue;
q.last = q.frame + (this._prewarmAnims.length > 0 ? PREWARM_HOLD_FRAMES : 0);
for (const n of nodes) if (n) { this._prePaint(n, true); shown.push(n, q.last); }
return;
} while (q.next < end && (this._realNow() - t0) * 1000 < ms);
}

_prePaint(node, on) { node.classList.toggle('prewarm', on); node.inert = on; }

_prewarmStill() {
for (const a of this._prewarmAnims) this._cancelAnim(a);
this._prewarmAnims.length = 0;
}




_prewarmIdle() {
const q = this._pq, st = this.ctx.state.current;
if ((st !== 'title' && st !== 'levels' && st !== 'shop') || (this.runReady && this.ctx.level.starting)) this._prewarmHide(q);
else if (this.runReady || !this._runWait) this._prewarmFrame(q, PREWARM_IDLE_MS, PREWARM_GAP_FRAMES);
else if (q.spin) q.spin = false;
else this._prewarmFrame(q, PREWARM_BUDGET_MS, 0);
}

_prewarmHide(q) {
for (let i = 0; i < q.shown.length; i += 2) this._prePaint(q.shown[i], false);
q.shown.length = 0;
}


prepareRun() {
if (this.runReady) return Promise.resolve();
if (!this._runWait) {
const w = this._runWait = { promise: null, done: null };
w.promise = new Promise((resolve) => { w.done = resolve; });
this._pq.spin = true;
}
return this._runWait.promise;
}


dropPrewarm() {
const q = this._pq;
if (!q) return;
this._prewarmHide(q);
this._pq = null;
if (!this.runReady) this._prewarmRestore();
}







_prewarmSteps() {
const el = this._el, S = this._screens, steps = [];
const js = (fn) => { steps.push(() => { fn(); return null; }); };

const anim = (node, kf, t) => { const a = this._animate(node, kf, t); if (a) { a.currentTime = t.duration / 2; a.playbackRate = 1e-3; } this._prewarmAnims.push(a); };
const bar = el.bossbar, C = this._bossColors;

for (let k = 0; k < 3; k++) js(() => this._buildResultBitmap(k));
js(() => { if (this._htmlDirty) this._applyHtmlClasses(); this._setupIcons(); });
steps.push(() => (S.title.hidden ? [S.title] : null));

for (const id of Object.keys(RENDER.icons.ofItem).concat(RENDER.icons.row2)) js(() => this._iconUrl(id));
for (const id of FIRE_WEAPON_IDS) js(() => this._fireIconUrl(id));
for (const id of PICKUPS.items) js(() => this.ctx.fx.flightIcon(id));
for (let k = 0; k < 4; k++) js(() => this.ctx.fx.prime());

steps.push(() => {
if (el.bnName) el.bnName.textContent = STRINGS.boss.label;
if (el.ncName) el.ncName.textContent = STRINGS.boss.label;



anim(bar, KF_SLIDE_DOWN, T_BOSS_IN); anim(el.letterbox, KF_LB_TOP, T_LETTERBOX);
anim(el.letterboxBottom, KF_LB_BOTTOM, T_LETTERBOX); anim(el.namecard, KF_POP_IN, T_NAMECARD);
this._setClock(1);
if (el.bossClock) { el.bossClock.textContent = this._secs[4]; el.bossClock.classList.add('warn'); }
return [el.hud, bar, el.namecard, el.letterbox, el.letterboxBottom];
});

for (const n of [2, 3]) steps.push(() => {
el.bnPhase.textContent = STRINGS.boss.phase(n); el.bnPhase.hidden = false;
bar.classList.remove('phase2'); bar.classList.add('phase' + n, 'phase-flash');
el.bossFill.style.background = n === 2 ? C.p2 : C.p3;
el.bossFill.style.transform = this._txFill[Math.round((n === 2 ? BOSS_P2 : BOSS_P3) * PCT_STEPS) - 1];
if (n === 3) anim(el.bossFill, KF_BOSS_RAGE, T_RAGE);
el.flash.style.opacity = this._opa[OPA_STEPS >> 1];
return [el.hud, bar];
});
steps.push(() => this._prewarmHudKit());
steps.push(() => {
if (el.hintText) el.hintText.textContent = HINTS.shoot || '';
if (el.hintHand) el.hintHand.hidden = false;
if (el.shieldValue) el.shieldValue.textContent = STRINGS.hud.shield(3);
const pu = this._puEls ? this._puEls[0] : null;
if (pu) {
const id = 'weapon.minigun';
this._applyIcon(pu.icon, this._iconUrl(id));
const rings = this._ringStrings(id);
pu.ring.style.background = rings[RING_STEPS >> 1];
pu.time.textContent = this._secs[9];




anim(pu.root, KF_POP_IN, T_NAMECARD);
}



const db = el.districtBanner;
if (db) {
let longest = DISTRICTS[0];
for (let i = 1; i < DISTRICTS.length; i++) if (DISTRICTS[i].name.length > longest.name.length) longest = DISTRICTS[i];
if (el.dbText) el.dbText.textContent = longest.name;
if (el.dbKicker && STRINGS.district) { el.dbKicker.textContent = STRINGS.district.kicker(longest.index); el.dbKicker.hidden = false; }
db.classList.add('db-new');
db.style.setProperty('--db-accent', hexCss(DISTRICTS[0].accent)); db.style.setProperty('--db-glow', rgbaCss(DISTRICTS[0].accent, DB_GLOW_ALPHA));
anim(db, KF_DB_NEW, T_DB_NEW);
}

if (el.newcard) this._prewarmNewCard();
if (el.hint) el.hint.setAttribute('data-tone', 'warn');

if (el.btnFire) {
this._applyIcon(el.fireIcon, this._fireIconUrl(WEAPONS.rocket.id));
if (el.fireRing) el.fireRing.style.background = this._ringStrings(WEAPONS.rocket.id)[RING_STEPS];
if (el.fireBadge) { el.fireBadge.textContent = STRINGS.fire.badge(2); el.fireBadge.hidden = false; }
el.btnFire.classList.add('ready');
anim(el.btnFire, KF_POP_IN, T_NAMECARD);
}
this.ctx.fx.sampleFlights(0);
return [el.hud, el.hint, el.shield, pu ? pu.root : null, db, el.btnFire, el.newcard];
});


steps.push(() => {
el.vignette.style.opacity = this._opa[OPA_STEPS >> 1];
el.btnFire.classList.replace('ready', 'busy');
this.ctx.fx.sampleFlights(1);
return [el.hud, el.btnFire];
});
for (const k of [2, 3]) steps.push(() => {
anim(el.fireIcon, KF_BOSS_RAGE, T_RAGE);
if (k === 3) anim(el.btnFire, KF_PUNCH, T_PUNCH);
this.ctx.fx.sampleFlights(k);
return [el.hud, el.btnFire];
});
steps.push(() => { this._briefKey = 'horde'; this._fillBrief(); return [S.brief]; });
steps.push(() => {
const c = this._cmp;


c.level = 1; c.stars = 1; c.coins = 1340; c.survivors = 20; c.eBoss = 140; c.kills = 120; c.gates = 60; c.piles = 30; c.boss = 40; c.bonus = 20;
c.bonusStars = 15; c.bonusSurv = 5; c.split = true;
c.typeKey = 'horde'; c.eTarget = 140; c.metric = 20; c.modeKills = 11642; c.bonusMode = 10; c.score = 48210;
this._cmpFresh = false;
this._enterComplete();
this._cmpAnimating = false;


anim(el.stars[0], KF_STAR, T_STAR);
return [S.complete];
});


steps.push(() => { this._fail.level = 2; this._fail.coinsKept = 1234; this._fail.counted = false; this._fillGameover(); return [S.gameover]; });
steps.push(() => { this._fillEndless(); return [S.endless]; });
const runEnd = steps.length;



const fill = (id, fn) => js(() => { if (S[id].hidden) fn(); });
const menu = (id, fn) => { fill(id, fn); steps.push(() => (S[id].hidden ? [S[id]] : null)); };
for (const id of UPGRADE_IDS) js(() => this._drawCardIcon(id));
menu('shop', () => this._fillShop());
fill('levels', () => this._fillLevels(false));
menu('settings', () => this._syncSettings());
menu('pause', () => this._fillPauseControls());
fill('guide', () => this._fillGuide(false));
if (this._hardUnlocked()) menu('hard', () => { this._hardL = this._highestUnlocked(); this._hardMods = this.ctx.save.settings.hardMods; this._fillHard(); });
return { steps, runEnd, next: 0, frame: 0, last: 0, spin: false, shown: [], all: false, boot: null, onProgress: null };
}


_prewarmHudKit() {
const w = this._appW, y = this._appH * 0.7, T = 'NO KITS';
this._onHudProgress({ variant: 'segments', segments: 3, filled: 1, endIcon: 'barricade', label: '' });
this._hcText = '1,240';
this._onHudAnchors({ n: 3, list: [{ id: 0, x: w * 0.25, y, state: 'repair', label: T }, { id: 1, x: w * 0.5, y, state: 'gap', label: T }, { id: 2, x: w * 0.75, y, state: 'nokits', label: T }] });
Object.assign(this._ac, { on: true, icon: 'kit', label: T, badge: 3 });
Object.assign(this._hb, { text: T, kicker: T, seconds: 9 });
this._hbReq = true;
this._onHudPill({ id: 'l', text: T, x: w / 2, y, seconds: 9 });
this._syncHudProgress(); this._syncCounter(); this._syncAnchors(); this._syncAction(); this._updateHudBanner(this._tclock); this._updateHudLabels(this._tclock);
return [this._el.hud];
}


_prewarmNewCard() {
const el = this._el;
const E = STRINGS.codex.entries;
let id = 'troop.medic', len = 0;
for (const k of CODEX.cards) { const c = E[k] ? (E[k].card || '') : ''; if (c.length > len) { len = c.length; id = k; } }
if (el.ncdName) el.ncdName.textContent = E[id].name;
if (el.ncdLine) el.ncdLine.textContent = E[id].card || E[id].line;
this._fillCodexIcon(el.ncdIcon, id);
try { el.newcard.style.setProperty('--ncd-accent', this._codexAccent(id)); } catch (_) { }
}



_prewarmRestore() {
const el = this._el;
this._cmp.stars = 0; this._cmp.coins = 0;

this._cmp.eBoss = 0; this._cmp.bonusStars = 0; this._cmp.bonusSurv = 0; this._cmp.split = false;
Object.assign(this._cmp, { typeKey: 'standard', eTarget: 0, metric: 0, modeKills: 0, bonusMode: 0, score: 0 });
this._fail.level = 1; this._fail.coinsKept = 0; this._fail.counted = true;
if (el.bnName) el.bnName.textContent = this._bossName;

el.bnPhase.hidden = true;
el.bossbar.classList.remove('phase2', 'phase3', 'phase-flash');
el.bossFill.style.background = el.bossFill.style.transform = '';
this._bossColor = '';
el.flash.style.opacity = el.vignette.style.opacity = this._opa[0];
this.ctx.fx.sampleFlights(-1);
if (el.hintText) el.hintText.textContent = '';
if (el.shieldValue) el.shieldValue.textContent = '';
this._platesShown = -1;
this._puShownId[0] = '';
this._puRing[0] = -1;
this._puSec[0] = -1;

this._fireId = ''; this._fireRingId = ''; this._fireRing = -1; this._fireCount = -1; this._fireBusy = -1;
if (el.btnFire) el.btnFire.classList.remove('ready', 'busy');
this._prewarmStill();
this._dbShownLabel = '';
this._dbShownAccent = -1;

this._dbShownKicker = null;
this._dbShownNew = true;
if (el.hint) el.hint.removeAttribute('data-tone');
this._hintTone = '';
if (el.ncdIcon) el.ncdIcon.dataset.id = '';

this._setClock(0);
this._hkSegs = 0; this._hkEnd = 'skull'; this._hcText = ''; this._anN = 0; this._ac.on = false;
this._syncHudProgress(); this._syncCounter(); this._syncAnchors(); this._syncAction(); this._hideHudBanner(); this._updateHudLabels(1e9);
this.runReady = true;
if (this._runWait) this._runWait.done();
}










_buildResultBitmap(k) {
const bit = 1 << k;
if ((this._bitmapsReq & bit) !== 0 || !this._doc) return;
const scr = this._screens ? this._screens.complete : null;
if (!scr) return;
this._bitmapsReq |= bit;
if (k === 0) this._bitmapVar(scr, '--rays', 512, (g, px) => {
const r = px / 2, rays = 20;
g.fillStyle = rgbaCss(PALETTE.ui.coin, 0.13);
for (let i = 0; i < rays; i++) {
const a0 = (i / rays) * Math.PI * 2, a1 = a0 + Math.PI / rays;
g.beginPath(); g.moveTo(r, r); g.arc(r, r, r, a0, a1); g.closePath(); g.fill();
}
g.globalCompositeOperation = 'destination-in';
const grad = g.createRadialGradient(r, r, 0, r, r, r);
grad.addColorStop(0, 'rgba(0,0,0,1)'); grad.addColorStop(0.15, 'rgba(0,0,0,1)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
g.fillStyle = grad;
g.fillRect(0, 0, px, px);
});
const star = (on) => (g, px) => {
const P = STAR_POINTS;
const path = (inset) => {
const k = (1 - 2 * inset) * px / 100, o = inset * px;
g.beginPath();
for (let i = 0; i < P.length; i += 2) { const x = o + P[i] * k, y = o + P[i + 1] * k; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
g.closePath();
};
g.lineJoin = 'round';
path(0); g.fillStyle = OUTLINE; g.fill();
const lin = g.createLinearGradient(0, 0.11 * px, 0, 0.89 * px);
if (on) { lin.addColorStop(0, hexCss(PALETTE.ui.coinHi !== undefined ? PALETTE.ui.coinHi : 0xFFF3B0)); lin.addColorStop(0.45, hexCss(PALETTE.ui.coin)); lin.addColorStop(1, '#FF9A1F'); }
else { lin.addColorStop(0, '#3B4560'); lin.addColorStop(1, '#232A3C'); }
path(0.11); g.fillStyle = lin; g.fill();
if (on) {
const gl = g.createLinearGradient(0.2 * px, 0.1 * px, 0.5 * px, 0.6 * px);
gl.addColorStop(0, 'rgba(255,255,255,0.75)'); gl.addColorStop(0.55, 'rgba(255,255,255,0)');
g.fillStyle = gl; g.fill();
}
};
if (k === 1) this._bitmapVar(scr, '--star-empty', 256, star(false));
else if (k === 2) this._bitmapVar(scr, '--star-on', 256, star(true));
}



_bitmapVar(host, name, px, draw) {
let c = null;
try {
c = this._doc.createElement('canvas');
c.width = px; c.height = px;


const g = c.getContext('2d', CANVAS_CPU);
if (!g) return;
draw(g, px);
} catch (_) { return; }
const apply = (url) => {
if (!url || !this._screens) return;
if (url.indexOf('blob:') === 0) this._blobUrls.push(url);
try { host.style.setProperty(name, 'url("' + url + '")'); } catch (_) { }
};
try {
if (typeof c.toBlob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
c.toBlob((b) => { if (b) { try { apply(URL.createObjectURL(b)); } catch (_) { } } }, 'image/png');
} else {
apply(c.toDataURL('image/png'));
}
} catch (_) { }
}







showScreen(id, data) {
if (!this._el) return;
const target = id === undefined || id === null ? null : id;
if (target !== null && SCREEN_EL_ID[target] === undefined) return;
const prev = this._current;
if (data) {
if (target === 'complete') { this._copyComplete(data); this._cmpFresh = true; }
else if (target === 'gameover') this._copyFailed(data);
else if (target === 'endless') this._copyEndless(data);
}


const overlay = target !== null && OVERLAY_IDS[target] === true;
if (overlay && OVERLAY_IDS[prev] !== true) this._beforeSettings = prev;
if (prev === 'guide' && target !== 'guide') this._closeGuide();


if (prev === 'complete' && target !== 'complete' && !overlay && this._cmpAnimating) this._finishCompleteAnim(false);
const base = overlay ? this._beforeSettings : target;
const screens = this._screens;
for (let i = 0; i < SCREEN_IDS.length; i++) {
const sid = SCREEN_IDS[i];
const node = screens[sid];
if (!node) continue;
let vis = sid === target;
let under = false;
if (!vis && overlay && sid === base && sid !== 'pause' && sid !== 'boot') { vis = true; under = true; }
if (!vis && sid === 'boot' && this._bootHold) vis = true;
if (vis && node.inert) this._prePaint(node, false);
if (node.hidden === vis) node.hidden = !vis;

try { if (node.classList.contains('under') !== under) node.classList.toggle('under', under); } catch (_) { }
}
this._bootHiding = false;
const hudVis = base === null || HUD_UNDER[base] === true;
const hud = this._el.hud;
if (hud && hud.hidden === hudVis) hud.hidden = !hudVis;
this._hudVisible = hudVis;

const results = base === 'complete' || base === 'gameover' || base === 'endless';
if (hud) { try { if (hud.classList.contains('results') !== results) hud.classList.toggle('results', results); } catch (_) { } }
if (this._el.btnPause) this._el.btnPause.hidden = target !== null;


if (this.debugPanel) { try { this.debugPanel.classList.toggle('menu', target !== null); } catch (_) { } }
if (target === null && this._el.overlayMsg) this._el.overlayMsg.hidden = true;
if (target !== 'settings' && this._confirmArmed) this._disarmReset();
this._current = target;



if (target !== prev) {
this._shownStamp = Infinity;
this._shownAt = this._perfMs();
this._paintArmed = false;
this._shownWait = 1;
if (this._inUpdate) { this._shownWait = 0; this._armPaintMark(); }
else if (!this._paintRaf && typeof requestAnimationFrame === 'function') {
try { this._paintRaf = requestAnimationFrame(this._onPaintFrame); } catch (_) { this._paintRaf = 0; }
}

if (target === null) this._hudArm = prev !== 'pause';
}

switch (target) {
case 'title': this._fillTitle(); break;
case 'levels': this._fillLevels(true); break;
case 'shop': this._fillShop(); break;
case 'settings': this._syncSettings(); break;
case 'guide': this._fillGuide(true); break;
case 'pause': this._fillPauseControls(); this._syncGuideBadge(); break;
case 'complete': this._enterComplete(); break;
case 'gameover': this._fillGameover(); break;
case 'endless': this._fillEndless(); break;
case 'brief': this._fillBrief(); break;
case 'hard': this._fillHard(); break;
default: break;
}
if (target === 'complete' || target === 'gameover' || target === 'endless') {



const save = this.ctx.save;
if (save && save.data) {
if (this._cmpDrive) { this._coinTotal = save.data.coins; this._coinHold = false; this._coinTween = false; }
else this._walletSync(save.data.coins, true);
}
}



const shown = target === null ? this._el.hud : screens[target];
if (target !== prev) this._focusPending = target === null ? this._el.app : (shown || null);

if (target !== null && target !== 'pause' && target !== 'brief' && !overlay) this._hintQueueClear(true);

this._coinPosDirty = true;
this._puPosDirty = true;
P_SCREEN.id = target;
P_SCREEN.prev = prev;
const events = this.ctx.events;
if (events) events.emit('ui:screen', P_SCREEN);
const render = this.ctx.render;
if (render) render.dirty = true;

if ((target === 'title' || target === 'levels') && this._hardUnlocked() && !this.ctx.save.hintDone('hard.unlock')) {
this._markHint('hard.unlock');
this._markHint('seen:mode.hard');
this.showScreen('hardnew');
}
}


refit() {
const doc = this._doc;
if (!doc || !doc.documentElement) return;
const app = this._el ? this._el.app : null;
let w = app ? app.clientWidth : 0, h = app ? app.clientHeight : 0;
if (!(w > 0 && h > 0)) {
try { w = window.innerWidth; h = window.innerHeight; } catch (_) { w = REF_W; h = REF_H; }
if (!(w > 0 && h > 0)) { w = REF_W; h = REF_H; }
}
const s = clamp(Math.min(w / REF_W, h / REF_H), UI_MIN, UI_MAX);
const str = s.toFixed(3);
if (str !== this._uiScaleStr) {
this._uiScaleStr = str;
try { doc.documentElement.style.setProperty('--ui', str); } catch (_) { }
}
this._uiScale = s;
this._appW = w;
this._appH = h;
this._coinPosDirty = true;
this._puPosDirty = true;
if (!this._ro) this._shieldW = 0;
}


showError(message, fatal) {
const el = this._el;
const msg = typeof message === 'string' && message.length > 0 ? message : (fatal ? STRINGS.errors.fatal : STRINGS.errors.generic);
if (!el || !el.errorBox) return;
if (fatal) {
if (this._fatalShown && msg === this._fatalMsg) return;
this._fatalShown = true;
this._fatalMsg = msg;
if (this._errorTimer) { try { clearTimeout(this._errorTimer); } catch (_) { } this._errorTimer = 0; }
if (el.errorText) el.errorText.textContent = msg;
if (el.btnReload) el.btnReload.hidden = false;
try { el.errorBox.classList.add('fatal'); el.errorBox.classList.remove('toast'); } catch (_) { }
el.errorBox.hidden = false;



if (el.overlayText) el.overlayText.hidden = true;
if (el.btnReload) { try { el.btnReload.focus({ preventScroll: true }); } catch (_) { } }
return;
}
if (this._fatalShown) return;
if (el.errorText) el.errorText.textContent = msg;
if (el.btnReload) el.btnReload.hidden = true;
try { el.errorBox.classList.add('toast'); el.errorBox.classList.remove('fatal'); } catch (_) { }
el.errorBox.hidden = false;
if (this._errorTimer) { try { clearTimeout(this._errorTimer); } catch (_) { } }
try { this._errorTimer = setTimeout(this._onErrorTimeout, ERROR_HIDE_MS); } catch (_) { this._errorTimer = 0; }
}


flash(colorHex, seconds, alpha) {
const hex = Number.isFinite(colorHex) ? colorHex >>> 0 : PALETTE.flash.white;
if (hex !== this._flashHex) { this._flashHex = hex; this._flashCss = hexCss(hex); this._flashCssDirty = true; }
this._flashA0 = Number.isFinite(alpha) ? clamp(alpha, 0, 1) : 1;
this._flashDur = Number.isFinite(seconds) && seconds > 0 ? seconds : JUICE.flashes.bossPhase;
this._flashT = 0;
this._flashOn = true;
}





vignette(colorHex, seconds, alpha) {
const hex = Number.isFinite(colorHex) ? colorHex >>> 0 : PALETTE.flash.red;
if (hex !== this._vigHex) {
this._vigHex = hex;
this._vigCss = 'radial-gradient(ellipse at center, ' + rgbaCss(hex, 0) + ' 45%, ' + rgbaCss(hex, VIGNETTE_ALPHA) + ' 100%)';
this._vigCssDirty = true;
}
this._vigDur = Number.isFinite(seconds) && seconds > 0 ? seconds : JUICE.flashes.negVignette;
this._vigA0 = Number.isFinite(alpha) ? clamp(alpha, 0, 1) : 1;
this._vigT = 0;
this._vigOn = true;
}













showHint(id, text, opts) {
const hid = typeof id === 'string' ? id : '';
let t = typeof text === 'string' ? text : (HINTS[hid] || '');
if (typeof t === 'function') t = t();


if (hid === 'steer' && HINTS.steerDesktop && prefersDesktopSteerHint()) t = HINTS.steerDesktop;
else if (hid === 'fire' && HINTS.fireDesktop && prefersDesktopSteerHint()) t = HINTS.fireDesktop;
if (!t) return;
const pri = !!(opts && opts.priority);
if (hid) {
if (this._hintShown && this._hintId === hid) return;
for (let i = 0; i < this._hqLen; i++) {
if (this._hqId[i] !== hid) continue;
if (!pri || i === 0) return;
this._hintQueueRemove(i);
break;
}



const dot = hid.lastIndexOf('.');
const c = dot > 0 ? hid.charCodeAt(dot + 1) : 0;
if (dot > 0 && c >= 48 && c <= 57 && hid.indexOf('boss.') === 0) {
const pre = hid.slice(0, dot + 1);
for (let i = this._hqLen - 1; i >= 0; i--) {
const q = this._hqId[i];
if (q !== hid && q.length > pre.length && q.indexOf(pre) === 0) this._hintQueueRemove(i);
}
}
}
const max = this._hqId.length;
if (max <= 0) return;

let lead = 0;
while (lead < this._hqLen && this._hqPri[lead] === 1) lead++;
if (this._hqLen >= max) {

this._hintQueueRemove(lead < this._hqLen ? lead : 0);
if (lead > this._hqLen) lead = this._hqLen;
}
const k = pri ? Math.min(lead, this._hqLen) : this._hqLen;
this._hintQueueInsert(k, hid, t, opts, pri, false);

if (pri && this._hintShown && !this._hintPri) {
const cut = this._tclock + HINT_CUT_S;
if (this._hintUntil > cut) this._hintUntil = cut;
this._hintCut = true;
}
}


_hintQueueInsert(k, hid, text, opts, pri, back) {
const n = this._hqLen;
for (let i = n; i > k; i--) {
this._hqId[i] = this._hqId[i - 1]; this._hqText[i] = this._hqText[i - 1]; this._hqAt[i] = this._hqAt[i - 1];
this._hqHold[i] = this._hqHold[i - 1]; this._hqKey[i] = this._hqKey[i - 1]; this._hqPri[i] = this._hqPri[i - 1];
this._hqEv[i] = this._hqEv[i - 1]; this._hqBack[i] = this._hqBack[i - 1];
}
this._hqId[k] = hid;
this._hqText[k] = text;
this._hqAt[k] = this._tclock;
this._hqHold[k] = opts && opts.hold > 0 ? opts.hold : 0;
this._hqKey[k] = opts && opts.until !== undefined ? opts.until : null;
this._hqPri[k] = pri ? 1 : 0;
this._hqEv[k] = opts && opts.event >= 0 ? opts.event : -1;
this._hqBack[k] = back ? 1 : 0;
this._hqLen = n + 1;
}


_hintQueueRemove(i) {
const n = this._hqLen;
if (i < 0 || i >= n) return;
for (let j = i + 1; j < n; j++) {
this._hqId[j - 1] = this._hqId[j]; this._hqText[j - 1] = this._hqText[j]; this._hqAt[j - 1] = this._hqAt[j];
this._hqHold[j - 1] = this._hqHold[j]; this._hqKey[j - 1] = this._hqKey[j]; this._hqPri[j - 1] = this._hqPri[j];
this._hqEv[j - 1] = this._hqEv[j]; this._hqBack[j - 1] = this._hqBack[j];
}
this._hqLen = n - 1;
this._hqId[n - 1] = ''; this._hqText[n - 1] = ''; this._hqKey[n - 1] = null; this._hqPri[n - 1] = 0; this._hqEv[n - 1] = -1; this._hqBack[n - 1] = 0;
}


_releaseHint(key) {
if (key === null || key === undefined) return;
for (let i = this._hqLen - 1; i >= 0; i--) if (this._hqKey[i] === key) this._hintQueueRemove(i);
if (this._hintShown && this._hintKey === key) { this._hintKey = null; this._hintCut = false; this._hintHideReq = true; }
}




_hintActed(id) {
let done = false;
for (let i = this._hqLen - 1; i >= 0; i--) if (this._hqId[i] === id) { this._hintQueueRemove(i); done = true; }
if (this._hintShown && this._hintId === id) { this._hintMarked = true; this._hintCut = false; this._hintHideReq = true; done = true; }
if (done) this._markHint(id);
}


hideHint() {
this._hintQueueClear(true);
}


coinIconScreenPos(out) {
if (!out) return out;
if (this._coinPosDirty) this._measureCoin();
out.x = this._coinX;
out.y = this._coinY;
return out;
}







powerupIconScreenPos(item, out) {
if (!out) return out;
if (item === 'coins') return this.coinIconScreenPos(out);
if (this._puPosDirty) { this._puPosOk.fill(0); this._puPosDirty = false; }
if (isWeaponId(item) && this._el && this._el.btnFire) {
this._updateFire();
if (this._fireShown) {
if (!this._puPosOk[FIRE_POS]) this._measureInto(this._el.fireIcon || this._el.btnFire, FIRE_POS);
if (this._puPosOk[FIRE_POS]) { out.x = this._puPos[FIRE_POS * 2]; out.y = this._puPos[FIRE_POS * 2 + 1]; return out; }
}
}
let slot = -1;
for (let i = 0; i < this._puCount; i++) if (this._puId[i] === item) { slot = i; break; }
if (slot >= 0) {
this._syncPills();
if (!this._puPosOk[slot]) this._measureInto(this._puEls[slot].icon, slot);
if (this._puPosOk[slot]) { out.x = this._puPos[slot * 2]; out.y = this._puPos[slot * 2 + 1]; return out; }
} else if (item === 'gear.armor') {
this._placeShield();
this._syncShield();
const k = MAX_PILLS;
if (!this._puPosOk[k]) this._measureInto(this._el.shieldIcon || this._el.shield, k);
if (this._puPosOk[k]) { out.x = this._puPos[k * 2]; out.y = this._puPos[k * 2 + 1]; return out; }
}
const g = MAX_PILLS + 1;
if (!this._puPosOk[g]) this._measureInto(this._el.powerups, g);
if (this._puPosOk[g]) { out.x = this._puPos[g * 2]; out.y = this._puPos[g * 2 + 1]; return out; }
this._fallbackTop(out);
return out;
}


setDebugText(text) {
const panel = this.debugPanel;
if (!panel) return;
let t = typeof text === 'string' ? text : String(text);
const crowd = this.ctx.crowd;
if (crowd && crowd.active) t += this._crowdDebugLine(crowd);
if (t === this._debugText) return;
this._debugText = t;
if (panel.hidden && this.ctx.config && this.ctx.config.debug) panel.hidden = false;
panel.textContent = t;
}





_crowdDebugLine(crowd) {
const s = crowd.stats(), d = s.drawn, h = this.ctx.hold, v = h && h.active ? h.botView : null;
const th = (i) => (v.eased[i] ? HORDE_GEN.firstMeet.threat : 1);
return `crowd alive ${s.alive} | wait ${s.waiting}+${s.queued} | cap ${s.governorCap} | lod ${d[0]}/${d[1]}/${d[2]} | carpet ${s.carpetFront.toFixed(1)} | tick ${s.tickA.toFixed(2)}+${s.tickB.toFixed(2)} ms`
+ (v ? ` | focus ${v.focusLevel} | threat ${th(0)}/${th(1)}/${th(2)} | acts ${v.holdActions}` : '') + '\n';
}



confirmReset() {
const btn = this._el ? this._el.btnResetSave : null;
const t = this._realNow();
if (!this._confirmArmed) {
this._confirmArmed = true;
this._confirmArmedAt = t;
this._confirmUntil = this._clock + CONFIRM_S;
if (btn) {
btn.textContent = STRINGS.settings.confirmReset;
try { btn.classList.add('confirm'); } catch (_) { }
this._animate(btn, KF_SHAKE, T_SHAKE);
}
return;
}
if (t - this._confirmArmedAt < CONFIRM_MIN_S) return;
this._disarmReset();
const ctx = this.ctx;
const save = ctx.save;
if (save && typeof save.reset === 'function') {
try { save.reset(); } catch (_) { }
}

const s = this._settings();
const keys = Object.keys(DEFAULT_SETTINGS);
for (let i = 0; i < keys.length; i++) this._emitSetting(keys[i], s[keys[i]] !== undefined ? s[keys[i]] : DEFAULT_SETTINGS[keys[i]]);
this._applyHtmlClasses();
this._syncSettings();
this._saveDirty = true;
try { if (typeof location !== 'undefined' && location && typeof location.reload === 'function') location.reload(); } catch (_) { }
}


showOverlay(text) {
const el = this._el;
if (!el || !el.overlayMsg) return;
if (el.overlayText) el.overlayText.textContent = typeof text === 'string' && text ? text : STRINGS.reloadingGfx;
el.overlayMsg.hidden = false;
const render = this.ctx.render;
if (render) render.dirty = true;
}

hideOverlay() {
const el = this._el;
if (!el || !el.overlayMsg) return;
el.overlayMsg.hidden = true;
}


punchCoinIcon() {
if (this._el && this._el.coinIcon) this._animate(this._el.coinIcon, KF_PUNCH, T_PUNCH);
}





_mapState(name, data) {
switch (name) {
case 'boot': return 'boot';
case 'title': return 'title';
case 'levels': return 'levels';
case 'shop': return 'shop';
case 'playing': return null;
case 'paused': return data && data.brief ? 'brief' : 'pause';
case 'complete': return (data ? !!data.endless : this._lastCompleteEndless) ? 'endless' : 'complete';
case 'gameover': return 'gameover';
default: return this._current;
}
}

_onState(p) {
if (!p) return;
const to = p.to, data = p.data;
if (to !== 'playing' && to !== 'paused') {
this._hintQueueClear(false);
this._dbReq = false;
this._dbHideReq = true;
this._ncdQ.length = 0;
this._ncdHideReq = true;
}
if (to === 'complete' && data) {
if (data.endless) this._copyEndless(data);
else { this._copyComplete(data); this._cmpFresh = true; }
} else if (to === 'gameover' && data) {
this._copyFailed(data);
}
this._pendingId = this._mapState(to, data);
this._pendingSet = true;


if (!this._pendingTimer) {
try { this._pendingTimer = setTimeout(this._onPendingTimer, PENDING_FALLBACK_MS); } catch (_) { this._pendingTimer = 0; }
}
}



_flushPendingScreen() {
this._pendingSet = false;
if (this._pendingTimer) { try { clearTimeout(this._pendingTimer); } catch (_) { } this._pendingTimer = 0; }
this._clearStarting();
this.showScreen(this._pendingId);
}


_clearStarting() {
const b = this._startingBtn;
if (!b) return;
this._startingBtn = null;
try { b.classList.remove('starting'); b.removeAttribute('aria-busy'); } catch (_) { }
}

_copyComplete(p) {
if (!p) return;
const c = this._cmp;
if (Number.isFinite(p.level)) c.level = p.level;
if (Number.isFinite(p.stars)) c.stars = clamp(p.stars | 0, 0, 3);
if (Number.isFinite(p.coins)) c.coins = p.coins;
if (Number.isFinite(p.survivors)) c.survivors = p.survivors;
if (Number.isFinite(p.eBoss)) c.eBoss = p.eBoss;
if (Number.isFinite(p.score)) c.score = p.score;
const b = p.breakdown;
if (b) {
c.kills = b.kills | 0; c.gates = b.gates | 0; c.piles = b.piles | 0; c.boss = b.boss | 0; c.bonus = b.bonus | 0;

c.split = Number.isFinite(b.bonusStars) && Number.isFinite(b.bonusSurvivors);
c.bonusStars = c.split ? b.bonusStars | 0 : 0;
c.bonusSurv = c.split ? b.bonusSurvivors | 0 : 0;
c.bonusMode = b.bonusMode | 0;
}

c.typeKey = p.typeKey || 'standard';
c.eTarget = p.eTarget > 0 ? p.eTarget : c.eBoss;
c.metric = Number.isFinite(p.metric) ? p.metric : c.survivors;
c.modeKills = p.stat ? p.stat.kills | 0 : 0;
c.hard = p.hard || null;
this._lastCompleteEndless = false;
}

_copyFailed(p) {
if (!p) return;
const f = this._fail;
if (Number.isFinite(p.level)) f.level = p.level;
if (Number.isFinite(p.fraction)) f.fraction = p.fraction;
if (Number.isFinite(p.coinsKept)) f.coinsKept = p.coinsKept;
f.idle = !!p.idle;

const s = p.stat;
f.cause = p.cause || '';
f.base = p.base || '';
f.counted = p.counted !== false;
f.hold = !!s && p.base === 'horde';
f.holdActions = s ? s.holdActions | 0 : 0;
f.surgesCleared = s ? s.surgesCleared | 0 : 0;
f.kills = s ? s.kills | 0 : 0;
f.total = s ? s.total | 0 : 0;
f.hard = p.hard || null;
}

_copyEndless(p) {
if (!p) return;
const e = this._end;
if (Number.isFinite(p.distance)) e.distance = p.distance;
if (Number.isFinite(p.score)) e.score = p.score;
if (Number.isFinite(p.best)) e.best = p.best;
if (Number.isFinite(p.coins)) e.coins = p.coins;
if (Number.isFinite(p.chunks)) e.chunks = p.chunks;
e.newBest = !!p.newBest;
this._lastCompleteEndless = true;
}

_tweenCoins(total) {
this._coinFrom = this._coinValue;
this._coinTo = total;
this._coinT = 0;
this._coinTween = true;
}









_walletSync(coins, animate) {
if (!Number.isFinite(coins) || this._cmpDrive) return;
this._coinTotal = coins;
this._coinHold = false;
if (animate) {
if (this._coinTween && coins === this._coinTo) return;
if (!this._coinTween && this._coinValue === coins && Math.round(coins) === this._coinShown) return;
this._tweenCoins(coins);
return;
}
this._coinFrom = this._coinTo = this._coinValue = coins;
this._coinT = 0;
this._coinTween = false;
this._writeWallet(Math.round(coins));
}


_writeWallet(v) {
if (v === this._coinShown) return;
this._coinShown = v;
const el = this._el;
const s = fmtCoins(v);
if (el.coinsValue) el.coinsValue.textContent = s;
if (el.titleCoinsValue) el.titleCoinsValue.textContent = s;
if (el.shopCoinsValue) el.shopCoinsValue.textContent = s;
}

_onLevelStart(p) {
if (!p) return;
this._runLevel = Number.isFinite(p.level) ? p.level : 1;
this._runEndless = !!p.endless;

this._runDistrict = typeof p.district === 'string' ? p.district : '';
this._dbReq = false;
this._dbHideReq = true;

const d0 = this._saveData();
const r0 = !this._runEndless && d0 && d0.levels ? d0.levels[this._runLevel] : null;

const t0 = p.typeKey || 'standard';
this._prevBest = r0 && Number.isFinite(r0.bestSurvivors) && (typeof r0.t === 'string' && r0.t ? r0.t : 'standard') === t0 ? r0.bestSurvivors : -1;

let n = 0;
const script = p.script;
if (!this._runEndless && script && Array.isArray(script.events) && script.length > 0) {
const evs = script.events;
for (let i = 0; i < evs.length && n < MAX_TICKS; i++) {
const ev = evs[i];
let special = ev.type === 'crate';
if (!special && ev.type === 'gates' && Array.isArray(ev.lanes)) {
for (let k = 0; k < ev.lanes.length; k++) if (ev.lanes[k] && ev.lanes[k].op === 'item') { special = true; break; }
}
if (special) this._tickFrac[n++] = clamp(ev.at / script.length, 0, 1);
}
}
this._tickCount = n;
this._ticksDirty = true;
this._progFrac = 0;
this._progDirty = true;
this._skullPulse = false;
this._skullDirty = true;
this._puCount = 0;
this._plates = 0;
this._bossShowPending = false;
this._bossHideAt = 0;
this._bossShieldUp = false;
this._bossPhase = 1;
this._bossFrac = 1;
this._lbOn = false;
this._ncPending = false;
this._ncUntil = 0;
this._hintQueueClear(true);

this._slowedRun.length = 0;
this._ncdQ.length = 0;
this._ncdHideReq = true;
this._bossArch = '';
this._bossPhaseReq = false;
this._bossPhaseUntil = 0;
this._bossPhaseLabel = '';
this._flashOn = false;
this._vigOn = false;
this._hudResetPending = true;
const save = this.ctx.save;



const key = p.typeKey || 'standard', cfg = this.ctx.config;
this._runETarget = p.eTarget > 0 ? p.eTarget : 0;
this._hkSegs = 0; this._hkFilled = 0; this._hkLabel = '';
this._hkEnd = END_ICON_OF[p.finale] || 'skull';
this._hkProgDirty = true;
this._hcText = ''; this._hcDirty = true;
this._anN = 0; this._anDirty = true;
this._ac.on = false; this._acDirty = true;
this._hbReq = false; this._hbUntil = 0;
for (let i = 0; i < this._hlb.length; i++) { const s = this._hlb[i]; s.req = false; s.node.hidden = true; }
this._hlbOn = false;
this._clockReq = 0;
this._briefReq = !this._runEndless && !!STRINGS.types.brief[key] && levelTypeOf(this._runLevel, null, this._typesOn).key === key
&& !(cfg && cfg.debug && !this._typesOn) && !!save && !save.hintDone(BRIEF_HINT + key);
if (this._briefReq) this._briefKey = key;
const row = SEEN_K[TYPE_ROW + key];
if (!this._runEndless && row && save && !save.hintDone(row)) this._markHint(row);
const coins = save && save.data ? save.data.coins : 0;
this._cmpDrive = false;
this._coinFrom = coins; this._coinTo = coins; this._coinValue = coins; this._coinT = 0; this._coinTween = true;
this._coinTotal = coins; this._coinHold = false;
}



_pillAdd(id, duration, icon, color, hud) {
if (typeof id !== 'string' || !(duration > 0) || !Number.isFinite(duration)) return;
let slot = -1;
const weapon = isWeaponId(id);
for (let i = 0; i < this._puCount; i++) {
const cur = this._puId[i];
if (cur === id || (weapon && isWeaponId(cur))) { slot = i; break; }
}
if (slot < 0) {
if (this._puCount >= MAX_PILLS) {

let best = 0;
for (let i = 1; i < MAX_PILLS; i++) if (this._puLeft[i] < this._puLeft[best]) best = i;
this._pillRemoveAt(best);
}
slot = this._puCount++;
}
this._puId[slot] = id;
this._puDur[slot] = duration;
this._puHud[slot] = hud ? 1 : 0;
this._puIcon[slot] = icon || id;
this._puColor[slot] = color >= 0 ? color : -1;
this._puStart[slot] = hud ? this._tclock : this._clock;
this._puLeft[slot] = duration;
this._puFlash[slot] = 1;
this._puShownId[slot] = '';
this._puPosDirty = true;
}

_pillRemove(id) {
for (let i = 0; i < this._puCount; i++) {
if (this._puId[i] === id) { this._pillRemoveAt(i); return; }
}
}

_pillRemoveAt(slot) {
for (let i = slot; i < this._puCount - 1; i++) {
this._puId[i] = this._puId[i + 1];
this._puDur[i] = this._puDur[i + 1];
this._puStart[i] = this._puStart[i + 1];
this._puLeft[i] = this._puLeft[i + 1];
this._puFlash[i] = this._puFlash[i + 1];
this._puHud[i] = this._puHud[i + 1]; this._puIcon[i] = this._puIcon[i + 1]; this._puColor[i] = this._puColor[i + 1];
}
this._puCount--;
this._puId[this._puCount] = '';
this._puFlash[this._puCount] = 0;
this._puPosDirty = true;
}

_onBossSpawn(p) {
if (!p) return;
this._bossName = typeof p.name === 'string' ? p.name : '';
this._bossArch = typeof p.archetype === 'string' ? p.archetype : '';
this._bossMini = !!p.mini;
this._bossHold = !!p.hold;
this._bossTwins = !!p.twins;
this._bossFrac = 1;
this._bossPhase = 1;
this._bossShieldUp = false;
this._bossHideAt = 0;
this._bossShowPending = true;
this._bossDirty = true;
}

_onBossIntro(p) {
if (this._bossMini) return;
if (p && typeof p.name === 'string' && p.name) this._bossName = p.name;
this._lbOn = !this._bossHold;
this._ncPending = true;
}



_onBossDead() {
this._bossHideAt = this._tclock + BOSS_OUT_S;
this._lbOn = !this._bossMini && !this._bossHold && !this._runEndless;
this._ncUntil = 0;
this._ncPending = false;
this._clockReq = 0;


for (let i = this._hqLen - 1; i >= 0; i--) if (isBossHint(this._hqId[i])) this._hintQueueRemove(i);
if (this._hintShown && isBossHint(this._hintId)) { this._hintCut = false; this._hintHideReq = true; }
}



_onBossPhase(p) {
if (!p) return;
const n = p.phase | 0;
this._bossPhase = n;
this._bossDirty = true;
if (n < 2) return;
this._bossPhaseLabel = STRINGS.boss.phase(n);
this._bossPhaseReq = true;
}



_onBossFight(p) {
if (this._bossMini) return;
this._lbOn = false;
if (this._runEndless || !(p && p.enrageAt > 0)) return;
this._clockAt = this.ctx.time.levelTime;
this._clockFor = p.enrageAt;
this._clockReq = 1;
}


_onBossEnrage() {
if (this._bossMini || this._runEndless) return;
this._clockReq = 2;
const save = this.ctx.save, w = this.ctx.weapons;
if (save && !save.hintDone(ENRAGE_HINT)) this.showHint(ENRAGE_HINT, HINTS[ENRAGE_HINT](w ? w.storedCount : 0), ENRAGE_HINT_OPTS);
}











_onHudProgress(p) {
this._hkSegs = p.variant === 'segments' ? clamp(p.segments | 0, 1, SEGMENTS_MAX) : 0;
this._hkFilled = p.filled || 0;
if (p.endIcon) this._hkEnd = p.endIcon;
this._hkLabel = p.label || '';
this._hkProgDirty = true;
this._progDirty = true;
}

_onHudAnchors(p) {
const list = p.list, n = Math.min(list.length, p.n >= 0 ? p.n : list.length, this._anEls ? this._anEls.length : 0);
for (let i = 0; i < n; i++) {
const a = list[i];
this._anId[i] = a.id; this._anX[i] = a.x; this._anY[i] = a.y; this._anState[i] = a.state || ''; this._anLabel[i] = a.label || '';
}
this._anN = n;
this._anDirty = true;
}

_onHudPill(p) {
if (p.text) {
let s = this._hlb[this._hlbNext];
for (let i = 0; p.merge && i < this._hlb.length; i++) if (this._hlb[i].id === p.id && !this._hlb[i].node.hidden) s = this._hlb[i];
if (s === this._hlb[this._hlbNext]) this._hlbNext = (this._hlbNext + 1) % this._hlb.length;
s.id = p.id; s.text = p.text; s.x = p.x; s.y = p.y; s.seconds = p.seconds; s.req = true;
this._hlbOn = true;
} else if (p.seconds > 0) this._pillAdd(p.id, p.seconds, p.icon, p.color, true);
else this._pillRemove(p.id);
}


_updateHudLabels(tnow) {
let on = false;
for (let i = 0; i < this._hlb.length; i++) {
const s = this._hlb[i];
if (s.req) {
s.req = false;
s.node.textContent = s.text;
s.node.style.left = this._px[clamp(Math.round(s.x), 0, PX_STEPS - 1)];
s.node.style.top = this._px[clamp(Math.round(s.y), 0, PX_STEPS - 1)];
s.until = tnow + s.seconds;
s.node.hidden = false;
this._animate(s.node, KF_POP_IN, T_NAMECARD);
}
if (s.node.hidden) continue;
if (tnow >= s.until) s.node.hidden = true; else on = true;
}
this._hlbOn = on;
}



_syncHudProgress() {
this._hkProgDirty = false;
const el = this._el;
const label = this._runEndless ? this._hkLabelShown : this._hkLabel || STRINGS.hud.level(this._runLevel);
if (label !== this._hkLabelShown) { this._hkLabelShown = label; if (el.progressLabel) el.progressLabel.textContent = label; }
const segs = this._hkSegs;
if (segs !== this._hkSegsShown && el.progressSegs) {
this._hkSegsShown = segs;
const ds = el.progressSegs.children;
for (let i = 0; i < ds.length; i++) {
ds[i].hidden = i >= segs - 1;
if (!ds[i].hidden) ds[i].style.left = this._pct[Math.round((i + 1) / segs * PCT_STEPS)];
}
el.progressSegs.hidden = segs <= 1;
el.progressLabel.parentNode.classList.toggle('segments', segs > 0);
}
const sk = el.progressSkull;
if (this._hkEnd !== this._hkEndShown && sk) {
this._hkEndShown = this._hkEnd;
sk.classList.toggle('barricade', this._hkEnd === 'barricade');
sk.classList.toggle('safe', this._hkEnd === 'safe');
sk.classList.toggle('flag', this._hkEnd === 'flag');
if (!this._runEndless) { this._skullShown = this._hkEnd !== 'none'; sk.hidden = !this._skullShown; }
}
}


_syncCounter() {
this._hcDirty = false;
const el = this._el, n = el.hudCounter, on = !!this._hcText;
if (!n) return;
if (on && this._hcText !== this._hcShownText) { this._hcShownText = this._hcText; n.textContent = this._hcText; n.classList.toggle('red', !!this._hcRed); }
if (on === this._hcShownOn) return;
this._hcShownOn = on;
n.hidden = !on;
el.hud.classList.toggle('counter-on', on);
this._puPosDirty = true;
}


_syncAnchors() {
this._anDirty = false;
const els = this._anEls;
if (!els) return;
for (let i = 0; i < els.length; i++) {
const e = els[i];
const st = i < this._anN ? this._anState[i] : '';
if (!st) { e.root.hidden = true; continue; }
const cls = ANCHOR_CLASS[st] || ANCHOR_CLASS.info;
if (cls !== e.cls) { e.cls = cls; e.root.className = cls; }
const t = this._anLabel[i];
if (t !== e.text) { e.text = t; e.label.textContent = t; }
const xi = clamp(Math.round(this._anX[i]), 0, PX_STEPS - 1), yi = clamp(Math.round(this._anY[i]), 0, PX_STEPS - 1);
if (xi !== e.x) { e.x = xi; e.root.style.left = this._px[xi]; }
if (yi !== e.y) { e.y = yi; e.root.style.top = this._px[yi]; }
e.root.hidden = false;
}
}



_anchorTap(tap) {
if (tap.seq === this._tapSeq) return;
this._tapSeq = tap.seq;
const a = this._el.app.getBoundingClientRect();
const r = this._el.hudAnchors.querySelector('.anchor:not([hidden])');
const lim = r ? r.offsetWidth * 0.5 + ANCHOR_SLOP_PX : 0;
const x = tap.x - a.left, y = tap.y - a.top;
let best = -1, bestD = lim * lim;
for (let i = 0; i < this._anN; i++) {
if (!this._anState[i]) continue;
const dx = x - this._anX[i], dy = y - this._anY[i], d = dx * dx + dy * dy;
if (d <= bestD) { bestD = d; best = i; }
}
if (best < 0) return;
P_ANCHOR_TAP.id = this._anId[best];
this.ctx.events.emit('ui:anchorTap', P_ANCHOR_TAP);
}


_syncAction() {
this._acDirty = false;
const el = this._el, b = el.btnAction, S = this._acShown, A = this._ac;
if (!b) return;
if (A.on !== S.on) {
S.on = A.on;
b.hidden = !A.on;
el.hud.classList.toggle('action-on', A.on);
if (A.on) { this._cancelAnim(this._acAnim); this._acAnim = this._animate(b, KF_POP_IN, T_NAMECARD); }
}
if (!A.on) return;
if (A.icon !== S.icon) { S.icon = A.icon; this._applyIcon(el.actIcon, this._iconUrl(A.icon)); }
if (A.label !== S.label || A.badge !== S.badge) {
S.label = A.label; S.badge = A.badge;
el.actLabel.textContent = A.label;
el.actBadge.textContent = A.badge;
el.actBadge.hidden = !(A.badge >= 0);
b.setAttribute('aria-label', STRINGS.types.action(A.label, A.badge));
}
if (!!A.disabled !== S.disabled) {
S.disabled = !!A.disabled;
b.classList.toggle('disabled', S.disabled);
b.setAttribute('aria-disabled', String(S.disabled));
}
}


_actionPointer(e) {
if (e.button > 0) return;
e.preventDefault();
if (e.isTrusted && e.timeStamp > 0 && this._staleAt(e.timeStamp, 'btn-action')) return;
this._actionTap();
}


_actionTap() {
this._acClickUntil = this._realNow() + FIRE_CLICK_SUPPRESS_S;
const b = this._el.btnAction;
if (!this._ac.on || !this.ctx.state.is('playing')) return;
this._cancelAnim(this._acAnim);
if (this._ac.disabled) { this._acAnim = this._animate(b, KF_FIRE_DENY, T_FIRE_DENY); return; }
P_ACTION.id = this._ac.id;
this.ctx.events.emit('ui:action', P_ACTION);
this._acAnim = this._animate(b, KF_PUNCH, T_PUNCH);
}



_updateHudBanner(tnow) {
const el = this._el, node = el.hudBanner, B = this._hb;
if (!node) return;
if (this._hbReq) {
this._hbReq = false;
if (!(B.seconds > 0) || !B.text) this._hideHudBanner();
else {
const c = B.color >= 0 ? B.color : PALETTE.ui.primary;
const same = this._hbShown && B.kicker === this._hbShownKicker && c === this._hbShownColor;
el.hbText.textContent = B.text;
if (B.kicker !== this._hbShownKicker) { this._hbShownKicker = B.kicker; el.hbKicker.textContent = B.kicker; el.hbKicker.hidden = !B.kicker; }
if (c !== this._hbShownColor) {
this._hbShownColor = c;
node.style.setProperty('--hb-color', hexCss(c)); node.style.setProperty('--hb-glow', rgbaCss(c, DB_GLOW_ALPHA));
}
this._hbUntil = tnow + B.seconds;
if (B.top !== this._hbTop) { this._hbTop = B.top; node.classList.toggle('top', B.top); }
if (!same) { node.hidden = false; this._animate(node, KF_POP_IN, T_NAMECARD); }
this._hbShown = true;
}
}
if (this._hbShown && tnow >= this._hbUntil) this._hideHudBanner();
}

_hideHudBanner() {
this._hbShown = false;
if (this._el.hudBanner) this._el.hudBanner.hidden = true;
}


_updateClock() {
if (this._clockReq >= 0) { this._setClock(this._clockReq); this._clockReq = -1; this._clockShown = -1; }
if (this._clockMode !== 1) return;
const left = this._clockFor - (this.ctx.time.levelTime - this._clockAt);
const s = Math.min(SECONDS_TABLE - 1, Math.max(0, Math.ceil(left - 1e-6)));
if (s === this._clockShown) return;
this._clockShown = s;
const n = this._el.bossClock;
n.textContent = this._secs[s];
const warn = s <= ENRAGE_WARN_S;
if (warn !== this._clockWarn) { this._clockWarn = warn; n.classList.toggle('warn', warn); }
n.setAttribute('aria-label', STRINGS.types.enrage.aria(s));
}


_setClock(mode) {
this._clockMode = mode;
const n = this._el ? this._el.bossClock : null;
if (!n) return;
const E = STRINGS.types.enrage;
this._clockWarn = false;
n.classList.remove('warn');
n.classList.toggle('tag', mode === 2);
this._el.bossbar.classList.toggle('has-clock', mode !== 0);
n.textContent = mode === 2 ? E.tag : '';
if (mode === 2) n.setAttribute('aria-label', E.ariaTag);
n.hidden = mode === 0;
}






_onDistrictChange(p) {
if (!p || p.banner !== true) return;
let playing = true;
try { const st = this.ctx.state; playing = !st || st.current === 'playing'; } catch (_) { playing = true; }
if (!playing) return;
let label = typeof p.label === 'string' ? p.label : '';
let accent = Number.isFinite(p.accent) ? p.accent : -1;
if (!label || accent < 0) {
const id = typeof p.id === 'string' && p.id ? p.id : this._runDistrict;
for (let i = 0; i < DISTRICTS.length; i++) {
const d = DISTRICTS[i];
if (d && d.id === id) { if (!label) label = d.label; if (accent < 0) accent = d.accent; break; }
}
}
if (!label) return;



const D = STRINGS.district;
let name = typeof p.name === 'string' && p.name ? p.name : '';
let index = p.index | 0;
if (!name) {
for (let i = 0; i < DISTRICTS.length; i++) { const d = DISTRICTS[i]; if (d && d.label === label) { name = d.name; index = d.index; break; } }
}
this._dbNew = p.first === true && !!name;
this._dbKickColor = -1;
if (this._dbNew && D) {
this._dbKicker = p.reason === 'start' && this._runEndless ? D.endless : D.kicker(index);
this._dbLabel = name;
} else {


const mk = !this._runEndless && typeof p.modeKey === 'string' && LEVEL_TYPES[p.modeKey] && p.modeKey !== 'standard' ? p.modeKey : '';
this._dbKicker = mk ? typeName(mk, isBlackout(this._runLevel, LEVEL_TYPES[mk])) : '';
if (this._dbKicker) this._dbKickColor = Number.isFinite(p.modeColor) && p.modeColor > 0 ? p.modeColor : LEVEL_TYPES[mk].color;
const step = p.step | 0, steps = p.steps | 0;


if (D && name) this._dbLabel = step > 0 && steps > 0 ? (step >= steps ? D.finale(name) : D.tag(name, step, steps)) : name;
else this._dbLabel = label;
}
this._dbAccent = accent >= 0 ? accent : PALETTE.ui.primary;
this._dbReq = true;
}



_fillNameCard() {
const el = this._el;
const fin = !this._runEndless && isFinale(this._runLevel);
const label = fin && STRINGS.boss.finale ? STRINGS.boss.finale : STRINGS.boss.label;
if (el.ncLabel && el.ncLabel.textContent !== label) el.ncLabel.textContent = label;
if (el.ncName) el.ncName.textContent = this._bossName;
const tags = this._bossHold ? STRINGS.hold.cards : STRINGS.boss.tagline;
const tag = tags && typeof tags[this._bossArch] === 'string' ? tags[this._bossArch] : '';
if (el.ncTag) {
if (tag !== this._ncTagText) { this._ncTagText = tag; this._buildTagline(el.ncTag, tag); }
else this._unbreakTagline();
if (el.ncTag.hidden === !!tag) el.ncTag.hidden = !tag;
this._ncTagCheck = this._ncTagGaps.length > 0;
}
}






_buildTagline(node, tag) {
const doc = this._doc;
this._ncTagGaps.length = 0;
node.textContent = '';
if (!tag || !doc) { node.textContent = tag || ''; return; }
const parts = tag.split(TAG_SPLIT);
for (let i = 0; i < parts.length; i += 2) {
const ph = doc.createElement('span');
ph.className = 'nc-ph';
ph.textContent = parts[i];
if (i + 2 < parts.length) {
const dot = doc.createElement('span');
dot.className = 'nc-dot';
dot.textContent = parts[i + 1] === TAG_SPLIT_DOT ? TAG_MARK_DOT : TAG_MARK_DASH;
ph.appendChild(dot);
}
node.appendChild(ph);
if (i + 2 < parts.length) {
const gap = doc.createElement('span');
gap.className = 'nc-gap';
gap.textContent = ' ';
node.appendChild(gap);
this._ncTagGaps.push(gap);
}
}
}





_breakTagline() {
const gaps = this._ncTagGaps;
let mask = 0;
for (let i = 0; i < gaps.length && i < 30; i++) {
const a = gaps[i].previousSibling, b = gaps[i].nextSibling;
if (a && b && b.offsetTop > a.offsetTop + 1) mask |= 1 << i;
}
for (let i = 0; i < gaps.length && i < 30; i++) {
if ((mask & (1 << i)) === 0) continue;
gaps[i].classList.add('nc-br');
const a = gaps[i].previousSibling;
if (a && a.lastChild && a.lastChild.classList) a.lastChild.classList.add('nc-br');
}
}


_unbreakTagline() {
const gaps = this._ncTagGaps;
for (let i = 0; i < gaps.length; i++) {
const g = gaps[i];
if (!g.classList.contains('nc-br')) continue;
g.classList.remove('nc-br');
const a = g.previousSibling;
if (a && a.lastChild && a.lastChild.classList) a.lastChild.classList.remove('nc-br');
}
}



_nameCardSeconds() {
const save = this.ctx.save;
const key = this._bossArch ? 'bosscard.' + this._bossArch : '';
if (!key || !save || typeof save.hintDone !== 'function' || save.hintDone(key)) return NAMECARD_S;
if (this._attended()) this._markHint(key);
const hold = BOSSES.intro.fightAfter;
return hold > NAMECARD_S ? hold : NAMECARD_S;
}





_updateBanner(tnow, paused) {
if (this._dbHideReq) { this._dbHideReq = false; if (this._dbShown) this._hideBanner(); }

if (this._dbReq && !paused) { this._dbReq = false; if (!this._bossOn) this._showBanner(tnow); }
if (!this._dbShown) return;
if (this._bossOn || tnow >= this._dbUntil) { this._hideBanner(); return; }
const a = this._dbAnim;
if (a) {
const ms = Math.round(Math.min(this._dbDur, Math.max(0, tnow - this._dbShownAt)) * 1000);
if (ms !== this._dbAnimMs) { this._dbAnimMs = ms; try { a.currentTime = ms; } catch (_) { } }
}
}

_showBanner(tnow) {
const el = this._el;
const node = el.districtBanner;
if (!node) return;
if (this._dbShownLabel !== this._dbLabel) {
this._dbShownLabel = this._dbLabel;
if (el.dbText) el.dbText.textContent = this._dbLabel; else node.textContent = this._dbLabel;
}
if (this._dbShownKicker !== this._dbKicker && el.dbKicker) {
this._dbShownKicker = this._dbKicker;
el.dbKicker.textContent = this._dbKicker;
el.dbKicker.hidden = !this._dbKicker;
}
if (this._dbShownNew !== this._dbNew) {
this._dbShownNew = this._dbNew;
try { node.classList.toggle('db-new', this._dbNew); } catch (_) { }
}
if (this._dbShownKickColor !== this._dbKickColor) {
this._dbShownKickColor = this._dbKickColor;
try {
if (this._dbKickColor >= 0) node.style.setProperty('--db-kick', 'color-mix(in srgb,' + hexCss(this._dbKickColor) + ' 62%,#fff)');
else node.style.removeProperty('--db-kick');
} catch (_) { }
}
if (this._dbShownAccent !== this._dbAccent) {
this._dbShownAccent = this._dbAccent;
try {
node.style.setProperty('--db-accent', hexCss(this._dbAccent));
node.style.setProperty('--db-glow', rgbaCss(this._dbAccent, DB_GLOW_ALPHA));
} catch (_) { }
}
this._cancelAnim(this._dbAnim);
this._dbAnim = null;
node.hidden = false;
const big = this._dbNew;
const S = big ? DB_NEW_S : DB_S;

if (typeof node.animate === 'function') {
try {
this._dbAnim = node.animate(this._reduced ? (big ? KF_DB_NEW_RM : KF_DB_RM) : (big ? KF_DB_NEW : KF_DB), big ? T_DB_NEW : T_DB);
this._dbAnim.pause();
this._dbAnim.currentTime = 0;
} catch (_) { this._dbAnim = null; }
}
this._dbAnimMs = 0;
this._dbAnimPaused = true;
this._dbShown = true;
this._dbShownAt = tnow;
this._dbDur = S;
this._dbUntil = tnow + S;
}

_hideBanner() {
this._dbShown = false;
this._cancelAnim(this._dbAnim);
this._dbAnim = null;
this._dbAnimPaused = false;
if (this._el.districtBanner) this._el.districtBanner.hidden = true;
}









_onCodexNew(p) {
if (!p || typeof p.id !== 'string') return;
const E = STRINGS.codex && STRINGS.codex.entries ? STRINGS.codex.entries[p.id] : null;
if (!E || this._ncdQ.indexOf(p.id) !== -1) return;
if (this._ncdQ.length >= NEWCARD_QMAX) this._ncdQ.shift();
this._ncdQ.push(p.id);
}



_updateNewCard(tnow, paused) {
if (this._ncdHideReq) { this._ncdHideReq = false; if (this._ncdShown) this._hideNewCard(); }
if (this._ncdShown) {
if (this._bossOn || tnow >= this._ncdUntil) this._hideNewCard();
return;
}
if (paused || this._current !== null || this._ncdQ.length === 0) return;
if (this._bossOn || this._dbShown || this._dbReq) return;
this._showNewCard(this._ncdQ.shift(), tnow);
}

_showNewCard(id, tnow) {
const el = this._el;
const node = el.newcard;
const E = STRINGS.codex.entries[id];
if (!node || !E) return;
if (el.ncdName) el.ncdName.textContent = E.name;
if (el.ncdLine) el.ncdLine.textContent = E.card || E.line;
this._fillCodexIcon(el.ncdIcon, id);
try { node.style.setProperty('--ncd-accent', this._codexAccent(id)); } catch (_) { }
node.hidden = false;
this._animate(node, KF_POP_IN, T_NAMECARD);
this._ncdShown = true;
this._setNcOn(true);
this._ncdUntil = tnow + NEWCARD_S;
}

_hideNewCard() {
this._ncdShown = false;
if (this._el.newcard) this._el.newcard.hidden = true;
this._setNcOn(false);
}




_setNcOn(on) {
if (on === this._ncOn) return;
this._ncOn = on;
const hud = this._el ? this._el.hud : null;
if (hud) { try { hud.classList.toggle('nc-on', on); } catch (_) { } }
this._puPosDirty = true;
}



_codexAccent(id) {
const C = GATE_RULES.colors;
if (id === 'gate.max') return hexCss(C.max);
if (id === 'gate.zero') return hexCss(C.zero.tint);
const it = itemEntry(id);
return hexCss(it && Number.isFinite(it.color) ? it.color : C.item.tint);
}



_codexName(E) { return this._fsAvailable && typeof E.nameFs === 'string' ? E.nameFs : E.name; }
_codexLine(E) { return this._fsAvailable && typeof E.lineFs === 'string' ? E.lineFs : E.line; }






_fillCodexIcon(node, id) {
if (!node || node.dataset.id === id) return;
node.dataset.id = id;
const ic = CODEX_ICON[id] || CODEX_ICON_DEFAULT;
const st = node.style;
st.backgroundImage = '';
node.textContent = '';
let cls = 'ci ci-' + ic.k;
if (ic.k === 'item') {
const url = this._iconUrl(ic.id || id);
if (url) this._applyIcon(node, url);
} else if (ic.k === 'gate') {
const C = GATE_RULES.colors;
const g = ic.g === 'max' ? { tint: C.max, frame: C.max } : (C[ic.g] || C.plus);
try { st.setProperty('--ci-tint', rgbaCss(g.tint, 0.62)); st.setProperty('--ci-frame', hexCss(g.frame)); } catch (_) { }
node.textContent = ic.t || '';
if (ic.wide) cls += ' ci-wide';
if (ic.t && ic.t.length > 2) cls += ' ci-long';
} else if (ic.k === 'zombie') {
const z = PALETTE.zombie[ic.z] || PALETTE.zombie.walker;
try { st.setProperty('--ci-skin', hexCss(z.skin)); st.setProperty('--ci-eyes', hexCss(z.eyes)); } catch (_) { }
if (ic.t) node.textContent = ic.t;
} else if (ic.k === 'type' && LEVEL_TYPES[ic.key]) {
cls += ' ' + typeBadgeClass(ic.key, false);
try { st.setProperty('--tt-color', hexCss(LEVEL_TYPES[ic.key].color)); } catch (_) { }
} else if (ic.t) {
node.textContent = ic.t;
if (ic.k === 'key' && ic.t.length > 3) cls += ' ci-long';
}
if (node.className !== cls) node.className = cls;
}




_codexMigrate() {
if (this._codexMigrated) return;
this._codexMigrated = true;
const save = this.ctx.save;
if (!save || typeof save.hintDone !== 'function' || save.hintDone(CODEX_MIGRATED)) return;
const hl = this._highestUnlocked();
for (let i = 0; i < GUIDE_IDS.length; i++) {
const id = GUIDE_IDS[i];
if (id.indexOf(TYPE_ROW) === 0) continue;
const unlock = CODEX.unlock[id];
let met = unlock > 0 ? hl > unlock : hl > 1;
const old = CODEX.legacy[id];
if (!met && old) for (let k = 0; k < old.length; k++) if (save.hintDone(old[k])) { met = true; break; }
if (!met) continue;
this._markHint(SEEN_K[id]);
this._markHint(READ_K[id]);
}
this._markHint(CODEX_MIGRATED);
}


_syncGuideBadge() {
this._codexMigrate();
const save = this.ctx.save;
let any = false;
if (save && typeof save.hintDone === 'function') {
for (let i = 0; i < GUIDE_IDS.length && !any; i++) { const id = GUIDE_IDS[i]; if (save.hintDone(SEEN_K[id]) && !save.hintDone(READ_K[id])) any = true; }
}
const v = any ? 1 : 0;
if (v === this._guideNew) return;
this._guideNew = v;
const el = this._el;
const label = any ? STRINGS.aria.guideNew : STRINGS.aria.guide;
const set = (b) => { if (!b) return; try { b.classList.toggle('has-new', any); b.setAttribute('aria-label', label); } catch (_) { } };
set(el.btnGuide); set(el.btnPauseGuide);
}


_buildGuide() {
if (this._guideBuilt || !this._doc || !this._el.guideList) return;
this._guideBuilt = true;
const doc = this._doc;
const host = this._el.guideList;
host.textContent = '';
const rows = {};
const C = STRINGS.codex;
this._guideHeads = [];
for (let s = 0; s < CODEX.sections.length; s++) {
const sec = CODEX.sections[s];
const head = doc.createElement('div'); head.className = 'gd-head'; head.setAttribute('role', 'heading'); head.setAttribute('aria-level', '2');
head.textContent = C.sections[sec.id] || sec.id.toUpperCase();
host.appendChild(head);
this._guideHeads.push(head);
if (C.notes && C.notes[sec.id]) { const n = doc.createElement('p'); n.className = 'gd-note'; n.textContent = C.notes[sec.id]; host.appendChild(n); }
for (let i = 0; i < sec.ids.length; i++) {
const id = sec.ids[i];
const E = C.entries[id];
if (!E) continue;
const row = doc.createElement('div'); row.className = 'gd-row'; row.setAttribute('role', 'listitem');
const icon = doc.createElement('span'); icon.setAttribute('aria-hidden', 'true');
const body = doc.createElement('div'); body.className = 'gd-body';
const nameRow = doc.createElement('div'); nameRow.className = 'gd-name';
const name = doc.createElement('span'); name.className = 'gd-title';
const tag = doc.createElement('span'); tag.className = 'gd-new'; tag.textContent = C.kicker; tag.hidden = true;
const line = doc.createElement('div'); line.className = 'gd-line';
nameRow.appendChild(name); nameRow.appendChild(tag);
body.appendChild(nameRow); body.appendChild(line);
row.appendChild(icon); row.appendChild(body);
host.appendChild(row);
rows[id] = { row, icon, name, tag, line, state: '' };
}
}
this._guideRows = rows;
this._observeList(host);
}





_fillGuide(show) {
this._buildGuide();
const rows = this._guideRows;
if (!rows) return;
if (show) this._codexMigrate();
const save = this.ctx.save;
const done = (k) => !!(save && typeof save.hintDone === 'function' && save.hintDone(k));
const hl = this._highestUnlocked();
const C = STRINGS.codex;
if (show) this._guideSeen.length = 0;
let firstNew = null;
for (let i = 0; i < GUIDE_IDS.length; i++) {
const id = GUIDE_IDS[i];
const r = rows[id];
if (!r) continue;
const seen = done(SEEN_K[id]);
let unlock = CODEX.unlock[id];
let locked = !seen && unlock > 0 && hl < unlock;
let off = false;



if (id.indexOf(TYPE_ROW) === 0) {
unlock = nextLevelOfType(id.slice(TYPE_ROW.length), hl, this._typesOn);
locked = !seen;
off = !seen && !(unlock > 0);
}
const isNew = seen && !done(READ_K[id]);
const state = off ? 'X' : (locked ? 'L' + unlock : (isNew ? 'N' : 'O'));
if (show && seen) this._guideSeen.push(id);
if (isNew && !firstNew) firstNew = r.row;
if (state === r.state) continue;
const E = C.entries[id];
r.state = state;
if (r.row.hidden !== off) r.row.hidden = off;
if (off) continue;
if (locked) {
r.name.textContent = C.lockedName;
r.line.textContent = C.locked(unlock);
r.icon.dataset.id = '';
r.icon.className = 'ci ci-locked';
r.icon.textContent = '';
r.icon.style.backgroundImage = '';
} else {
r.name.textContent = this._codexName(E);
r.line.textContent = this._codexLine(E);
this._fillCodexIcon(r.icon, id);
}
r.tag.hidden = !isNew;
try { r.row.classList.toggle('locked', locked); r.row.classList.toggle('new', isNew); } catch (_) { }
}

const heads = this._guideHeads;
for (let s = 0; heads && s < CODEX.sections.length && s < heads.length; s++) {
const ids = CODEX.sections[s].ids;
let any = false;
for (let k = 0; k < ids.length && !any; k++) { const r = rows[ids[k]]; if (r && !r.row.hidden) any = true; }
if (heads[s].hidden === any) heads[s].hidden = !any;
}
if (show) this._guideScrollTo = firstNew;
}


_closeGuide() {
const ids = this._guideSeen;
const save = this.ctx.save;
for (let i = 0; i < ids.length; i++) { const k = READ_K[ids[i]]; if (k && save && typeof save.hintDone === 'function' && !save.hintDone(k)) this._markHint(k); }
ids.length = 0;
this._guideScrollTo = null;
this._syncGuideBadge();
}


_scrollGuide() {
const list = this._el.guideList;
const row = this._guideScrollTo;
this._guideScrollTo = null;
if (!list || !row || this._current !== 'guide') return;
try {
const top = row.offsetTop;
if (top + row.offsetHeight > list.scrollTop + list.clientHeight || top < list.scrollTop) list.scrollTop = Math.max(0, top - list.clientHeight * 0.25);
} catch (_) { }
}







_swContainer() {
if (this.ctx.config && this.ctx.config.isArtifact) return null;
try {
const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : null;
return sw && typeof sw.getRegistration === 'function' ? sw : null;
} catch (_) { return null; }
}

_swInit() {
const sw = this._swContainer();
if (!sw) return;
let ctl = null;
try { ctl = sw.controller || null; } catch (_) { ctl = null; }
this._swHadController = !!ctl;



if (ctl) this._swAsk(SW_ASK_PAGE, ctl, (info) => this._swPageBuild(info));
else this._swPageKnown = true;
this._listen(sw, 'controllerchange', this._onSwController, false);


try { sw.getRegistration().then((reg) => { if (reg) this._swWatch(reg); else sw.ready.then((r) => this._swWatch(r), NOOP); }, NOOP); } catch (_) { }
}

_swWatch(reg) {
if (!reg || this._swReg === reg) return;
this._swReg = reg;
this._listen(reg, 'updatefound', this._onSwUpdateFound, false);
try {
if (reg.waiting && reg.active) this._swReady(reg.waiting);
else if (reg.installing) this._swTrack(reg.installing);
} catch (_) { }
}


_swTrack(worker) {
if (!worker) return;
const onState = () => {
let st = '';
try { st = worker.state; } catch (_) { st = ''; }
if (st !== 'installed') return;
let active = null;
try { active = this._swReg ? this._swReg.active : null; } catch (_) { active = null; }
if (active) this._swReady(worker);
};
this._listen(worker, 'statechange', onState, false);
onState();
}


_swReady(worker) {
if (!worker || worker === this._swWaiting) return;
this._swWaiting = worker;
this._swConsider(worker);
}



_swControllerChanged() {
if (this._swReloading) { this._reload(); return; }
if (this._swHadController) {
this._swWaiting = null;
let ctl = null;
try { const sw = this._swContainer(); ctl = sw ? sw.controller : null; } catch (_) { ctl = null; }
this._swConsider(ctl);
}
this._swHadController = true;
}


_swConsider(worker) {
if (this._swUpdate) return;
this._swCand = worker;
this._swCandInfo = null;
this._swCandDone = false;
this._swAsk(SW_ASK_CAND, worker, (info) => { this._swCandInfo = info; this._swCandDone = true; this._swDecide(); });
}


_swPageBuild(info) {

if (info && info.app && info.app === (this.ctx.version || '') && typeof info.version === 'string') this._swPageSw = info.version;
this._swPageKnown = true;
this._swDecide();
}

_swDecide() {
if (!this._swPageKnown || !this._swCandDone || !this._swCand) return;
this._swCand = null;
if (this._swUpdate || !this._swOtherBuild(this._swCandInfo)) return;
this._swUpdate = true;
this._swDirty = true;
}


_swOtherBuild(info) {
if (!info) return true;
const page = this.ctx.version || '';
if (info.app && info.app !== page) return true;
if (this._swPageSw) return info.version !== this._swPageSw;
return !info.app;
}


_swAsk(slot, worker, done) {
this._swAskEnd(slot);
const gen = ++this._swAskGen[slot];
const finish = (info) => {
if (gen !== this._swAskGen[slot]) return;
this._swAskEnd(slot);
done(info && typeof info === 'object' && info.type === 'BUILD' ? info : null);
};
if (!worker || typeof MessageChannel !== 'function') { finish(null); return; }
try {
const ch = new MessageChannel();
this._swAskPort[slot] = ch.port1;
ch.port1.onmessage = (e) => finish(e ? e.data : null);
this._swAskTimer[slot] = setTimeout(() => finish(null), SW_ASK_MS);
worker.postMessage(SW_BUILD_MSG, [ch.port2]);
} catch (_) { finish(null); }
}


_swAskEnd(slot) {
this._swAskGen[slot]++;
const t = this._swAskTimer[slot];
if (t) { try { clearTimeout(t); } catch (_) { } this._swAskTimer[slot] = 0; }
const p = this._swAskPort[slot];
if (p) { try { p.onmessage = null; p.close(); } catch (_) { } this._swAskPort[slot] = null; }
}


_applyUpdate() {
if (this._swReloading) return;
this._swReloading = true;
const w = this._swWaiting;
let posted = false;
if (w) { try { w.postMessage(SW_SKIP_MSG); posted = true; } catch (_) { posted = false; } }
if (!posted) { this._reload(); return; }
try { setTimeout(() => this._reload(), SW_RELOAD_FALLBACK_MS); } catch (_) { this._reload(); }
}

_syncUpdatePill() {
this._swDirty = false;
const on = this._swUpdate;
if (on === this._swShown) return;
this._swShown = on;
const btn = this._el.btnUpdate;
if (btn) btn.hidden = !on;
const title = this._screens ? this._screens.title : null;
if (title) { try { title.classList.toggle('has-update', on); } catch (_) { } }
}




_swMaybeCheck() {
if (!this._swReg || this._swUpdate || this._swCheckTimer || this._clock - this._swCheckedAt < SW_CHECK_S) return;
this._swCheckedAt = this._clock;


try { this._swCheckTimer = setTimeout(this._onSwCheck, this._swFirstDone ? 0 : SW_FIRST_CHECK_MS); } catch (_) { this._swCheckNow(); }
}

_swCheckNow() {
this._swCheckTimer = 0;
this._swFirstDone = true;
const reg = this._swReg;
if (!reg || this._swUpdate) return;
try { const p = reg.update(); if (p && typeof p.then === 'function') p.then(NOOP, NOOP); } catch (_) { }
}






update(unscaledDt) {
if (!this._el) return;
const dt = unscaledDt > 0 && unscaledDt < 1 ? unscaledDt : 0;
this._clock += dt;
const now = this._clock;



const rnow = this._realNow();
const rdt = this._lastReal > 0 ? clamp(rnow - this._lastReal, 0, REAL_DT_MAX) : dt;
this._lastReal = rnow;

this._inUpdate = true;
if (this._shownWait > 0 && --this._shownWait === 0) this._armPaintMark();

let paused = false, playing = false;
try { const st = this.ctx.state; const cur = st ? st.current : ''; paused = cur === 'paused'; playing = cur === 'playing'; } catch (_) { paused = false; playing = false; }
if (!paused) this._tclock += dt;
const tnow = this._tclock;


if (this._lvScrollPending) { this._lvScrollPending = false; this._scrollLevels(); }
if (this._guideScrollTo) this._scrollGuide();
if (this._ncTagCheck) { this._ncTagCheck = false; this._breakTagline(); }
if (this._focusPending) { const f = this._focusPending; this._focusPending = null; this._focusFirst(f === this._el.app ? null : f); }

const inp = this.ctx.input;
if (inp && inp.tap) { if (this._anN > 0 && playing) this._anchorTap(inp.tap); else this._tapSeq = inp.tap.seq; }
if (this._briefReq && playing) {
this._briefReq = false;
P_BRIEF.brief = this._briefKey;
this.ctx.engine.pause(P_BRIEF);
}

if (this._pendingSet) {
this._flushPendingScreen();
} else if (this._bootHiding) {
this._bootHiding = false;
if (this._screens.boot && !this._bootHold) this._screens.boot.hidden = true;
}
if (this._htmlDirty) this._applyHtmlClasses();
if (this._pendingErr) { const m = this._pendingErr; this._pendingErr = ''; this.showError(m, false); }
if (this._saveDirty) { this._saveDirty = false; this._refreshSaveViews(); }
if (this._hudResetPending) { this._hudResetPending = false; this._applyHudReset(); }

this._updateCoins(rdt);
this._updateFlash(dt);
this._updateVignette(dt);
this._updateTheatre(tnow);

if (this._clockMode === 1 || this._clockReq >= 0) this._updateClock();
if (this._hkProgDirty) this._syncHudProgress();
if (this._hcDirty) this._syncCounter();
if (this._anDirty) this._syncAnchors();
if (this._acDirty) this._syncAction();
if (this._hbReq || this._hbShown) this._updateHudBanner(tnow);
if (this._hlbOn) this._updateHudLabels(tnow);
if (this._dbShown || this._dbReq || this._dbHideReq) this._updateBanner(tnow, paused);
if (this._ncdShown || this._ncdHideReq || this._ncdQ.length > 0) this._updateNewCard(tnow, paused);
if (this._swDirty) this._syncUpdatePill();
this._updateBlink(now);
this._updateFire();


if (this._gpSeen && (this._fireShown || playing)) this._pollGamepadFire();
if (this._plates > 0 || this._platesShown > 0) { this._placeShield(); this._syncShield(); }

this._hudAcc += dt;
if (this._hudAcc >= HUD_PERIOD) {
this._hudAcc -= HUD_PERIOD;
if (this._hudAcc >= HUD_PERIOD) this._hudAcc = 0;
this._updateHudBlock(now);
}

if (this._cmpAnimating && this._current === 'complete') this._updateComplete(rdt);
if (this._confirmArmed && now >= this._confirmUntil) this._disarmReset();
if (this._pq !== null && !this._bootHold) this._prewarmIdle();
this._inUpdate = false;
}




_armPaintMark() {
this._paintArmed = true;
try { setTimeout(this._onPaintMark, 0); } catch (_) { this._onPaintMark(); }
}

_applyHudReset() {
const el = this._el;
if (el.progressLabel) el.progressLabel.textContent = this._runEndless ? fmtMetres(0) : STRINGS.hud.level(this._runLevel);
this._metresShown = 0;

const prog = el.progressLabel ? el.progressLabel.parentNode : null;
if (prog && prog.classList) { try { prog.classList.toggle('endless', this._runEndless); } catch (_) { } }
this._skullShown = !this._runEndless;
if (el.progressSkull) el.progressSkull.hidden = !this._skullShown;

this._hkLabelShown = null; this._hkSegsShown = -1; this._hkEndShown = '';
this._hideBossBar();
this._bossShowPending = false;
if (el.letterbox) el.letterbox.hidden = true;
if (el.letterboxBottom) el.letterboxBottom.hidden = true;
this._lbShown = false;
this._lbOn = false;
if (el.lbCount && !el.lbCount.hidden) el.lbCount.hidden = true;
this._lbDock = false;
this._lbDockN = -1;
if (el.namecard) el.namecard.hidden = true;
this._ncShown = false;
this._hideHintDom();
this._hintHideReq = false;
if (el.flash) { el.flash.style.opacity = this._opa[0]; this._flashOpa = 0; }
if (el.vignette) { el.vignette.style.opacity = this._opa[0]; this._vigOpa = 0; }
if (el.overlayMsg) el.overlayMsg.hidden = true;
this._cancelAnim(this._skullAnim); this._skullAnim = null;
this._platesShown = -1;
this._syncShield();
this._syncPills();
this._hudAcc = HUD_PERIOD;
}

_updateCoins(dt) {
if (this._coinHold) {

const fx = this.ctx.fx;
const air = fx && typeof fx.coinsInFlight === 'number' ? fx.coinsInFlight : 0;
let target = air > 0 ? Math.floor(this._coinTotal - air + 1e-6) : this._coinTotal;
if (target < this._coinTo) target = this._coinTo;
if (target > this._coinTotal) target = this._coinTotal;
this._coinHold = air > 0;
if (target !== this._coinTo) this._tweenCoins(target);
}
if (!this._coinTween) return;
this._coinT += dt;
const k = COIN_TWEEN_S > 0 ? Math.min(1, this._coinT / COIN_TWEEN_S) : 1;
this._coinValue = this._coinFrom + (this._coinTo - this._coinFrom) * ease.outCubic(k);
if (k >= 1) { this._coinValue = this._coinTo; this._coinTween = false; }
this._writeWallet(Math.round(this._coinValue));
}

_updateFlash(dt) {
if (!this._flashOn) return;
const node = this._el.flash;
if (this._flashCssDirty && node) { node.style.background = this._flashCss; this._flashCssDirty = false; }
this._flashT += dt;
const k = Math.min(1, this._flashT / this._flashDur);
const idx = Math.round(this._flashA0 * (1 - k) * OPA_STEPS);
if (idx !== this._flashOpa && node) { this._flashOpa = idx; node.style.opacity = this._opa[idx]; }
if (k >= 1) this._flashOn = false;
}

_updateVignette(dt) {
if (!this._vigOn) return;
const node = this._el.vignette;
if (this._vigCssDirty && node) { node.style.background = this._vigCss; this._vigCssDirty = false; }
this._vigT += dt;
const k = Math.min(1, this._vigT / this._vigDur);
const u = 1 - k;
const idx = Math.round(this._vigA0 * u * u * OPA_STEPS);
if (idx !== this._vigOpa && node) { this._vigOpa = idx; node.style.opacity = this._opa[idx]; }
if (k >= 1) this._vigOn = false;
}


_updateTheatre(now) {
const el = this._el;
if (this._bossShowPending) {
this._bossShowPending = false;
if (el.bnName) el.bnName.textContent = this._bossName;
this._bossPhaseUntil = 0;
if (el.bnPhase && !el.bnPhase.hidden) el.bnPhase.hidden = true;
if (el.bossbar) {
el.bossbar.hidden = false;
try { el.bossbar.classList.remove('shielded', 'phase2', 'phase3', 'phase-flash'); } catch (_) { }
this._animate(el.bossbar, KF_SLIDE_DOWN, T_BOSS_IN);
}

if (el.hud) { try { el.hud.classList.add('boss-on'); } catch (_) { } }
this._puPosDirty = true;
this._bossOn = true;
this._bossIdx = -1;
this._bossColor = '';
this._bossDirty = true;
this._hudAcc = HUD_PERIOD;
}
if (this._bossOn && this._bossHideAt > 0 && now >= this._bossHideAt) this._hideBossBar();

if (this._bossPhaseReq && this._bossOn) {
this._bossPhaseReq = false;
if (el.bnPhase) { el.bnPhase.textContent = this._bossPhaseLabel; el.bnPhase.hidden = false; }
if (el.bossbar) { try { el.bossbar.classList.add('phase-flash'); } catch (_) { } }
this._bossPhaseUntil = now + PHASE_LABEL_S;
}
if (this._bossPhaseUntil > 0 && now >= this._bossPhaseUntil) {
this._bossPhaseUntil = 0;
if (el.bnPhase) el.bnPhase.hidden = true;
if (el.bossbar) { try { el.bossbar.classList.remove('phase-flash'); } catch (_) { } }
}

if (this._lbOn !== this._lbShown) {
this._lbShown = this._lbOn;
if (el.letterbox) el.letterbox.hidden = !this._lbOn;
if (el.letterboxBottom) el.letterboxBottom.hidden = !this._lbOn;
if (this._lbOn) {
this._animate(el.letterbox, KF_LB_TOP, T_LETTERBOX);
this._animate(el.letterboxBottom, KF_LB_BOTTOM, T_LETTERBOX);
}
}



const rnd = this.ctx.render;
const dock = this._lbShown && !!rnd && rnd.dollying === true;
if (dock !== this._lbDock) {
this._lbDock = dock;
if (el.lbCount) el.lbCount.hidden = !dock;
this._lbDockN = -1;
}
if (dock && el.lbCount) {
const sq = this.ctx.squad;
const n = sq ? sq.count | 0 : 0;
if (n !== this._lbDockN) { this._lbDockN = n; el.lbCount.textContent = STRINGS.boss.squad(n); }
}

if (this._ncPending) {
this._ncPending = false;
this._fillNameCard();
if (el.namecard) { el.namecard.hidden = false; this._animate(el.namecard, KF_POP_IN, T_NAMECARD); }
this._ncShown = true;
this._ncUntil = now + this._nameCardSeconds();
}
if (this._ncShown && now >= this._ncUntil) {
this._ncShown = false;
if (el.namecard) el.namecard.hidden = true;
}

if (this._hintHideReq) { this._hintHideReq = false; if (this._hintShown) this._hideHintDom(); }

while (this._hqLen > 0 && now - this._hqAt[0] > HINT_QUEUE_AGE_S) this._hintQueueRemove(0);
if (this._hintShown) {
const input = this.ctx.input;
const on = now - this._hintAt;



if (!this._hintMarked && on >= HINT_MARK_S) { this._hintMarked = true; if (this._attended()) this._markHint(this._hintId); }


const yieldAt = this._hintHold > HINT_MIN_S ? this._hintHold : HINT_MIN_S;
if (now >= this._hintUntil || (this._hintId === 'steer' && input && input.hasSteered)
|| (this._hqLen > 0 && !this._hintPri && on >= yieldAt && now - this._hqAt[0] <= HINT_QUEUE_AGE_S)) this._hideHintDom();
}
if (!this._hintShown && this._hqLen > 0 && this._current === null) this._nextHint(now);
}



_nextHint(now) {
const input = this.ctx.input;
while (this._hqLen > 0) {
const id = this._hqId[0], text = this._hqText[0], at = this._hqAt[0];
const hold = this._hqHold[0], key = this._hqKey[0], pri = this._hqPri[0] === 1, ev = this._hqEv[0], back = this._hqBack[0] === 1;
this._hintQueueRemove(0);
if (now - at > HINT_QUEUE_AGE_S) continue;
if (id === 'steer' && input && input.hasSteered) { this._markHint(id); continue; }



if (key !== null && hold > 0 && !back && hold - (now - at) < HINT_MIN_S) continue;
this._showHintDom(id, text, now, hold, key, pri, ev, back);
return;
}
}


_hintQueueClear(hide) {
for (let i = 0; i < this._hqLen; i++) { this._hqId[i] = ''; this._hqText[i] = ''; this._hqKey[i] = null; this._hqPri[i] = 0; this._hqEv[i] = -1; this._hqBack[i] = 0; }
this._hqLen = 0;
if (hide) { this._hintHideReq = true; this._hintCut = false; }
}

_markHint(id) {
const save = this.ctx.save;
if (!id || !save || typeof save.markHint !== 'function') return;
try { save.markHint(id); } catch (_) { }
}



_attended() {
const e = this.ctx.engine;
return !e || typeof e.inputIdleS !== 'function' || e.inputIdleS() <= HINT_IDLE_S;
}


_realNow() {
try {
if (typeof performance !== 'undefined' && performance && typeof performance.now === 'function') return performance.now() / 1000;
} catch (_) { }
return this._clock;
}






_projectLabel() {
const fx = this.ctx.fx;
const render = this.ctx.render;
const L = fx ? fx.label : null;
const cam = render ? render.camera : null;
if (!L || !L.hasPos || !cam || !cam.matrixWorldInverse || !cam.projectionMatrix) return false;
const mesh = fx.labelMesh;
if (mesh && mesh.count === 0) return false;
const W = this._appW, H = this._appH;
if (!(W > 0 && H > 0)) return false;
const v = cam.matrixWorldInverse.elements, p = cam.projectionMatrix.elements;
const x = L.x, y = L.y, z = L.z;
const vx = v[0] * x + v[4] * y + v[8] * z + v[12];
const vy = v[1] * x + v[5] * y + v[9] * z + v[13];
const vz = v[2] * x + v[6] * y + v[10] * z + v[14];
const cw = p[3] * vx + p[7] * vy + p[11] * vz + p[15];
if (!(cw > 1e-4)) return false;
const cx = (p[0] * vx + p[4] * vy + p[8] * vz + p[12]) / cw;
const cy = (p[1] * vx + p[5] * vy + p[9] * vz + p[13]) / cw;
if (!(cx === cx && cy === cy)) return false;
this._lx = (cx + 1) * 0.5 * W;
this._ly = (1 - cy) * 0.5 * H;
const n = L.nDigits > 0 ? L.nDigits : 1;
this._lhw = n * LABEL_ADV * LABEL_PX * 0.5;
this._lhh = LABEL_PX * 0.5;
return true;
}





_labelOnScreen() {
const H = this._appH;
const bar = this._lbShown ? H * LETTERBOX_PCT * 0.01 : 0;
return this._ly + this._lhh > bar && this._ly - this._lhh < H - bar;
}








_placeHint() {
const hint = this._el ? this._el.hint : null;
if (!hint || !this._hintShown || !this._shiftStr) return;
let k = 0;
if (this._hintBoxOk && this._projectLabel()) {
const m = HINT_LABEL_MARGIN;
const L = this._hintBL, T = this._hintBT, W = this._hintBW, H = this._hintBH;
const lt = this._ly - this._lhh - m, lb = this._ly + this._lhh + m;
const ll = this._lx - this._lhw - m, lr = this._lx + this._lhw + m;
if (T < lb && T + H > lt && L < lr && L + W > ll) {
const toLeft = ll - (L + W);
const toRight = lr - L;
const okL = L + toLeft >= this._hintEdgeL;
const okR = L + W + toRight <= this._appW - this._hintEdgeR;
let s = 0;
if (okL && okR) s = -toLeft < toRight ? toLeft : toRight;
else if (okL) s = toLeft;
else if (okR) s = toRight;
else if (this._hintEdgeL + this._hintEdgeR > EDGE_PX[3] + EDGE_PX[1]) {
const roomL = this._hintEdgeL - L, roomR = this._appW - this._hintEdgeR - L - W;
s = -roomL > roomR ? roomL : roomR;
}
k = clamp(Math.round(s / SHIFT_STEP_PX), -SHIFT_STEPS, SHIFT_STEPS);
}
}
if (k === this._hintShift) return;
this._hintShift = k;
hint.style.translate = k === 0 ? '' : this._shiftStr[k + SHIFT_STEPS];
}







_placeShield() {
const sh = this._el ? this._el.shield : null;
if (!sh || !this._px) return;


const rnd = this.ctx.render;
this._shieldAnchorOk = this._plates > 0 && this._hudVisible && !(rnd && rnd.dollying === true) && this._projectLabel() && this._labelOnScreen();
if (!this._shieldAnchorOk) return;
if (!(this._shieldW > 0)) {
if (sh.hidden) sh.hidden = false;
if (this._ro) {

if (!this._shieldWaiting) { this._shieldWaiting = true; sh.style.visibility = 'hidden'; }
return;
}
this._shieldW = sh.offsetWidth;
this._shieldH = sh.offsetHeight;
if (!(this._shieldW > 0)) { this._shieldAnchorOk = false; return; }
}
if (this._shieldWaiting) { this._shieldWaiting = false; sh.style.visibility = ''; }
const W = this._appW, H = this._appH;
let x = this._lx + this._lhw + SHIELD_GAP_PX;
let y = this._ly - this._shieldH * 0.5;

if (x > W - EDGE_PX[1] - this._shieldW) {
const left = this._lx - this._lhw - SHIELD_GAP_PX - this._shieldW;
if (left >= EDGE_PX[3]) x = left;
}
x = clamp(x, EDGE_PX[3], Math.max(EDGE_PX[3], W - EDGE_PX[1] - this._shieldW));
y = clamp(y, EDGE_PX[0], Math.max(EDGE_PX[0], H - EDGE_PX[2] - this._shieldH));
const xi = clamp(Math.round(x), 0, PX_STEPS - 1), yi = clamp(Math.round(y), 0, PX_STEPS - 1);
if (xi !== this._shieldX) { this._shieldX = xi; sh.style.left = this._px[xi]; this._puPosOk[MAX_PILLS] = 0; }
if (yi !== this._shieldY) { this._shieldY = yi; sh.style.top = this._px[yi]; this._puPosOk[MAX_PILLS] = 0; }
}





_showHintDom(id, text, now, hold, key, pri, ev, back) {
const el = this._el;
this._hintId = id;
this._hintText = text;
const hand = HINT_HAND_IDS[id] === true;
if (el.hintText) el.hintText.textContent = text;
if (el.hintHand) el.hintHand.hidden = !hand;
this._hintShown = true;
this._hintAt = now;
this._hintHold = hold > 0 ? hold : 0;
this._hintKey = key === undefined ? null : key;
this._hintPri = !!pri;
this._hintEv = ev >= 0 ? ev : -1;
this._hintMarked = false;
this._hintCut = false;

const words = typeof text === 'string' ? text.split(HINT_WORD_RE).length : 0;
let dur = Math.min(HINT_MAX_S, Math.max(HINT_S, HINT_BASE_S + HINT_WORD_S * words));
if (this._hintHold > dur) dur = Math.min(HINT_HOLD_MAX_S, this._hintHold);
this._hintUntil = now + dur;
this._hintBoxOk = false;
if (el.hint) {
if (this._hintShift !== 0) { this._hintShift = 0; el.hint.style.translate = ''; }

const tone = HINT_TONE[id] || (id.indexOf('dodge.') === 0 || (id.indexOf('boss.') === 0 && id !== 'boss') ? 'warn' : 'info');
if (tone !== this._hintTone) { this._hintTone = tone; el.hint.setAttribute('data-tone', tone); }
el.hint.hidden = false;
this._animate(el.hint, KF_POP_IN, T_NAMECARD);
}
this._cancelAnim(this._handAnim);
this._handAnim = !hand ? null : this._animate(el.hintHand, KF_HAND, T_HAND);

const audio = this.ctx.audio;
if (!back && audio && typeof audio.play === 'function') { try { audio.play('ui_tap'); } catch (_) { } }

this._pulseGates(this._hintEv, dur);

this._lessonSlowmo(id);
}

_hideHintDom() {
const id = this._hintId;


if (this._hintCut && !this._hintMarked && id) {
let lead = 0;
while (lead < this._hqLen && this._hqPri[lead] === 1) lead++;
if (this._hqLen >= this._hqId.length) this._hintQueueRemove(this._hqLen - 1);
HINT_BACK_OPTS.hold = this._hintHold; HINT_BACK_OPTS.until = this._hintKey; HINT_BACK_OPTS.event = this._hintEv;
this._hintQueueInsert(Math.min(lead, this._hqLen), id, this._hintText, HINT_BACK_OPTS, false, true);
} else if (!this._hintMarked && id === 'steer') {
const input = this.ctx.input;
if (input && input.hasSteered) { this._hintMarked = true; this._markHint(id); }
}
if (this._hintEv >= 0) this._pulseGates(this._hintEv, 0);


if (this._hintPri) {
const held = this._tclock - this._hintAt;
if (held > 0) for (let i = 0; i < this._hqLen; i++) if (this._hqPri[i] !== 1) this._hqAt[i] += held;
}
this._hintShown = false;
this._hintCut = false;
this._hintKey = null;
this._hintEv = -1;
this._hintBoxOk = false;
this._cancelAnim(this._handAnim);
this._handAnim = null;
if (this._el.hint) this._el.hint.hidden = true;
}



_pulseGates(eventId, seconds) {
if (!(eventId >= 0)) return;
const gates = this.ctx.gates;
if (gates) { try { gates.pulseEvent(eventId, seconds); } catch (_) { } }
}



_lessonSlowmo(id) {
if (LESSON_SLOWMO[id] !== true || this._slowedRun.indexOf(id) !== -1) return;
const S = JUICE.slowmo ? JUICE.slowmo.lesson : null;
const save = this.ctx.save, fx = this.ctx.fx, st = this.ctx.state;
if (!S || !fx || typeof fx.slowmo !== 'function' || (save && typeof save.hintDone === 'function' && save.hintDone(id))) return;
if (!st || typeof st.is !== 'function' || !st.is('playing')) return;
this._slowedRun.push(id);
try { fx.slowmo(S[0], S[1]); } catch (_) { }
}

_hideBossBar() {
this._bossOn = false;
this._bossHideAt = 0;
this._bossPhaseReq = false;
this._bossPhaseUntil = 0;
if (this._el.bnPhase && !this._el.bnPhase.hidden) this._el.bnPhase.hidden = true;
if (this._el.bossbar) { try { this._el.bossbar.classList.remove('phase-flash'); } catch (_) { } }
this._cancelAnim(this._bossRage);
this._bossRage = null;
this._setClock(0);
if (this._el.bossbar) this._el.bossbar.hidden = true;
if (this._el.hud) { try { this._el.hud.classList.remove('boss-on'); } catch (_) { } }
this._puPosDirty = true;
}


_updateBlink(now) {
const els = this._puEls;
for (let i = 0; i < this._puCount; i++) {
const left = this._puLeft[i];
let idx = OPA_STEPS;
if (left > 0 && left <= BLINK_LAST && (Math.floor(now * BLINK_HZ * 2) & 1) === 1) idx = BLINK_DIM_IDX;
if (idx !== this._puOpa[i]) { this._puOpa[i] = idx; els[i].root.style.opacity = this._opa[idx]; }
}
}


_updateHudBlock(now) {
const el = this._el;
const pct = this._pct;
if (this._progDirty) {
this._progDirty = false;

const f = this._hkSegs > 0 ? this._hkFilled / this._hkSegs : this._progFrac;
const idx = Math.round(clamp(Number.isFinite(f) ? f : 0, 0, 1) * PCT_STEPS);
if (idx !== this._progIdx) {
this._progIdx = idx;
if (el.progressFill) el.progressFill.style.transform = this._txFill[idx];
if (el.progressSquad) el.progressSquad.style.transform = this._txPct[idx];
}
if (this._runEndless) {

const D = Math.max(1, Math.round((Number.isFinite(this._progLen) ? this._progLen : 0) / ENDLESS_CHUNK));
const skull = D % MINI_EVERY === 0;
if (skull !== this._skullShown) { this._skullShown = skull; if (el.progressSkull) el.progressSkull.hidden = !skull; }
const m = Math.max(0, Math.floor(Number.isFinite(this._progDist) ? this._progDist : 0));
if (m !== this._metresShown) { this._metresShown = m; if (el.progressLabel) el.progressLabel.textContent = fmtMetres(m); }
}
}
if (this._ticksDirty) {
this._ticksDirty = false;
const ticks = this._tickEls;
for (let i = 0; i < MAX_TICKS; i++) {
const t = ticks[i];
const on = i < this._tickCount;
if (on) t.style.left = pct[Math.round(this._tickFrac[i] * PCT_STEPS)];
if (t.hidden === on) t.hidden = !on;
}
}
if (this._skullDirty) {
this._skullDirty = false;
const skull = el.progressSkull;
if (skull) {
try { skull.classList.toggle('pulse', this._skullPulse); } catch (_) { }
this._cancelAnim(this._skullAnim);
this._skullAnim = this._skullPulse ? this._animate(skull, KF_PULSE, T_PULSE) : null;
}
}
this._syncPills();
this._updatePillTimes(now);
this._syncShield();
if (this._hintShown) this._placeHint();
if (this._bossOn && this._bossDirty) {
this._bossDirty = false;
const frac = clamp(Number.isFinite(this._bossFrac) ? this._bossFrac : 0, 0, 1);
const idx = Math.round(frac * PCT_STEPS);
if (idx !== this._bossIdx && el.bossFill) { this._bossIdx = idx; el.bossFill.style.transform = this._txFill[idx]; }
const C = this._bossColors;
const shielded = this._bossShieldUp;


const phase = this._bossTwins ? (frac <= BOSS_P3 + 1e-6 ? 3 : (frac <= BOSS_P2 + 1e-6 ? 2 : 1)) : this._bossPhase;
const col = shielded ? C.shield : (phase >= 3 ? C.p3 : (phase === 2 ? C.p2 : C.base));
if (col !== this._bossColor) {
this._bossColor = col;
if (el.bossFill) el.bossFill.style.background = col;
if (el.bossbar) {
try {
el.bossbar.classList.toggle('shielded', shielded);
el.bossbar.classList.toggle('phase2', phase === 2);
el.bossbar.classList.toggle('phase3', phase >= 3);
} catch (_) { }
}
const rage = phase >= 3 && !shielded;
if (rage && !this._bossRage) this._bossRage = this._animate(el.bossFill, KF_BOSS_RAGE, T_RAGE);
else if (!rage && this._bossRage) { this._cancelAnim(this._bossRage); this._bossRage = null; }
}
}
}


_syncPills() {
const els = this._puEls;
if (!els) return;
for (let i = 0; i < MAX_PILLS; i++) {
const e = els[i];
if (i >= this._puCount) {
if (!e.root.hidden) { e.root.hidden = true; this._puPosDirty = true; }
this._puShownId[i] = '';
continue;
}
const id = this._puId[i];
if (this._puShownId[i] !== id) {
this._puShownId[i] = id;
e.root.dataset.id = id;
this._applyIcon(e.icon, this._iconUrl(this._puIcon[i] || id));
this._puRings[i] = this._ringStrings(id, this._puColor[i]);
this._puRing[i] = -1;
this._puSec[i] = -1;
this._puOpa[i] = -1;
if (e.root.hidden) e.root.hidden = false;
this._puPosDirty = true;
}
if (this._puFlash[i]) {
this._puFlash[i] = 0;
this._animate(e.root, KF_POP_IN, T_NAMECARD);
}
}

const puOn = this._puCount > 0;
if (puOn !== this._puOn) {
this._puOn = puOn;
const hud = this._el.hud;
if (hud) { try { hud.classList.toggle('pu-on', puOn); } catch (_) { } }
}
}


_updatePillTimes(now) {
const weapons = this.ctx.weapons;
const els = this._puEls;
for (let i = 0; i < this._puCount; i++) {
const id = this._puId[i];
let left = -1;
if (weapons) {
try {
if (isWeaponId(id)) { if (weapons.weapon === id) left = weapons.weaponTimeLeft; }
else { const g = weapons.gear; if (g) { const v = g[id]; if (typeof v === 'number') left = v; } }
} catch (_) { left = -1; }
}
if (!(left >= 0) || !Number.isFinite(left)) left = Math.max(0, this._puDur[i] - ((this._puHud[i] ? this._tclock : now) - this._puStart[i]));
if (left <= 0) { this._pillRemoveAt(i); i--; continue; }
this._puLeft[i] = left;
const e = els[i];
const dur = this._puDur[i];
const r = Math.round(clamp(dur > 0 ? left / dur : 0, 0, 1) * RING_STEPS);
if (r !== this._puRing[i]) {
this._puRing[i] = r;
const rings = this._puRings[i];
if (rings) e.ring.style.background = rings[r];
}
const s = Math.min(SECONDS_TABLE - 1, Math.ceil(left));
if (s !== this._puSec[i]) { this._puSec[i] = s; e.time.textContent = this._secs[s]; }
}
if (this._puCount < MAX_PILLS) this._syncPills();
}

_syncShield() {
const p = this._plates;
const el = this._el;
if (p !== this._platesShown) {
this._platesShown = p;
if (p > 0 && el.shieldValue) { el.shieldValue.textContent = STRINGS.hud.shield(p); if (!this._ro) this._shieldW = 0; }
}
if (el.shield) {
const hide = p <= 0 || !this._shieldAnchorOk;
if (el.shield.hidden !== hide) { el.shield.hidden = hide; this._puPosDirty = true; }
}
}





_saveData() {
const save = this.ctx.save;
try { return save && save.data ? save.data : null; } catch (_) { return null; }
}

_highestUnlocked() {
const d = this._saveData();
return d ? Math.max(1, d.highestUnlocked | 0) : 1;
}

_fillTitle() {
const el = this._el;
const d = this._saveData();
const coins = d ? d.coins : 0;
this._walletSync(coins, false);
const hl = this._highestUnlocked();
const rec = d && d.levels ? d.levels[hl] : null;
const stars = rec ? rec.stars | 0 : 0;
if (el.titleCaption) {

const tk = levelTypeOf(hl, null, this._typesOn).key;
el.titleCaption.textContent = STRINGS.title.caption(hl, stars, starNeed(eTargetOf(hl, null, this._typesOn), 3, hl, starThreeOf(hl, tk)));


const td = el.titleDistrict;
if (td) {
const dist = districtForLevel(hl);
if (td.textContent !== dist.label) td.textContent = dist.label;
try { td.style.setProperty('--d-accent', hexCss(dist.accent)); } catch (_) { }
el.titleCaption.appendChild(td);
}
const save = this.ctx.save;
let vol = storage.volatile;
try { vol = vol || !!(save && save.volatile); } catch (_) { }
if (vol && !this._volatileShown && this._doc) {
this._volatileShown = true;
el.titleCaption.appendChild(this._doc.createElement('br'));
const warn = this._doc.createElement('span');
warn.className = 'caption-warn';
warn.textContent = STRINGS.volatileSave;
el.titleCaption.appendChild(warn);
}
}
if (el.btnEndless) el.btnEndless.hidden = !(hl > LEVELS.endlessUnlock);
if (el.btnHard) el.btnHard.hidden = !this.ctx.save.hardOpen(hl);
this._paintStartBadge(el.btnPlay, el.playType, hl, STRINGS.types.aria.play);
this._syncShopBadges();
this._syncGuideBadge();
if (el.btnFullscreen) el.btnFullscreen.hidden = !this._fsAvailable;

const tscr = this._screens ? this._screens.title : null;
if (tscr) { try { tscr.classList.toggle('has-fs', this._fsAvailable); } catch (_) { } }
this._syncFullscreenButton();
if (el.version) el.version.textContent = STRINGS.title.version(this.ctx.version || '');
this._swMaybeCheck();
}








_fillLevels(show) {
const grid = this._el.levelGrid;
if (!grid) return;
this._buildLevelGrid(grid);
if (!this._lvTiles) return;
const d = this._saveData();
const hl = this._highestUnlocked();
const tiles = this._lvTiles;
const base = LEVELS.count;
let rings = 0;
const hb = this._el.btnHardMode, hon = this._hardUnlocked();
this._hardMode = this._hardMode && hon;
hb.hidden = !hon;
hb.setAttribute('aria-pressed', this._hardMode);
let hn = 0, hi = 0;
if (this._hardMode) for (const n in d.levels) { const mk = this._markOf(+n); if (mk) { hn++; if (mk.iron) hi++; } }
hb.lastChild.textContent = this._hardMode ? STRINGS.hard.view(hn, hi) : 'HARD';
grid.classList.toggle('hard-on', this._hardMode);
for (let i = 0; i < base; i++) if (this._setTile(tiles[i], i + 1, hl, d)) rings++;
const from = Math.max(base + 1, hl - LEVEL_WINDOW + 1);
for (let i = 0; i < LEVEL_WINDOW; i++) {
const t = tiles[base + i];
const n = from + i;
const on = n <= hl;
if (on && this._setTile(t, n, hl, d)) rings++;
if (t.btn.hidden === on) t.btn.hidden = !on;
}
this._syncLegend2(rings > 0);
const e = this._lvEndless;
if (e) {
const endlessOn = hl > LEVELS.endlessUnlock;
const cls = endlessOn ? 'tile endless' : 'tile endless locked';
if (e.btn.className !== cls) e.btn.className = cls;
e.btn.disabled = !endlessOn;
e.btn.setAttribute('aria-label', STRINGS.levels.endless + (endlessOn ? '' : STRINGS.common.separator + STRINGS.levels.locked));
const best = d && d.endless ? d.endless.bestScore | 0 : 0;
const txt = endlessOn && best > 0 ? STRINGS.endless.best(fmtCompact(best)) : '';
if (e.stars.textContent !== txt) e.stars.textContent = txt;
}
if (show) this._lvScrollPending = true;
}


_typeOn(key) {
const on = this._typesOn;
return on ? !!on[key] : LEVEL_TYPES[key].enabled;
}


_syncLegend2(ring) {
const lg = this._el.levelsLegend2;
if (!lg) return;
const it = lg.children;
let any = false;
for (let i = 0; i < 4; i++) { const on = this._typeOn(LEGEND2_KEYS[i]); it[i].hidden = !on; any = any || on; }
it[4].hidden = !ring;
lg.hidden = !any;
}

_buildLevelGrid(grid) {
if (this._lvTiles || !this._doc) return;
const doc = this._doc;
const tiles = [];
grid.textContent = '';
const mk = () => {
const btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'tile';
const num = doc.createElement('span'); num.className = 'tile-num';
const stars = doc.createElement('span'); stars.className = 'tile-stars'; stars.setAttribute('aria-hidden', 'true');
const on = doc.createElement('span'); on.className = 'on';
const off = doc.createElement('span'); off.className = 'off';
stars.appendChild(on); stars.appendChild(off);

const skull = doc.createElement('span'); skull.className = 'skull'; skull.setAttribute('aria-hidden', 'true'); skull.hidden = true;

const band = doc.createElement('span'); band.className = 'tile-band'; band.setAttribute('aria-hidden', 'true');
const tt = doc.createElement('span'); tt.dataset.keep = 'tile-type'; tt.className = 'tile-type'; tt.setAttribute('aria-hidden', 'true'); tt.hidden = true;
const hm = doc.createElement('span'); hm.className = 'tile-hard'; hm.setAttribute('aria-hidden', 'true'); hm.hidden = true;
btn.appendChild(band); btn.appendChild(num); btn.appendChild(stars); btn.appendChild(skull); btn.appendChild(tt); btn.appendChild(hm);
grid.appendChild(btn);
return { btn, num, stars, on, off, skull, tt, hm, n: 0, key: '', dname: '' };
};
for (let n = 1; n <= LEVELS.count; n++) {
tiles.push(mk());
if (n === LEVELS.endlessUnlock) {
const btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'tile endless locked'; btn.dataset.endless = '1';
const num = doc.createElement('span'); num.className = 'tile-num'; num.textContent = STRINGS.levels.endless;
const stars = doc.createElement('span'); stars.className = 'tile-stars'; stars.setAttribute('aria-hidden', 'true');
btn.appendChild(num); btn.appendChild(stars);
grid.appendChild(btn);
this._lvEndless = { btn, num, stars };
}
}
for (let i = 0; i < LEVEL_WINDOW; i++) { const t = mk(); t.btn.hidden = true; tiles.push(t); }
this._lvTiles = tiles;
this._observeList(grid);
}



_setTile(t, n, hl, d) {
const locked = n > hl;
const current = n === hl;
const rec = d && d.levels ? d.levels[n] : null;
const stars = rec ? clamp(rec.stars | 0, 0, 3) : 0;
const milestone = isFinale(n);
const blank = locked || (current && !rec);
const type = levelTypeOf(n, null, this._typesOn);
const tkey = type.key;
const bl = isBlackout(n, type);
const retype = !!rec && (rec.clears | 0) > 0 && (typeof rec.t === 'string' && rec.t ? rec.t : 'standard') !== tkey
&& LEVEL_TYPES.retypeRewardSkip.indexOf(n) === -1;
const mk = rec ? this._markOf(n) : null, hx = this._hardMode && !locked && !this.ctx.save.hardOpen(n);
const key = n + (locked ? 'L' : '') + (current ? 'C' : '') + (blank ? 'b' : stars) + tkey + (bl ? 'B' : '') + (retype ? 'R' : '')
+ (mk ? 'h' + mk.k + (mk.iron ? 'I' : '') : '') + (hx ? 'X' : '');
if (t.key === key) return retype;
t.key = key;
if (t.n !== n) {
t.n = n;
t.btn.dataset.level = String(n);
t.num.textContent = STRINGS.levels.tile(n);
t.skull.hidden = !milestone;


const dist = districtForLevel(n);
t.dname = dist.name;
t.btn.dataset.district = dist.id;
try {
t.btn.style.setProperty('--d-accent', hexCss(dist.accent));
t.btn.style.setProperty('--d-tint', rgbaCss(dist.accent, TILE_TINT_ALPHA));
} catch (_) { }
}
let cls = 'tile';
if (locked) cls += ' locked';
if (current) cls += ' current';
if (milestone) cls += ' milestone';
if ((n - 1) % TILE_BAND_LEVELS === 0) cls += ' band-start';
if (type.night) cls += ' night';
if (retype) cls += ' retype';
if (hx) cls += ' nohard';
if (t.btn.className !== cls) t.btn.className = cls;
t.hm.hidden = !mk;
if (mk) { t.hm.className = mk.iron ? 'tile-hard iron' : 'tile-hard'; t.hm.textContent = mk.k; }
paintBadge(t.tt, tkey, bl);
if (retype) t.btn.style.setProperty('--tt-color', hexCss(LEVEL_TYPES[tkey].color));
t.btn.disabled = locked || hx;
if (current) t.btn.setAttribute('aria-current', 'true'); else t.btn.removeAttribute('aria-current');
const sep = STRINGS.common.separator;
const dsuffix = t.dname ? sep + t.dname : '';

const tname = tkey !== 'standard' ? typeName(tkey, bl) : '';
t.btn.setAttribute('aria-label', (locked ? STRINGS.aria.level(n) + sep + STRINGS.levels.locked
: (milestone ? STRINGS.aria.level(n) + sep + STRINGS.levels.finale : STRINGS.aria.level(n)))
+ (tname ? sep + tname : '') + (retype ? sep + STRINGS.types.aria.retype : '') + (mk ? sep + 'HARD ' + mk.k + (mk.iron ? ' IRON' : '') : '') + dsuffix);
const star = STRINGS.common.star;
t.on.textContent = blank ? '' : star.repeat(stars);
t.off.textContent = blank ? '' : star.repeat(3 - stars);
return retype;
}



_scrollLevels() {
const grid = this._el.levelGrid;
if (!grid || this._current !== 'levels') return;
try {
const cur = grid.querySelector('.current');
if (cur && grid.scrollHeight > grid.clientHeight) grid.scrollTop = Math.max(0, cur.offsetTop - grid.offsetTop - grid.clientHeight / 2 + cur.offsetHeight / 2);
} catch (_) { }
}



_hardUnlocked() { const d = this._saveData(), r = d && d.levels[HARD.unlock]; return !!r && r.stars > 0; }


_hardAll(n) { return HARD.noBoss.indexOf(levelTypeOf(n, null, this._typesOn).base) >= 0 ? 7 : 15; }


_markOf(n) {
const save = this.ctx.save, h = save.hardOf(n), all = this._hardAll(n);
return h && { k: save.markOf(h.m), iron: h.s === 3 && (h.m & all) === all, h };
}

_openHard(n) {
this._hardL = n;
this._hardMods = this.ctx.save.settings.hardMods;
this.showScreen('hard');
}

_toggleMod(i) {
if (!(this._hardAll(this._hardL) & (1 << i))) return;
this._hardMods ^= 1 << i;
if (this._hardMods) this.ctx.save.setSetting('hardMods', this._hardMods);
this._fillHard();
}


_fillHard() {
const el = this._el, n = this._hardL, all = this._hardAll(n), m = this._hardMods & all, mk = this._markOf(n), c = el.hardChips.children;
el.hardKicker.textContent = STRINGS.hud.level(n);
el.hardMark.lastChild.textContent = STRINGS.hard.pay(this.ctx.save.markOf(m), hardPay(m));
const base = levelTypeOf(n, null, this._typesOn).base;

const line = [STRINGS.hard.glass(base), STRINGS.hard.tight, STRINGS.hard.thick(Math.round((hardHp(n, base) - 1) * 100)), STRINGS.hard.fuse];
for (let i = 0; i < c.length; i++) {
const ok = (all >> i) & 1, on = ok && (m >> i) & 1;
c[i].children[1].textContent = HARD.mods[i]; c[i].lastChild.textContent = line[i];
c[i].disabled = !ok;
c[i].setAttribute('aria-pressed', !!on);
c[i].classList.toggle('on', !!on);
}
el.hardBest.hidden = !mk;
if (mk) { el.hardBest.classList.toggle('iron', mk.iron); el.hardBest.lastChild.textContent = mk.k + ' ' + HARD.mods.filter((_, i) => (mk.h.m >> i) & 1).join(' ') + ' ' + STRINGS.common.star.repeat(mk.h.s); }
el.btnHardGo.disabled = !m;
}

_fillShop() {
const d = this._saveData();
const coins = d ? d.coins : 0;
this._walletSync(coins, false);
if (!this._cardIconsDone) {
this._cardIconsDone = true;
for (let i = 0; i < UPGRADE_IDS.length; i++) this._drawCardIcon(UPGRADE_IDS[i]);
}
this._refreshCards(coins);
}



_drawCardIcon(id) {
const c = this._cards ? this._cards[id] : null;
if (!c || c.iconDone) return;
c.iconDone = true;
const draw = CARD_ICON_DRAW[id];
const url = draw ? drawIcon(CARD_ICON_PX, draw) : '';
if (url) this._applyIcon(c.icon, 'url("' + url + '")');
}

_refreshCards(coins) {
const d = this._saveData();
const income = d ? d.lastRunIncome | 0 : 0;
let estimates = false;

const legend = income > 0 ? STRINGS.shop.note(fmtCoins(income)) : '';
for (let i = 0; i < UPGRADE_IDS.length; i++) if (this._refreshCard(UPGRADE_IDS[i], d, coins, income, legend)) estimates = true;
const note = estimates ? legend : (d && UPGRADE_IDS.every((id) => d.upgrades[id] >= UPGRADES[id].ranks) ? STRINGS.hard.shop : '');
if (note !== this._shopNoteText) {
this._shopNoteText = note;
if (this._el.shopNote) this._el.shopNote.textContent = note;
}
}







_syncShopBadges() {
const d = this._saveData();
const coins = d ? d.coins : 0;
let any = false;
for (let i = 0; i < UPGRADE_IDS.length && !any; i++) {
const id = UPGRADE_IDS[i];
const u = UPGRADES[id];
const rank = clamp(d && d.upgrades ? d.upgrades[id] | 0 : 0, 0, u.ranks);
if (rank < u.ranks && coins >= upgradeCost(id, rank + 1)) any = true;
}
if (any === this._shopBadge) return;
this._shopBadge = any;
const el = this._el;
this._badgeButton(el.btnShop, any);
this._badgeButton(el.btnCompleteShop, any);
this._badgeButton(el.btnGameoverShop, any);
}

_badgeButton(btn, on) {
if (!btn) return;
try { btn.classList.toggle('has-upgrade', on); } catch (_) { }
if (on) btn.setAttribute('aria-label', (btn.textContent || STRINGS.title.shop) + STRINGS.common.separator + (STRINGS.shop.available || ''));
else btn.removeAttribute('aria-label');
}



_refreshCard(id, d, coins, income, legend) {
const c = this._cards ? this._cards[id] : null;
if (!c) return false;
const u = UPGRADES[id];
const rank = clamp(d && d.upgrades ? d.upgrades[id] | 0 : 0, 0, u.ranks);
for (let k = 0; k < c.pips.length; k++) {
try { c.pips[k].classList.toggle('on', k < rank); } catch (_) { }
}
c.pipsHost.setAttribute('aria-label', STRINGS.shop.rank(rank, u.ranks));
const cur = u.effect(rank);
const maxed = rank >= u.ranks;
try { c.card.classList.toggle('maxed', maxed); } catch (_) { }
if (maxed) {
c.effect.textContent = u.fmt(cur);
c.price.textContent = STRINGS.shop.max;
c.bIcon.hidden = true;
c.buy.disabled = true;
c.buy.removeAttribute('aria-disabled');
try { c.buy.classList.remove('cant'); c.buy.classList.add('max'); } catch (_) { }
c.buy.setAttribute('aria-label', u.name + STRINGS.common.separator + STRINGS.shop.max);

c.estimate.textContent = STRINGS.shop.maxed;
c.estimate.hidden = false;
this._estimateTip(c, '');
if (c.then) c.then.textContent = '';
return false;
}
const cost = upgradeCost(id, rank + 1);
const afford = coins >= cost;

c.effect.textContent = typeof u.fmtDelta === 'function' ? u.fmtDelta(cur, u.effect(rank + 1))
: STRINGS.shop.delta('', u.fmt(cur), u.fmt(u.effect(rank + 1))).trim();
const price = fmtCoins(cost);
c.price.textContent = price;
c.bIcon.hidden = false;
c.buy.disabled = false;
try { c.buy.classList.remove('max'); c.buy.classList.toggle('cant', !afford); } catch (_) { }
if (afford) c.buy.removeAttribute('aria-disabled'); else c.buy.setAttribute('aria-disabled', 'true');
c.buy.setAttribute('aria-label', STRINGS.shop.buy + ' ' + u.name + STRINGS.common.separator + price + ' ' + STRINGS.common.coins);


if (c.then) c.then.textContent = rank + 2 <= u.ranks ? STRINGS.shop.then(fmtCoins(upgradeCost(id, rank + 2))) : '';
if (!afford && income > 0) {
c.estimate.textContent = STRINGS.shop.estimate(Math.ceil((cost - coins) / income));
c.estimate.hidden = false;
this._estimateTip(c, legend || '');
return true;
}
c.estimate.textContent = '';
c.estimate.hidden = true;
this._estimateTip(c, '');
return false;
}








_estimateTip(c, text) {
if (c.tip === text) return;
c.tip = text;
const n = c.estimate;
try {
if (text) { n.title = text; n.setAttribute('aria-describedby', 'shop-note'); }
else { n.removeAttribute('title'); n.removeAttribute('aria-describedby'); }
} catch (_) { }
}

_buy(id, btn) {
const save = this.ctx.save;
const d = this._saveData();
const u = UPGRADES[id];
if (!save || !d || !u) return;
const rank = clamp(d.upgrades ? d.upgrades[id] | 0 : 0, 0, u.ranks);
if (rank >= u.ranks) return;
const cost = upgradeCost(id, rank + 1);
const before = d.coins;
let ok = false;
try { ok = !!save.spend(cost); } catch (_) { ok = false; }
if (!ok) { this._animate(btn, KF_SHAKE, T_SHAKE); return; }
try { save.setUpgrade(id, rank + 1); } catch (_) { }
P_BUY.id = id;
P_BUY.rank = rank + 1;
P_BUY.cost = cost;
const events = this.ctx.events;
if (events) events.emit('shop:buy', P_BUY);
const after = this._saveData() ? this._saveData().coins : before - cost;

this._walletSync(after, true);
this._refreshCards(after);
const c = this._cards[id];
if (c) {
this._animate(c.card, KF_FLASH, T_FLASH);
const pip = c.pips[rank];
if (pip) this._animate(pip, KF_POP_IN, T_NAMECARD);
}
}




_refreshSaveViews() {
const cur = OVERLAY_IDS[this._current] === true ? this._beforeSettings : this._current;
if (cur === 'title' || cur === 'pause') this._syncGuideBadge();
const d = this._saveData();
const coins = d ? d.coins : 0;
let inRun = false;
try { const st = this.ctx.state; inRun = !!st && (st.current === 'playing' || st.current === 'paused'); } catch (_) { inRun = false; }
if (!inRun) this._walletSync(coins, true);
if (cur === 'title' || cur === 'complete' || cur === 'gameover') this._syncShopBadges();
if (cur === 'shop') this._refreshCards(coins);
}

_syncSettings() {
const el = this._el;
const s = this._settings();
if (el.setSound) { el.setSound.value = String(s.sound); this._sliderFill(el.setSound, s.sound); }
if (el.setMusic) { el.setMusic.value = String(s.music); this._sliderFill(el.setMusic, s.music); }
if (el.setHaptics) el.setHaptics.checked = !!s.haptics;
if (el.setReduced) el.setReduced.checked = this._reduced;
if (el.setHc) el.setHc.checked = !!s.hcGates;
if (el.setLarge) el.setLarge.checked = !!s.largeText;
this._syncSeg(el.setQuality, String(s.quality));
this._syncSeg(el.setSens, String(s.sensitivity));

if (el.setLeft) el.setLeft.checked = !!s.leftHanded;
this._syncSeg(el.setNight, s.nightBright ? 'bright' : 'normal');
if (el.rowNight) el.rowNight.hidden = !(this._typeOn('night') && this._highestUnlocked() >= LEVEL_TYPES.night.debut);
if (el.rowFullscreen && el.rowFullscreen.hidden === this._fsAvailable) el.rowFullscreen.hidden = !this._fsAvailable;
this._syncFullscreenButton();
if (this._confirmArmed) this._disarmReset();
}



_sliderFill(input, value) {
if (!input || !input.style || !this._opa) return;
const v = clamp(Math.round(Number(value) || 0), 0, OPA_STEPS);
try { input.style.setProperty('--f', this._opa[v]); } catch (_) { }
}

_syncSeg(seg, value) {
if (!seg) return;
const kids = seg.children;
const num = parseFloat(value);
for (let i = 0; i < kids.length; i++) {
const b = kids[i];
const v = b.dataset ? b.dataset.value : '';
const on = v === value || (Number.isFinite(num) && parseFloat(v) === num);
b.setAttribute('aria-pressed', on ? 'true' : 'false');
try { b.classList.toggle('on', on); } catch (_) { }
}
}

_enterComplete() {
const el = this._el;
const c = this._cmp;
const fresh = this._cmpFresh;
this._cmpFresh = false;

const RS = STRINGS.types.results;
const R = RS[c.typeKey] || RS[LEVEL_TYPES[c.typeKey].base] || null;
if (el.completeTitle) el.completeTitle.textContent = R ? R.title : STRINGS.complete.title(c.level);
if (el.completeKicker) { el.completeKicker.textContent = R ? STRINGS.hud.level(c.level) : ''; el.completeKicker.hidden = !R; }
const esc = LEVEL_TYPES[c.typeKey].base === 'escort';
const killsLine = R && R.kills && c.modeKills > 0 ? R.kills(fmtCoins(c.modeKills))
: (esc ? STRINGS.escort.delivered(c.metric, c.eTarget) : '');
if (el.completeLine) { el.completeLine.textContent = killsLine; el.completeLine.hidden = !killsLine; el.completeLine.classList.toggle('long', esc); }
const hc = c.hard, all = this._hardAll(c.level);
el.completeHard.hidden = !hc;
if (hc) { el.completeHard.classList.toggle('iron', c.stars === 3 && (hc.mask & all) === all); el.completeHard.lastChild.textContent = this.ctx.save.markOf(hc.mask) + (hc.newMark ? STRINGS.hard.newMark : ''); }
this._paintStartBadge(el.btnNext, el.nextType, (c.level | 0) + 1, STRINGS.types.aria.next);
const stars = el.stars;
if (stars) {
for (let i = 0; i < stars.length; i++) {
const earned = !fresh && i < c.stars;
stars[i].textContent = earned ? STRINGS.common.star : STRINGS.common.starEmpty;
try { stars[i].classList.toggle('on', earned); } catch (_) { }
}
const host = stars.length > 0 ? stars[0].parentNode : null;
if (host && host.setAttribute) host.setAttribute('aria-label', STRINGS.common.star.repeat(c.stars) + STRINGS.common.starEmpty.repeat(3 - c.stars));
}
this._cmpCoinShown = fresh ? 0 : c.coins;

if (el.completeCoins) el.completeCoins.textContent = STRINGS.complete.coins(fmtCoins(this._cmpCoinShown));
const list = el.completeBreakdown;
if (list && this._doc) {
list.textContent = '';
const B = STRINGS.complete.breakdown;
for (let i = 0; i < BD_KEYS.length; i++) {
const key = BD_KEYS[i];


if (key === 'bonus' && c.split) {
const mult = LEVEL_TYPES[c.typeKey].bonusMult;
const prem = R && R.bonus && mult > 1 ? clamp(Math.round(c.bonusStars - c.bonusStars / mult), 0, c.bonusStars) : 0;
this._chip(list, 'bd-bonus bd-stars', STRINGS.common.star.repeat(c.stars), c.bonusStars - prem);
if (prem > 0) this._chip(list, 'bd-bonus bd-type', R.bonus, prem);
this._chip(list, 'bd-bonus bd-survivors', B.survivors, c.bonusSurv);
if (c.bonusMode > 0) this._chip(list, 'bd-bonus bd-type', (R && R.bonusMode) || RS.horde.lineHeld, c.bonusMode);
continue;
}
this._chip(list, 'bd-' + key, B[key], c[key] | 0);
}
if (c.hard) { const li = this._doc.createElement('li'); li.className = 'bd-hard'; li.textContent = STRINGS.hard.chip(c.hard.pct); list.appendChild(li); }
}
if (el.completeBest) {
const d = this._saveData();
const rec = d && d.levels ? d.levels[c.level] : null;
const best = rec && Number.isFinite(rec.bestSurvivors) ? rec.bestSurvivors : c.survivors;
const sep = STRINGS.common.separator;


const prev = c.level === this._runLevel ? this._prevBest : -2;

const m = c.metric;
let line = STRINGS.complete.survivors(m);


if (c.eTarget > 0) {
const g3 = STRINGS.complete.goal(3, starNeed(c.eTarget, 3, c.level, starThreeOf(c.level, c.typeKey)));
line += sep + (c.stars < 2 ? STRINGS.complete.goal(2, starNeed(c.eTarget, 2, c.level)) + sep + g3 : g3);
}
if (prev >= 0 && m > prev && STRINGS.complete.newBest) line += sep + STRINGS.complete.newBest;
else if (prev !== -1 && best > m) line += sep + STRINGS.complete.best(best);
if (R && R.score && c.score > 0) line += sep + R.score(fmtCoins(c.score));
el.completeBest.textContent = line;
}
this._cmpT = 0;
this._cmpStarsShown = fresh ? 0 : c.stars;
this._cmpAnimating = fresh;
if (fresh) {


const d = this._saveData();
const total = d ? d.coins : 0;
this._cmpBase = Math.max(0, total - c.coins);
this._cmpWalletFrom = Math.round(this._coinValue);
this._cmpDrive = true;
}
this._syncShopBadges();
}


_chip(list, cls, label, n) {
if (!(n > 0) || !this._doc) return;
const li = this._doc.createElement('li');
li.className = cls;
li.textContent = STRINGS.complete.breakdownLine(label, fmtCoins(n));
list.appendChild(li);
}





_updateComplete(dt) {
this._cmpT += dt;
const t = this._cmpT;
const c = this._cmp;
while (this._cmpStarsShown < c.stars && t >= STAR_STAGGER * (this._cmpStarsShown + 1)) this._revealStar(this._cmpStarsShown++, true);
const countStart = STAR_STAGGER;
if (t < countStart) return;
const dur = c.coins > 0 ? Math.min(COUNT_UP_MAX_S, c.coins / COUNT_RATE) : 0;
const k = dur > 0 ? Math.min(1, (t - countStart) / dur) : 1;
const v = Math.round(c.coins * ease.outQuad(k));
if (v !== this._cmpCoinShown) {
this._cmpCoinShown = v;
if (this._el.completeCoins) this._el.completeCoins.textContent = STRINGS.complete.coins(fmtCoins(v));
if (this._cmpDrive) this._driveWallet(v);
}
if (k >= 1 && this._cmpStarsShown >= c.stars) this._endCompleteTheatre();
}


_driveWallet(v) {
const w = Math.max(this._cmpWalletFrom, this._cmpBase + v);
if (!(w > this._coinValue)) return;
this._coinTween = false;
this._coinHold = false;
this._coinFrom = this._coinTo = this._coinValue = w;
this._writeWallet(Math.round(w));
}



_endCompleteTheatre() {
this._cmpAnimating = false;
if (!this._cmpDrive) return;
this._cmpDrive = false;
const d = this._saveData();
if (d) this._walletSync(d.coins, false);
}

_revealStar(i, withSound) {
const stars = this._el.stars;
const star = stars && i < stars.length ? stars[i] : null;
if (star) {
star.textContent = STRINGS.common.star;
try { star.classList.add('on'); } catch (_) { }
this._animate(star, KF_STAR, T_STAR);
}
const audio = this.ctx.audio;
if (withSound && audio && typeof audio.play === 'function') {
try { audio.play('ui_star', STAR_PLAY_OPTS[Math.min(i, STAR_PLAY_OPTS.length - 1)]); } catch (_) { }
}
}



_finishCompleteAnim(withSound) {
const c = this._cmp;
const sound = withSound !== false;
while (this._cmpStarsShown < c.stars) this._revealStar(this._cmpStarsShown++, sound && this._cmpStarsShown === c.stars);
this._cmpCoinShown = c.coins;
if (this._el.completeCoins) this._el.completeCoins.textContent = STRINGS.complete.coins(fmtCoins(c.coins));
this._endCompleteTheatre();
}

_fillGameover() {
const f = this._fail;
const el = this._el;

const lv = el.gameoverLevel;
if (lv) lv.textContent = (STRINGS.gameover.level || STRINGS.hud.level)(f.level) + (f.hard ? ' · HARD' : '');
el.btnNormal.hidden = !f.hard;


const RS = STRINGS.types.results, H = RS.horde, hold = f.hold;
const TR = !hold && f.base && RS[f.base] && RS[f.base].causes ? RS[f.base] : null;
const title = hold ? (f.cause === 'overrun' ? H.overrun : H.lost) : (TR && TR.causes[f.cause] ? TR.causes[f.cause] : STRINGS.gameover.title);
if (el.gameoverTitle) { el.gameoverTitle.textContent = title; el.gameoverTitle.classList.toggle('long', title.length > STRINGS.gameover.title.length); }
const n = HORDE_GEN.surges.count;
if (el.gameoverInfo) {
if (hold) this._fillParts(el.gameoverInfo, H.surge(Math.min(n, f.surgesCleared + 1), n), f.total > 0 ? H.of(fmtCoins(f.kills), fmtCoins(f.total)) : H.down(fmtCoins(f.kills)), f.idle ? H.idle : H.kept(fmtCoins(f.coinsKept)));
else {
const pct = Math.round(clamp(f.fraction, 0, 1) * 100);
el.gameoverInfo.textContent = f.idle ? STRINGS.gameover.idle(pct) : STRINGS.gameover.info(pct, fmtCoins(f.coinsKept));
}
}

const tip = hold ? (f.holdActions < LEVELS.curve.assist.holdActions ? H.tip : '')
: TR && TR.tip ? (f.idle ? RS.steer : TR.tip) : (f.counted ? '' : RS.steer);
if (el.gameoverTip) { el.gameoverTip.textContent = tip; el.gameoverTip.hidden = !tip; }


const note = this._el.retryNote;
if (note) { const show = !LEVELS.authored[f.level]; if (note.hidden === show) note.hidden = !show; }
this._syncShopBadges();
}



_fillParts(node, ...parts) {
const doc = this._doc;
node.textContent = '';
for (let i = 0; i < parts.length; i++) {
if (i > 0) { const gap = doc.createElement('span'); gap.className = 'part-gap'; gap.textContent = ' '; node.appendChild(gap); }
node.appendChild(doc.createTextNode(parts[i].replace(/ /g, '\u00A0')));
}
}

_fillEndless() {
const host = this._el.endlessStats;
const doc = this._doc;
if (!host || !doc) return;
const e = this._end;
host.textContent = '';
const line = (cls, text) => { const d = doc.createElement('div'); d.className = cls; d.textContent = text; host.appendChild(d); };
if (e.newBest) line('new-best', STRINGS.endless.newBest);
line('es-distance', STRINGS.endless.distance(e.distance));

line('es-score', STRINGS.endless.score(fmtCoins(e.score)));
line('es-best', STRINGS.endless.best(fmtCoins(e.best)));
line('es-coins', STRINGS.endless.coins(fmtCoins(e.coins)));
}








_fillPauseControls() {
const n = this._el ? this._el.pauseControls : null;
const doc = this._doc;
if (!n || !doc) return;
const keys = prefersDesktopSteerHint();
const hold = !!(this.ctx.hold && this.ctx.hold.active), P = STRINGS.pause;
const t = keys ? (hold ? P.controlsKeysHold : P.controlsKeys)(this._fsAvailable) : (hold ? P.controlsTouchHold : P.controlsTouch);
if (n.dataset.text === t) return;
n.dataset.text = t;
n.textContent = '';
try { n.classList.toggle('keys', keys); } catch (_) { }
const items = t.split(' · ');
for (let i = 0; i < items.length; i++) {
const item = doc.createElement('span');
item.className = 'pc-item';
const words = items[i].split(/[  ]+/);
if (!keys || words.length < 2) item.textContent = items[i];
else {
for (let w = 0; w < words.length - 1; w++) {
const k = doc.createElement(words[w] === '/' ? 'span' : 'kbd');
if (words[w] === '/') k.className = 'pc-or';
k.textContent = words[w];
item.appendChild(k);
}
const act = doc.createElement('span');
act.className = 'pc-act';
act.textContent = words[words.length - 1];
item.appendChild(act);
}
n.appendChild(item);
}
}





_fillBrief() {
const el = this._el, key = this._briefKey, b = STRINGS.types.brief[key], L = this._runLevel, c = LEVEL_TYPES[key].color;
paintBadge(el.briefBadge, key, false);
const scr = this._screens.brief;
if (scr) { scr.style.setProperty('--tt-color', hexCss(c)); scr.style.setProperty('--tt-glow', rgbaCss(c, 0.35)); }
if (el.briefName) el.briefName.textContent = typeName(key, false);
if (el.briefTagline) el.briefTagline.textContent = b.tagline;
if (el.briefRows) { const r = el.briefRows.children; for (let i = 0; i < r.length; i++) r[i].textContent = b.rows[i]; }
const need = starNeed(this._runETarget > 0 ? this._runETarget : eTargetOf(L, null, this._typesOn), 3, L, starThreeOf(L, key));
if (el.briefGoal) el.briefGoal.textContent = STRINGS.types.brief.goal(need);
}



_briefOk(trusted) {
if (this._current !== 'brief') return;
if (trusted) this._markHint(BRIEF_HINT + this._briefKey);
this.ctx.engine.resume();
if (this._pendingSet) this._flushPendingScreen();
}


_paintStartBadge(btn, badge, L, aria) {
if (!btn) return;
const t = levelTypeOf(L, null, this._typesOn), bl = isBlackout(L, t);
paintBadge(badge, t.key, bl);
if (t.key !== 'standard') btn.setAttribute('aria-label', aria(typeName(t.key, bl))); else btn.removeAttribute('aria-label');
}





_click(e) {
const t = e ? e.target : null;
if (!t || typeof t.closest !== 'function') return;
let btn = null;
try { btn = t.closest('button'); } catch (_) { btn = null; }
if (!btn || (this._el.ui && !this._el.ui.contains(btn))) {

if (this._cmpAnimating && this._current === 'complete') {
let onPanel = false;
try { onPanel = !!t.closest('#scr-complete'); } catch (_) { onPanel = false; }
if (onPanel) this._finishCompleteAnim();
}
return;
}
if (btn.disabled) return;





const id = btn.id || '';
if (e.isTrusted && e.detail > 0 && this._downStamp > 0 && this._staleAt(this._downStamp, id)) return;


if (id === 'btn-fire') { if (this._realNow() >= this._fireClickUntil) this._fireTap(); return; }


if (id === 'btn-action') { if (e.detail === 0 && this._realNow() >= this._acClickUntil) this._actionTap(); return; }
P_BUTTON.id = id || this._buttonKind(btn);
const events = this.ctx.events;
if (events) events.emit('ui:button', P_BUTTON);
if (id === 'btn-brief-ok') this._briefOk(e.isTrusted === true);
else this._route(btn, id);


if (this._pendingSet) this._flushPendingScreen();
}




_staleAt(stamp, id) {
if (id === 'btn-reload') return false;
const painted = this._paintedStamp();
if (stamp < painted) return true;
return this._hudArm && this._current === null && (id === 'btn-pause' || id === 'btn-fire' || id === 'btn-action') && stamp < painted + HUD_ARM_MS;
}



_paintedStamp() {
const s = this._shownStamp;
return s === Infinity ? this._shownAt + STALE_CLICK_MAX_MS : s;
}


_perfMs() {
try {
if (typeof performance !== 'undefined' && performance && typeof performance.now === 'function') return performance.now();
} catch (_) { }
return NaN;
}

_buttonKind(btn) {
if (btn.hasAttribute('data-back')) return 'back';
const ds = btn.dataset || {};
if (ds.level !== undefined) return 'level';
if (ds.endless !== undefined) return 'endless';
if (btn.classList.contains('buy')) return 'buy';
const p = btn.parentNode;
if (p && p.classList && p.classList.contains('seg')) return 'seg';
return 'button';
}

_route(btn, id) {
const ctx = this.ctx;
const level = ctx.level, engine = ctx.engine, state = ctx.state;
switch (id) {
case 'btn-pause': if (engine) engine.pause(); return;
case 'btn-settings':
case 'btn-pause-settings': this.showScreen('settings'); return;
case 'btn-guide':
case 'btn-pause-guide': this.showScreen('guide'); return;
case 'btn-play': this._startLevel(this._highestUnlocked(), btn); return;
case 'btn-shop':
case 'btn-complete-shop':
case 'btn-gameover-shop': if (state) state.set('shop'); return;
case 'btn-levels': if (state) state.set('levels'); return;
case 'btn-endless':
case 'btn-endless-retry': this._startEndless(btn); return;
case 'btn-fullscreen': this._toggleFullscreen(); return;
case 'btn-resume': if (engine) engine.resume(); return;
case 'btn-restart':
case 'btn-replay':
case 'btn-retry': this._restartLevel(btn); return;
case 'btn-quit':
case 'btn-complete-home':
case 'btn-home':
case 'btn-endless-home': if (level) level.quitToTitle(); return;
case 'btn-next': this._startLevel((this._cmp.level | 0) + 1, btn); return;
case 'btn-reset-save': this.confirmReset(); return;
case 'btn-reload': this._reload(); return;
case 'btn-update': this._applyUpdate(); return;
case 'btn-hard': this._openHard(this._highestUnlocked()); return;
case 'btn-hard-mode': this._hardMode = !this._hardMode; this._fillLevels(false); return;
case 'btn-hard-go': this._startLevel(this._hardL, btn, this._hardMods & this._hardAll(this._hardL)); return;
case 'btn-normal': this._startLevel(this._fail.level, btn); return;
default: break;
}
if (btn.hasAttribute('data-back')) { this._back(); return; }
const ds = btn.dataset || {};
if (ds.mod !== undefined) { this._toggleMod(ds.mod | 0); return; }
if (ds.level !== undefined) {
const n = parseInt(ds.level, 10);
if (n >= 1) { if (this._hardMode) this._openHard(n); else this._startLevel(n, btn); }
return;
}
if (ds.endless !== undefined) { this._startEndless(btn); return; }
if (btn.classList.contains('buy')) { this._buy(ds.id, btn); return; }
const seg = btn.parentNode;
if (seg && seg.classList && seg.classList.contains('seg')) this._segPick(seg, btn);
}






_startLevel(n, btn, mods) {
const level = this.ctx.level;
if (!level) return;
this._clearStarting();
level.setHard(mods | 0);
if (typeof level.requestStart !== 'function') { level.start(n); return; }
if (level.requestStart(n)) return;
this._markStarting(btn);
}


_startEndless(btn) {
const level = this.ctx.level;
if (!level) return;
this._clearStarting();
if (!level.requestEndless()) this._markStarting(btn);
}



_restartLevel(btn) {
const level = this.ctx.level;
if (!level) return;
this._clearStarting();
if (typeof level.requestRestart !== 'function') { level.restart(); return; }
if (level.requestRestart()) return;
this._markStarting(btn);
}



_markStarting(btn) {
if (!btn || !btn.classList) return;
try { btn.classList.add('starting'); btn.setAttribute('aria-busy', 'true'); this._startingBtn = btn; } catch (_) { }
}


_back() {
const state = this.ctx.state;
if (OVERLAY_IDS[this._current] === true) {
this.showScreen(state ? this._mapState(state.current, state.data) : this._beforeSettings);
return;
}
if (!state) return;
const prev = state.prev;
state.set(BACK_STATES.indexOf(prev) !== -1 ? prev : 'title');
}

_segPick(seg, btn) {
const v = btn.dataset ? btn.dataset.value : '';
if (seg.id === 'set-quality') {
if (QUALITY_OPTIONS.indexOf(v) === -1) return;
this._setSetting('quality', v);
this._syncSeg(seg, v);
} else if (seg.id === 'set-sens') {
const n = parseFloat(v);
if (!(n > 0)) return;
this._setSetting('sensitivity', n);
this._syncSeg(seg, v);
} else if (seg.id === 'set-night') {
if (v !== 'normal' && v !== 'bright') return;
this._setSetting('nightBright', v === 'bright');
this._syncSeg(seg, v);
}
}


_input(e, isChange) {
const t = e ? e.target : null;
if (!t || !t.id) return;
switch (t.id) {
case 'set-sound':
case 'set-music': {
if (isChange) return;
const v = clamp(parseInt(t.value, 10) || 0, 0, 100);
this._sliderFill(t, v);
this._setSetting(t.id === 'set-sound' ? 'sound' : 'music', v);
return;
}
case 'set-haptics': if (isChange) this._setSetting('haptics', !!t.checked); return;
case 'set-reduced': if (isChange) this._setSetting('reducedMotion', !!t.checked); return;
case 'set-hc': if (isChange) this._setSetting('hcGates', !!t.checked); return;
case 'set-large': if (isChange) this._setSetting('largeText', !!t.checked); return;
case 'set-lefthand': if (isChange) this._setSetting('leftHanded', !!t.checked); return;



case 'set-fullscreen': if (isChange) this._toggleFullscreen(); return;
default: return;
}
}


_setSetting(key, value) {
const save = this.ctx.save;
if (save && typeof save.setSetting === 'function') {
try { save.setSetting(key, value); } catch (_) { }
}
this._emitSetting(key, value);
if (key === 'largeText' || key === 'reducedMotion' || key === 'hcGates' || key === 'leftHanded') {
this._applyHtmlClasses();
if (key === 'reducedMotion' && this._el.setReduced) this._el.setReduced.checked = this._reduced;
}
}

_emitSetting(key, value) {
const events = this.ctx.events;
if (!events) return;
P_SETTINGS.key = key;
P_SETTINGS.value = value;
events.emit('settings:change', P_SETTINGS);
}



_key(e) {
if (!e) return;
if (this._pointerMode) this._setPointerMode(false);
const code = e.code || e.key;
if (code === 'Space' || code === ' ') { this._fireKey(e); return; }
if (code === 'KeyF') { this._fullscreenKey(e); return; }

if (e.repeat && code === 'Enter' && e.target === this._el.btnAction) { e.preventDefault(); return; }
if (code === 'PageDown' || code === 'PageUp' || code === 'Home' || code === 'End') { this._pageKey(e, code); return; }

if (this._current === 'brief' && (code === 'Escape' || code === 'KeyP')) {
e.preventDefault(); e.stopPropagation();
if (!e.repeat) this._briefOk(e.isTrusted === true);
return;
}
if (code !== 'Escape' || e.repeat) return;
const cur = this._current;
if (!OVERLAY_IDS[cur] && cur !== 'levels' && cur !== 'shop') return;
try { e.preventDefault(); e.stopPropagation(); } catch (_) { }
P_BUTTON.id = 'back';
const events = this.ctx.events;
if (events) events.emit('ui:button', P_BUTTON);
this._back();
if (this._pendingSet) this._flushPendingScreen();
}



_setPointerMode(on) {
this._pointerMode = on;
const doc = this._doc;
if (!doc || !doc.documentElement) return;
try { doc.documentElement.classList.toggle('pointer-input', on); } catch (_) { }
}



_toggleFullscreen() {
const d = this._doc;
if (!d || !this._fsAvailable) return;
try {
if (this._fsActive()) {
const exit = d.exitFullscreen || d.webkitExitFullscreen;
if (typeof exit === 'function') {
const p = exit.call(d);
if (p && typeof p.catch === 'function') p.catch(this._onFsRefused);
}
return;
}
const root = d.documentElement;
const req = root.requestFullscreen || root.webkitRequestFullscreen;
if (typeof req !== 'function') { this._syncFullscreenButton(); return; }
const p = req.call(root, FULLSCREEN_OPTS);
if (p && typeof p.then === 'function') p.then(lockPortrait, this._onFsRefused);
} catch (_) { this._syncFullscreenButton(); }
}


_fsActive() {
const d = this._doc;
if (!d) return false;
try { return !!(d.fullscreenElement || d.webkitFullscreenElement); } catch (_) { return false; }
}


_syncFullscreenButton() {
const el = this._el;
if (!el || !this._doc) return;
const on = this._fsActive();
if (el.btnFullscreen) el.btnFullscreen.setAttribute('aria-pressed', on ? 'true' : 'false');
if (el.setFullscreen && el.setFullscreen.checked !== on) el.setFullscreen.checked = on;
this._coinPosDirty = true;
this._puPosDirty = true;
}




_fsChanged() {
this._syncFullscreenButton();
if (this._fsActive()) return;
const st = this.ctx.state, engine = this.ctx.engine;
if (st && typeof st.is === 'function' && st.is('playing') && engine && typeof engine.pause === 'function') engine.pause();
}



_fullscreenKey(e) {
if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !this._fsAvailable) return;
const t = e.target;
let typing = false;
try { typing = !!(t && typeof t.closest === 'function' && t.closest(TEXT_ENTRY_SELECTOR)); } catch (_) { typing = false; }
if (typing) return;
try { e.preventDefault(); } catch (_) { }
this._toggleFullscreen();
}







_scrollList() {
const lists = this._scrollLists;
const cur = this._current;
if (!lists || !cur || !Object.prototype.hasOwnProperty.call(lists, cur)) return null;
return lists[cur] || null;
}




_nativeScroll(t) {
const stop = this._el ? this._el.app : null;
const view = this._doc ? this._doc.defaultView : null;
for (let n = t; n && n !== stop && n.nodeType === 1; n = n.parentElement) {
if (!(n.scrollHeight > n.clientHeight + 1)) continue;
let oy = '';
try { oy = view && typeof view.getComputedStyle === 'function' ? view.getComputedStyle(n).overflowY : ''; } catch (_) { oy = ''; }
if (oy === 'auto' || oy === 'scroll') return true;
}
return false;
}



_wheel(e) {
if (!e || e.ctrlKey) return;
const list = this._scrollList();
if (!list) return;
let dy = e.deltaY;
if (!(dy > 0 || dy < 0)) return;
if (this._nativeScroll(e.target)) return;
const max = list.scrollHeight - list.clientHeight;
if (!(max > 1)) return;
if (e.deltaMode === 1) dy *= WHEEL_LINE_PX;
else if (e.deltaMode === 2) dy *= list.clientHeight;
const top = list.scrollTop;
const to = clamp(top + dy, 0, max);
if (to !== top) list.scrollTop = to;
}




_pageKey(e, code) {
if (e.ctrlKey || e.metaKey || e.altKey) return;
const list = this._scrollList();
if (!list) return;
let inside = false;
try { const a = this._doc ? this._doc.activeElement : null; inside = !!a && list.contains(a); } catch (_) { inside = false; }
if (inside) return;
const max = list.scrollHeight - list.clientHeight;
if (!(max > 1)) return;
const top = list.scrollTop;
const page = Math.max(WHEEL_LINE_PX, list.clientHeight * PAGE_FRAC);
const to = code === 'Home' ? 0 : code === 'End' ? max : clamp(top + (code === 'PageDown' ? page : -page), 0, max);
if (to !== top) list.scrollTop = to;
try { e.preventDefault(); } catch (_) { }
}

_reload() {
try { if (typeof location !== 'undefined' && location) location.reload(); } catch (_) { }
}

_hideErrorToast() {
this._errorTimer = 0;
if (!this._fatalShown && this._el && this._el.errorBox) this._el.errorBox.hidden = true;
}

_disarmReset() {
this._confirmArmed = false;
const btn = this._el ? this._el.btnResetSave : null;
if (!btn) return;
btn.textContent = STRINGS.settings.resetSave;
try { btn.classList.remove('confirm'); } catch (_) { }
}






_measureRaw(node) {
const app = this._el ? this._el.app : null;
if (!node || !app || typeof node.getBoundingClientRect !== 'function') return false;
try {
const r = node.getBoundingClientRect();
if (!(r.width > 0 && r.height > 0)) return false;
const a = app.getBoundingClientRect();
this._mx = r.left - a.left + r.width * 0.5;
this._my = r.top - a.top + r.height * 0.5;
return true;
} catch (_) {
return false;
}
}

_measureCoin() {
if (this._measureRaw(this._el.coinIcon) || this._measureRaw(this._el.coins)) {
this._coinX = this._mx;
this._coinY = this._my;
this._coinPosDirty = false;
return;
}

const app = this._el.app;
const w = app && app.clientWidth > 0 ? app.clientWidth : REF_W;
this._coinX = w - COIN_FALLBACK_PX[0] * this._uiScale;
this._coinY = COIN_FALLBACK_PX[1] * this._uiScale;
}

_measureInto(node, k) {
if (this._measureRaw(node)) {
this._puPos[k * 2] = this._mx;
this._puPos[k * 2 + 1] = this._my;
this._puPosOk[k] = 1;
}
}

_fallbackTop(out) {
const app = this._el ? this._el.app : null;
const w = app && app.clientWidth > 0 ? app.clientWidth : REF_W;
out.x = w * 0.5;
out.y = PILL_ROW_FALLBACK_PX * this._uiScale;
}






_setupIcons() {
if (this._iconsReady || !this._doc) return;
const coin = this._iconUrl('coins');
if (coin) {
try {
const nodes = this._doc.querySelectorAll('#ui .coin-icon');
for (let i = 0; i < nodes.length; i++) this._applyIcon(nodes[i], coin);
} catch (_) { }
}
const armor = this._iconUrl('gear.armor');
if (armor && this._el.shieldIcon) this._applyIcon(this._el.shieldIcon, armor);
const hand = drawIcon(UIJ.hintHandPx, drawHandIcon);
if (hand && this._el.hintHand) this._applyIcon(this._el.hintHand, 'url("' + hand + '")');
this._iconsReady = !!coin;
}


_iconUrl(id) {
const hit = this._iconCache.get(id);
if (hit !== undefined) return hit;
const render = this.ctx.render;
const tex = render ? render.textures : null;
if (!tex || typeof tex.iconDataURL !== 'function') return '';
let url = '';
try { url = tex.iconDataURL(id, PILL_ICON_PX) || ''; } catch (_) { url = ''; }
const css = url ? 'url("' + url + '")' : '';
this._iconCache.set(id, css);
return css;
}


_fireIconUrl(id) {
const hit = this._fireIcons.get(id);
if (hit !== undefined) return hit;
const render = this.ctx.render;
const tex = render ? render.textures : null;
if (!tex || typeof tex.iconDataURL !== 'function') return this._iconUrl(id);
let url = '';
try { url = tex.iconDataURL(id, FIRE_ICON_PX) || ''; } catch (_) { url = ''; }
const css = url ? 'url("' + url + '")' : this._iconUrl(id);
if (css) this._fireIcons.set(id, css);
return css;
}











_updateFire() {
const el = this._el;
const b = el ? el.btnFire : null;
if (!b) return;
const w = this.ctx.weapons;
let count = 0, active = null, next = null, left = 0;
if (w && typeof w.storedId === 'function') {
try {
count = w.storedCount | 0;
active = w.weapon;
next = count > 0 ? w.storedId(0) : null;
left = active !== null ? w.weaponTimeLeft : 0;
} catch (_) { count = 0; active = null; next = null; left = 0; }
}
const show = count > 0 || active !== null;
if (show !== this._fireShown) {
if (this._fireEmptyUntil > 0) this._endFireEmpty();
this._fireShown = show;
b.hidden = !show;
this._puPosOk[FIRE_POS] = 0;
const hud = el.hud;
if (hud) { try { hud.classList.toggle('fire-on', show); } catch (_) { } }
if (show) { this._cancelAnim(this._fireAnim); this._fireAnim = this._animate(b, KF_POP_IN, T_NAMECARD); }

}
if (!show) {
if (this._fireEmptyUntil > 0 && this._realNow() >= this._fireEmptyUntil) this._endFireEmpty();
return;
}
const busy = active !== null;
const id = next !== null ? next : active;
if (id !== this._fireId) {
this._fireId = id;
b.dataset.id = id;
this._applyIcon(el.fireIcon, this._fireIconUrl(id));
this._fireAria(busy, active, id);
}
const busyI = busy ? 1 : 0;
if (busyI !== this._fireBusy) {
const wasBusy = this._fireBusy === 1;
this._fireBusy = busyI;
try { b.classList.toggle('busy', busy); b.classList.toggle('ready', !busy); } catch (_) { }
b.setAttribute('aria-disabled', busy ? 'true' : 'false');
this._fireAria(busy, active, id);
if (busy && !wasBusy) { this._cancelAnim(this._fireAnim); this._fireAnim = this._animate(b, KF_PUNCH, T_PUNCH); }
}
if (count !== this._fireCount) {
this._fireCount = count;
if (el.fireBadge) {
const on = count >= 2;
if (on) el.fireBadge.textContent = STRINGS.fire.badge(count);
if (el.fireBadge.hidden === on) el.fireBadge.hidden = !on;
}
}
const ringId = busy ? active : id;
if (ringId !== this._fireRingId) {
this._fireRingId = ringId;
this._fireRingStr = this._ringStrings(ringId);
this._fireRing = -1;
const entry = itemEntry(ringId);
this._fireDur = entry && entry.duration > 0 ? entry.duration : 0;
}
const dur = this._fireDur;
const r = busy && dur > 0 ? Math.round(clamp(left / dur, 0, 1) * RING_STEPS) : RING_STEPS;
if (r !== this._fireRing) {
this._fireRing = r;
if (el.fireRing && this._fireRingStr) el.fireRing.style.background = this._fireRingStr[r];
}
}


_fireAria(busy, active, id) {
const b = this._el.btnFire;
if (!b) return;
const name = (busy ? active : id) || '';
const short = name.indexOf('.') >= 0 ? name.slice(name.indexOf('.') + 1) : name;
b.setAttribute('aria-label', busy ? STRINGS.fire.ariaBusy(short) : STRINGS.fire.aria(short));
}


_firePointer(e) {
if (!e || (typeof e.button === 'number' && e.button > 0)) return;
try { e.preventDefault(); } catch (_) { }


if (e.isTrusted && e.timeStamp > 0 && this._staleAt(e.timeStamp, 'btn-fire')) return;
this._fireTap();
}


_fireKey(e) {
const st = this.ctx.state;
if (e.repeat || !st || typeof st.is !== 'function' || !st.is('playing')) return;
try { e.preventDefault(); } catch (_) { }
this._fireTap();
}


_pollGamepadFire() {
if (!this._gpOk || typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
let down = false;
try {
const pads = navigator.getGamepads();
if (pads) {
for (let i = 0; i < pads.length; i++) {
const p = pads[i];
if (!p || !p.connected || !p.buttons || p.buttons.length <= GAMEPAD_FIRE_BUTTON) continue;
const bt = p.buttons[GAMEPAD_FIRE_BUTTON];
if (bt && bt.pressed) { down = true; break; }
}
}
} catch (_) { this._gpOk = false; return; }
if (down && !this._gpA) this._fireTap();
this._gpA = down;
}






_fireTap() {
this._fireClickUntil = this._realNow() + FIRE_CLICK_SUPPRESS_S;
const st = this.ctx.state;
if (!st || typeof st.is !== 'function' || !st.is('playing')) return;
const w = this.ctx.weapons;
let ok = false;
if (w && typeof w.requestFire === 'function') { try { ok = w.requestFire() === true; } catch (_) { ok = false; } }
if (ok || !this._el.btnFire) return;
if (this._fireShown) {
this._cancelAnim(this._fireAnim);
this._fireAnim = this._animate(this._el.btnFire, KF_FIRE_DENY, T_FIRE_DENY);
} else this._fireEmpty();
}






_fireEmpty() {
const el = this._el;
const b = el ? el.btnFire : null;
if (!b) return;
const now = this._realNow();
if (now < this._fireEmptyUntil) return;
this._fireEmptyUntil = now + FIRE_EMPTY_S;
try { b.classList.add('empty'); b.classList.remove('ready', 'busy'); } catch (_) { }
if (el.fireLabel) el.fireLabel.textContent = STRINGS.fire.empty;
if (el.fireBadge && !el.fireBadge.hidden) el.fireBadge.hidden = true;
b.setAttribute('aria-label', STRINGS.fire.ariaEmpty);
b.hidden = false;
if (el.hud) { try { el.hud.classList.add('fire-on'); } catch (_) { } }
this._puPosOk[FIRE_POS] = 0;
this._cancelAnim(this._fireAnim);
this._fireAnim = this._animate(b, KF_FIRE_EMPTY, T_FIRE_EMPTY);
}


_endFireEmpty() {
this._fireEmptyUntil = 0;
const el = this._el;
const b = el ? el.btnFire : null;
if (!b) return;
try { b.classList.remove('empty'); } catch (_) { }
if (el.fireLabel) el.fireLabel.textContent = STRINGS.fire.label;
if (!this._fireShown) {
b.hidden = true;
if (el.hud) { try { el.hud.classList.remove('fire-on'); } catch (_) { } }
this._cancelAnim(this._fireAnim);
this._fireAnim = null;
}
this._fireId = ''; this._fireBusy = -1; this._fireCount = -1; this._fireRingId = '';
this._puPosOk[FIRE_POS] = 0;
}

_applyIcon(node, css) {
if (!node || !css) return;
const st = node.style;
st.backgroundImage = css;
st.backgroundSize = 'contain';
st.backgroundRepeat = 'no-repeat';
st.backgroundPosition = 'center';
}


_ringStrings(id, color) {
const own = color >= 0;
const k = own ? '#' + color : id;
const hit = this._ringCache.get(k);
if (hit) return hit;
const entry = own ? null : itemEntry(id);
const col = hexCss(own ? color : (entry && Number.isFinite(entry.color) ? entry.color : PALETTE.flash.weaponEdge));
const track = rgbaCss(PALETTE.ui.bgPanel, PALETTE.ui.bgPanelAlpha);
const arr = new Array(RING_STEPS + 1);
for (let i = 0; i <= RING_STEPS; i++) {
const deg = (i * 360 / RING_STEPS).toFixed(1);
arr[i] = 'conic-gradient(' + col + ' 0deg ' + deg + 'deg, ' + track + ' ' + deg + 'deg 360deg)';
}
this._ringCache.set(k, arr);
return arr;
}


_animate(node, keyframes, timing) {
if (!node || this._reduced || typeof node.animate !== 'function') return null;
try { return node.animate(keyframes, timing); } catch (_) { return null; }
}

_cancelAnim(anim) {
if (!anim) return;
try { anim.cancel(); } catch (_) { }
}



_focusFirst(scr) {
let target = null;
try {
if (!scr) target = this._el.app;
else target = scr.querySelector('.btn.primary:not(.buy):not([disabled]):not([hidden])')
|| scr.querySelector('.tile.current')
|| scr.querySelector('[data-back]')
|| scr.querySelector('button:not([disabled]):not([hidden]), input:not([disabled])');
} catch (_) { target = null; }
if (!target || typeof target.focus !== 'function') return;
try { target.focus({ preventScroll: true }); } catch (_) { }
}
}


function lockPortrait() {
try {
if (typeof screen !== 'undefined' && screen && screen.orientation && typeof screen.orientation.lock === 'function') {
const p = screen.orientation.lock('portrait');
if (p && typeof p.catch === 'function') p.catch(NOOP);
}
} catch (_) { }
}
