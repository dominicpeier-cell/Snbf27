import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  Dumbbell,
  CalendarCheck2,
  Camera,
  Sparkles,
  Flame,
  Moon,
  Footprints,
  TrendingUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Edit3,
  Save,
  X,
  ChevronRight,
  RefreshCw,
  Upload,
  SlidersHorizontal,
  Columns,
  ShieldCheck,
  AlertTriangle,
  Trophy,
  Plus,
  Trash2,
  RotateCcw,
  Target,
  Activity
} from 'lucide-react';

// ============================================================
// KONSTANTEN & STORAGE (snbf27_v9_)
// ============================================================
const STORAGE_PREFIX = 'snbf27_v9_';
const TARGET_DATE = new Date('2027-11-06T09:00:00');
const PHASE_AUFBAU_START = new Date('2026-10-01T00:00:00');
const PHASE_PREP_START = new Date('2027-04-01T00:00:00');
const STAGE_WEIGHT_MIN = 65;
const STAGE_WEIGHT_MAX = 67;
const BODY_COMP_REF = { date: '07.12.2026', muscle: 63.8, fat: 2.1 };

const STORAGE_KEYS = {
  phase: `${STORAGE_PREFIX}phase`,
  macros: `${STORAGE_PREFIX}macros`,
  daily: `${STORAGE_PREFIX}daily`,
  workouts: `${STORAGE_PREFIX}workouts`,
  history: `${STORAGE_PREFIX}history`,
  nextSplit: `${STORAGE_PREFIX}nextSplit`,
  weekly: `${STORAGE_PREFIX}weekly`
};

const SPLIT_ORDER = ['upper_a', 'lower_a', 'upper_b', 'lower_b'];

const POSES = [
  'Front Relaxed',
  'Back Relaxed',
  'Side Chest (Links)',
  'Side Chest (Rechts)',
  'Front Double Bicep',
  'Back Double Bicep',
  'Abs & Thigh'
];

const QUOTES = [
  { author: 'Dorian Yates', text: 'Die letzte Wiederholung, die du fast nicht mehr schaffst, ist die einzige, die dein Wachstum auslöst.' },
  { author: 'Arnold Schwarzenegger', text: 'Der Geist gibt immer zuerst auf, niemals der Körper. Kontrolliere deinen Kopf.' },
  { author: 'Ronnie Coleman', text: 'Jeder will ein Bodybuilder sein, aber niemand will schwere Gewichte bewegen.' },
  { author: 'Tom Platz', text: 'Wenn du denkst, du bist am Limit, hast du in Wahrheit noch fünf saubere Wiederholungen im Tank.' },
  { author: 'Jay Cutler', text: 'Disziplin schlägt Motivation an jedem einzelnen Tag einer Prep.' },
  { author: 'Chris Bumstead', text: 'Es geht nicht darum, perfekt zu sein – es geht darum, jeden Tag besser zu werden als gestern.' },
  { author: 'Frank Zane', text: 'Ästhetik entsteht aus Geduld, Proportionen und kompromissloser Ausführung.' }
];

// ============================================================
// SICHERE STORAGE-HELFER
// ============================================================
function safeLoad(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch (e) {
    return fallback;
  }
}

function safeSave(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // Speicherlimit oder Sandbox-Blockade abfangen
  }
}

// ============================================================
// INITIALDATEN
// ============================================================
const INITIAL_MACROS = {
  training: { calories: 3500, carbs: 450, protein: 240, fats: 80 },
  rest: { calories: 3400, carbs: 425, protein: 240, fats: 80 }
};

const INITIAL_DAILY_CHECKINS = [
  { id: 'd1', date: '2026-11-20', weight: 71.0, sleepHours: 7.4, sleepQuality: 4, steps: 10200, adherence: 95, note: '' },
  { id: 'd2', date: '2026-11-21', weight: 71.3, sleepHours: 7.6, sleepQuality: 4, steps: 10400, adherence: 98, note: '' },
  { id: 'd3', date: '2026-11-22', weight: 70.5, sleepHours: 7.5, sleepQuality: 4, steps: 9800, adherence: 95, note: '' },
  { id: 'd4', date: '2026-11-23', weight: 71.0, sleepHours: 7.3, sleepQuality: 3, steps: 10100, adherence: 95, note: '' },
  { id: 'd5', date: '2026-11-24', weight: 70.5, sleepHours: 7.7, sleepQuality: 4, steps: 10600, adherence: 100, note: '' },
  { id: 'd6', date: '2026-11-25', weight: 71.5, sleepHours: 7.8, sleepQuality: 4, steps: 10300, adherence: 100, note: '' },
  { id: 'd7', date: '2026-11-26', weight: 71.6, sleepHours: 7.4, sleepQuality: 4, steps: 10500, adherence: 98, note: '' },
  { id: 'd8', date: '2026-11-27', weight: 71.4, sleepHours: 7.5, sleepQuality: 4, steps: 10200, adherence: 95, note: '' },
  { id: 'd9', date: '2026-11-28', weight: 71.8, sleepHours: 7.9, sleepQuality: 5, steps: 10900, adherence: 100, note: '' },
  { id: 'd10', date: '2026-11-29', weight: 72.4, sleepHours: 7.6, sleepQuality: 4, steps: 9900, adherence: 95, note: '' },
  { id: 'd11', date: '2026-12-01', weight: 71.8, sleepHours: 7.5, sleepQuality: 4, steps: 10400, adherence: 98, note: '' },
  { id: 'd12', date: '2026-12-02', weight: 71.6, sleepHours: 7.4, sleepQuality: 4, steps: 10600, adherence: 100, note: '' },
  { id: 'd13', date: '2026-12-03', weight: 72.1, sleepHours: 7.7, sleepQuality: 4, steps: 10100, adherence: 98, note: '' },
  { id: 'd14', date: '2026-12-04', weight: 71.9, sleepHours: 7.6, sleepQuality: 4, steps: 10500, adherence: 100, note: '' },
  { id: 'd15', date: '2026-12-05', weight: 71.1, sleepHours: 7.8, sleepQuality: 5, steps: 11000, adherence: 100, note: '' },
  { id: 'd16', date: '2026-12-06', weight: 71.3, sleepHours: 7.5, sleepQuality: 4, steps: 10200, adherence: 95, note: '' },
  { id: 'd17', date: '2026-12-07', weight: 71.6, sleepHours: 7.6, sleepQuality: 4, steps: 10400, adherence: 100, note: 'Messung: 63.8 kg Muskeln, 2.1 kg Fett' },
  { id: 'd18', date: '2026-12-08', weight: 71.3, sleepHours: 7.4, sleepQuality: 4, steps: 10700, adherence: 98, note: '' },
  { id: 'd19', date: '2026-12-09', weight: 71.6, sleepHours: 7.7, sleepQuality: 4, steps: 10300, adherence: 100, note: '' },
  { id: 'd20', date: '2026-12-10', weight: 72.4, sleepHours: 7.5, sleepQuality: 4, steps: 10500, adherence: 98, note: '' },
  { id: 'd21', date: '2026-12-11', weight: 72.5, sleepHours: 7.8, sleepQuality: 4, steps: 10800, adherence: 100, note: '' },
  { id: 'd22', date: '2026-12-12', weight: 71.7, sleepHours: 7.3, sleepQuality: 3, steps: 9900, adherence: 95, note: '' },
  { id: 'd23', date: '2026-12-13', weight: 72.0, sleepHours: 7.4, sleepQuality: 4, steps: 10200, adherence: 95, note: 'Guter Start in die Woche' },
  { id: 'd24', date: '2026-12-14', weight: 72.0, sleepHours: 7.8, sleepQuality: 4, steps: 11000, adherence: 100, note: 'Beine leicht schwer' },
  { id: 'd25', date: '2026-12-15', weight: 72.5, sleepHours: 7.2, sleepQuality: 3, steps: 9800, adherence: 95, note: '' },
  { id: 'd26', date: '2026-12-16', weight: 72.3, sleepHours: 7.9, sleepQuality: 5, steps: 10500, adherence: 100, note: 'Pump war stark' },
  { id: 'd27', date: '2026-12-17', weight: 72.3, sleepHours: 7.6, sleepQuality: 4, steps: 11200, adherence: 100, note: '' },
  { id: 'd28', date: '2026-12-18', weight: 72.6, sleepHours: 7.5, sleepQuality: 4, steps: 10400, adherence: 98, note: 'Saubere Technik' },
  { id: 'd29', date: '2026-12-19', weight: 72.5, sleepHours: 8.1, sleepQuality: 5, steps: 10800, adherence: 100, note: 'Volle Energie' }
];

const INITIAL_WORKOUT_TEMPLATES = {
  upper_a: {
    id: 'upper_a',
    name: 'Upper A',
    subtitle: 'Schulter, Rücken, Brust & Arme',
    exercises: [
      { id: 'ua_1', name: 'Seitheben Maschine', range: '4x 8-11', maxRep: 11, setting: 'Sitz 3, Griff 1', note: 'Nicht greifen', lastSets: [{ w: 60, r: 10, rir: 0 }, { w: 60, r: 8, rir: 0 }, { w: 50, r: 10, rir: 1 }, { w: 50, r: 9, rir: 1 }] },
      { id: 'ua_2', name: 'Lat Neutral', range: '3x 7-11', maxRep: 11, setting: 'Standard', note: '', lastSets: [{ w: 86, r: 11, rir: 0 }, { w: 86, r: 10, rir: 0 }, { w: 86, r: 8, rir: 1 }] },
      { id: 'ua_3', name: 'Trap Row', range: '3x 7-11', maxRep: 11, setting: 'Sitz 3, Brustpolster 1', note: 'linke Seite ≠ rechts', lastSets: [{ w: 80, r: 10, rir: 1 }, { w: 80, r: 9, rir: 1 }, { w: 80, r: 8, rir: 0 }] },
      { id: 'ua_4', name: 'Incline Chest Press', range: '10-13, 2x 7-11', maxRep: 13, setting: 'Sitz 9, Schräge 8', note: 'Bizeps zusammen / Griff mittig', lastSets: [{ w: 25, r: 12, rir: 0 }, { w: 25, r: 9, rir: 0 }, { w: 25, r: 8, rir: 1 }] },
      { id: 'ua_5', name: 'Flat Chest', range: '2x 9-12', maxRep: 12, setting: 'Sitz 7', note: '', lastSets: [{ w: 20, r: 11, rir: 1 }, { w: 20, r: 10, rir: 1 }] },
      { id: 'ua_6', name: 'Trizeps Straight', range: '2x 7-10, 10-13', maxRep: 10, setting: 'Standard', note: '', lastSets: [{ w: 36, r: 9, rir: 0 }, { w: 36, r: 8, rir: 0 }, { w: 27, r: 11, rir: 0 }] },
      { id: 'ua_7', name: 'Preacher', range: '3x 9-13', maxRep: 13, setting: 'Sitz 7', note: 'Eindrehen', lastSets: [{ w: 50, r: 9, rir: 1 }, { w: 40, r: 10, rir: 0 }, { w: 40, r: 9, rir: 0 }] },
      { id: 'ua_8', name: 'Incline Curl', range: '3x 9-13', maxRep: 13, setting: '45°', note: 'Eindrehen', lastSets: [{ w: 12.5, r: 10, rir: 1 }, { w: 12.5, r: 9, rir: 0 }, { w: 12.5, r: 8, rir: 0 }] }
    ]
  },
  lower_a: {
    id: 'lower_a',
    name: 'Lower A',
    subtitle: 'Beinbeuger, Quads, Adduktor & Waden',
    exercises: [
      { id: 'la_1', name: 'Lying Curl', range: '2x 7-10', maxRep: 10, setting: '9/12', note: '', lastSets: [{ w: 65, r: 10, rir: 0 }, { w: 65, r: 9, rir: 0 }] },
      { id: 'la_2', name: 'Strecker', range: '2x 10-13', maxRep: 13, setting: '3/7', note: '2 s. oben', lastSets: [{ w: 75, r: 11, rir: 0 }, { w: 75, r: 11, rir: 0 }] },
      { id: 'la_3', name: 'Pendulum', range: '2x 6-9, 12-15', maxRep: 9, setting: 'Standard', note: '', lastSets: [{ w: 40, r: 5, rir: 0 }, { w: 30, r: 7, rir: 0 }, { w: 20, r: 13, rir: 0 }] },
      { id: 'la_4', name: 'Lying Legpress', range: '2x 7-11', maxRep: 11, setting: '1', note: '', lastSets: [{ w: 101, r: 13, rir: 0 }, { w: 101, r: 11, rir: 0 }] },
      { id: 'la_5', name: 'Standing Curl', range: '2x 8-13', maxRep: 13, setting: '3-3', note: '', lastSets: [{ w: 40, r: 10, rir: 1 }, { w: 40, r: 10, rir: 0 }] },
      { id: 'la_6', name: 'Adduktor', range: '7-11, 9-13', maxRep: 11, setting: '1', note: '1 sec.', lastSets: [{ w: 100, r: 11, rir: 0 }, { w: 100, r: 10, rir: 0 }] },
      { id: 'la_7', name: 'Calves', range: '3x 7-11', maxRep: 11, setting: '2', note: '2 sec. hold', lastSets: [{ w: 109, r: 11, rir: 0 }, { w: 109, r: 10, rir: 0 }, { w: 109, r: 9, rir: 0 }] },
      { id: 'la_8', name: 'Rear Delts', range: '3x 12-15', maxRep: 15, setting: '1', note: '', lastSets: [{ w: 45, r: 13, rir: 0 }, { w: 45, r: 13, rir: 0 }, { w: 45, r: 12, rir: 0 }] }
    ]
  },
  upper_b: {
    id: 'upper_b',
    name: 'Upper B',
    subtitle: 'Lateral, Lat, Brust & Arm-Verbund',
    exercises: [
      { id: 'ub_1', name: 'Seitheben KH', range: '3x 11-14', maxRep: 14, setting: 'Frei', note: '', lastSets: [{ w: 17.5, r: 11, rir: 0 }, { w: 15, r: 13, rir: 0 }, { w: 15, r: 12, rir: 0 }] },
      { id: 'ub_2', name: 'Latzug breit', range: '3x 7-10', maxRep: 10, setting: 'Breite Stange', note: '', lastSets: [{ w: 100, r: 7, rir: 1 }, { w: 86, r: 9, rir: 0 }, { w: 86, r: 8, rir: 0 }] },
      { id: 'ub_3', name: 'Lat Row', range: '2x 9-12', maxRep: 12, setting: 'alles oben', note: 'Kontraktion', lastSets: [{ w: 40, r: 11, rir: 0 }, { w: 40, r: 10, rir: 0 }] },
      { id: 'ub_4', name: 'Incline KH', range: '2x 9-12', maxRep: 12, setting: '30°', note: 'Brust anspannen', lastSets: [{ w: 37.5, r: 11, rir: 0 }, { w: 37.5, r: 9, rir: 0 }] },
      { id: 'ub_5', name: 'Cable Flies', range: '3x 10-13', maxRep: 13, setting: '17', note: '', lastSets: [{ w: 12.5, r: 12, rir: 0 }, { w: 12.5, r: 11, rir: 0 }, { w: 12.5, r: 10, rir: 0 }] },
      { id: 'ub_6', name: 'Trap Row', range: '6-9, 9-12', maxRep: 9, setting: 'Sitz 3, Brustpolster 1', note: '', lastSets: [{ w: 100, r: 6, rir: 0 }, { w: 80, r: 9, rir: 0 }] },
      { id: 'ub_7', name: 'Preacher', range: '2x 12-15', maxRep: 15, setting: 'Sitz 7', note: '', lastSets: [{ w: 50, r: 12, rir: 0 }, { w: 45, r: 12, rir: 0 }] },
      { id: 'ub_8', name: 'Tri', range: '3x 8-12', maxRep: 12, setting: 'Standard', note: 'Verbund mit Incline Curl', lastSets: [{ w: 36, r: 12, rir: 0 }, { w: 36, r: 10, rir: 0 }, { w: 32, r: 10, rir: 0 }] },
      { id: 'ub_9', name: 'Incline Curl', range: '3x 8-12', maxRep: 12, setting: '45°', note: 'Eindrehen', lastSets: [{ w: 12.5, r: 10, rir: 0 }, { w: 12.5, r: 9, rir: 0 }, { w: 12.5, r: 8, rir: 0 }] }
    ]
  },
  lower_b: {
    id: 'lower_b',
    name: 'Lower B',
    subtitle: 'Seated Curl, Hack, Matrix & Hips',
    exercises: [
      { id: 'lb_1', name: 'Legcurl seated', range: '2x 7-10, 10-13', maxRep: 10, setting: '8/10/2', note: 'Kein Schwung', lastSets: [{ w: 100, r: 8, rir: 0 }, { w: 100, r: 7, rir: 0 }, { w: 85, r: 12, rir: 0 }] },
      { id: 'lb_2', name: 'Hack', range: '2x 6-9', maxRep: 9, setting: '3 frei', note: 'Quad!', lastSets: [{ w: 130, r: 8, rir: 0 }, { w: 130, r: 7, rir: 1 }] },
      { id: 'lb_3', name: 'Matrix', range: '2x 7-11, 10-15', maxRep: 11, setting: '3', note: 'mehr Range nutzen', lastSets: [{ w: 160, r: 12, rir: 0 }, { w: 160, r: 11, rir: 0 }, { w: 160, r: 10, rir: 0 }] },
      { id: 'lb_4', name: 'Strecker', range: '3x 10-13', maxRep: 13, setting: '3/7', note: '', lastSets: [{ w: 70, r: 10, rir: 0 }, { w: 70, r: 8, rir: 0 }, { w: 65, r: 10, rir: 1 }] },
      { id: 'lb_5', name: 'Hips', range: '2x 9-13', maxRep: 13, setting: '5', note: '', lastSets: [{ w: 60, r: 9, rir: 2 }, { w: 60, r: 11, rir: 0 }] },
      { id: 'lb_6', name: 'Adduktor', range: '2x 10-13', maxRep: 13, setting: '1', note: '1s Hold', lastSets: [{ w: 100, r: 12, rir: 0 }, { w: 100, r: 10, rir: 0 }] },
      { id: 'lb_7', name: 'Rear Delts', range: '3x 12-15', maxRep: 15, setting: '1', note: '', lastSets: [{ w: 45, r: 12, rir: 1 }, { w: 45, r: 12, rir: 0 }, { w: 45, r: 11, rir: 0 }] }
    ]
  }
};

function makePlaceholderSvg(label, weight, date) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="520" viewBox="0 0 400 520">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#1e293b"/>
      </linearGradient>
    </defs>
    <rect width="400" height="520" fill="url(#bg)"/>
    <circle cx="200" cy="135" r="38" fill="#334155"/>
    <path d="M125 225 C125 185, 275 185, 275 225 L260 365 L235 365 L228 465 L205 465 L200 365 L195 465 L172 465 L165 365 L140 365 Z" fill="#334155"/>
    <rect x="24" y="24" width="352" height="472" rx="16" fill="none" stroke="#f59e0b" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="8 6"/>
    <text x="200" y="65" text-anchor="middle" fill="#fbbf24" font-family="sans-serif" font-size="18" font-weight="bold">${label}</text>
    <text x="200" y="485" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="14">${date} · ${weight} kg</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const INITIAL_WEEKLY_CHECKINS = [
  {
    id: 'w1',
    date: '2026-11-29',
    weight: 72.4,
    note: 'Start-Referenz Aufbau',
    photos: POSES.reduce((acc, pose) => {
      acc[pose] = makePlaceholderSvg(pose, '72.4', '29.11.2026');
      return acc;
    }, {})
  },
  {
    id: 'w2',
    date: '2026-12-19',
    weight: 72.5,
    note: 'Aktuelle Form, prallere Schultern',
    photos: POSES.reduce((acc, pose) => {
      acc[pose] = makePlaceholderSvg(pose, '72.5', '19.12.2026');
      return acc;
    }, {})
  }
];

// ============================================================
// SVG-GEWICHTSDIAGRAMM (OHNE EXTERNE BIBLIOTHEKEN)
// ============================================================
function WeightTrendSvg({ data }) {
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <div className="h-44 flex items-center justify-center text-sm text-slate-400">
        Noch keine Gewichtsdaten vorhanden.
      </div>
    );
  }

  const width = 680;
  const height = 210;
  const padX = 36;
  const padY = 24;
  const weights = data.map((d) => Number(d?.weight || 0));
  const minW = Math.floor(Math.min(...weights) * 2 - 1) / 2;
  const maxW = Math.ceil(Math.max(...weights) * 2 + 1) / 2;
  const spanW = Math.max(0.5, maxW - minW);

  const getX = (idx) => {
    if (data.length === 1) return width / 2;
    return padX + (idx / (data.length - 1)) * (width - padX * 2);
  };
  const getY = (val) => {
    return height - padY - ((val - minW) / spanW) * (height - padY * 2);
  };

  const points = data.map((d, i) => `${getX(i).toFixed(1)},${getY(Number(d?.weight || 0)).toFixed(1)}`).join(' ');
  const areaPoints = `${padX},${height - padY} ${points} ${getX(data.length - 1).toFixed(1)},${height - padY}`;
  const midW = (minW + maxW) / 2;

  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 sm:h-52">
        <defs>
          <linearGradient id="weightArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[minW, midW, maxW].map((tick, idx) => (
          <g key={idx}>
            <line x1={padX} y1={getY(tick)} x2={width - padX} y2={getY(tick)} stroke="#334155" strokeDasharray="4 4" strokeWidth="1" />
            <text x={4} y={getY(tick) + 4} fill="#94a3b8" fontSize="11">{tick.toFixed(1)}</text>
          </g>
        ))}
        <polygon points={areaPoints} fill="url(#weightArea)" />
        <polyline fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" points={points} />
        {data.map((d, i) => {
          const isEdge = i === 0 || i === data.length - 1;
          return (
            <circle
              key={d?.id || i}
              cx={getX(i)}
              cy={getY(Number(d?.weight || 0))}
              r={isEdge ? 4.5 : 2.5}
              fill={isEdge ? '#fbbf24' : '#0f172a'}
              stroke="#f59e0b"
              strokeWidth="2"
            />
          );
        })}
      </svg>
      <div className="flex justify-between text-[11px] text-slate-400 px-2 mt-1">
        <span>{data[0]?.date}</span>
        <span>{data[Math.floor(data.length / 2)]?.date}</span>
        <span>{data[data.length - 1]?.date}</span>
      </div>
    </div>
  );
}

// ============================================================
// HAUPTKOMPONENTE
// ============================================================
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState('');

  // Persistente States
  const [phase, setPhase] = useState(() => safeLoad(STORAGE_KEYS.phase, 'Aufbau'));
  const [macros, setMacros] = useState(() => safeLoad(STORAGE_KEYS.macros, INITIAL_MACROS));
  const [macroDayType, setMacroDayType] = useState('training');
  const [editingMacros, setEditingMacros] = useState(false);
  const [macroDraft, setMacroDraft] = useState(INITIAL_MACROS);

  const [dailyCheckins, setDailyCheckins] = useState(() => safeLoad(STORAGE_KEYS.daily, INITIAL_DAILY_CHECKINS));
  const [workoutTemplates, setWorkoutTemplates] = useState(() => safeLoad(STORAGE_KEYS.workouts, INITIAL_WORKOUT_TEMPLATES));
  const [workoutHistory, setWorkoutHistory] = useState(() => safeLoad(STORAGE_KEYS.history, []));
  const [nextSplitId, setNextSplitId] = useState(() => safeLoad(STORAGE_KEYS.nextSplit, 'upper_a'));
  const [weeklyCheckins, setWeeklyCheckins] = useState(() => safeLoad(STORAGE_KEYS.weekly, INITIAL_WEEKLY_CHECKINS));

  // Quote-State
  const dayOfYear = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now - start) / 86400000);
  }, []);
  const [quoteIdx, setQuoteIdx] = useState(dayOfYear % QUOTES.length);

  // Workout-Logging-States
  const [selectedSplit, setSelectedSplit] = useState(() => safeLoad(STORAGE_KEYS.nextSplit, 'upper_a'));
  const [sessionSets, setSessionSets] = useState({});
  const [revealedSets, setRevealedSets] = useState({});
  const [editingSettingExId, setEditingSettingExId] = useState(null);
  const [settingDraft, setSettingDraft] = useState('');

  // Daily-Formular
  const [dailyForm, setDailyForm] = useState({
    date: new Date().toISOString().split('T')[0],
    weight: '72.5',
    sleepHours: '7.5',
    sleepQuality: 4,
    steps: '10500',
    adherence: 100,
    note: ''
  });

  // Weekly Check-in & Kamera-States
  const [selectedPose, setSelectedPose] = useState(POSES[0]);
  const [compareMode, setCompareMode] = useState('side'); // 'side' | 'slider'
  const [sliderPos, setSliderPos] = useState(50);
  const [compareLeftId, setCompareLeftId] = useState(weeklyCheckins[0]?.id || 'w1');
  const [compareRightId, setCompareRightId] = useState(weeklyCheckins[weeklyCheckins.length - 1]?.id || 'w2');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [facingMode, setFacingMode] = useState('user');
  const [countdown, setCountdown] = useState(0);
  const [newWeekDate, setNewWeekDate] = useState(new Date().toISOString().split('T')[0]);
  const [newWeekWeight, setNewWeekWeight] = useState('72.5');
  const [newWeekNote, setNewWeekNote] = useState('');
  const [draftPhotos, setDraftPhotos] = useState({});

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  // Sync in localStorage
  useEffect(() => safeSave(STORAGE_KEYS.phase, phase), [phase]);
  useEffect(() => safeSave(STORAGE_KEYS.macros, macros), [macros]);
  useEffect(() => safeSave(STORAGE_KEYS.daily, dailyCheckins), [dailyCheckins]);
  useEffect(() => safeSave(STORAGE_KEYS.workouts, workoutTemplates), [workoutTemplates]);
  useEffect(() => safeSave(STORAGE_KEYS.history, workoutHistory), [workoutHistory]);
  useEffect(() => safeSave(STORAGE_KEYS.nextSplit, nextSplitId), [nextSplitId]);
  useEffect(() => safeSave(STORAGE_KEYS.weekly, weeklyCheckins), [weeklyCheckins]);

  // Kamera sauber beenden beim Unmount oder Tab-Wechsel
  useEffect(() => {
    if (activeTab !== 'weekly' && cameraActive) {
      stopCamera();
    }
    return () => stopCamera();
  }, [activeTab]);

  // Session-Inputs initialisieren, wenn Einheit gewechselt wird (Gewicht vorausgefüllt, Reps leer/blind)
  useEffect(() => {
    const tpl = workoutTemplates?.[selectedSplit];
    if (!tpl) return;
    const initSets = {};
    (tpl.exercises || []).forEach((ex) => {
      initSets[ex.id] = (ex.lastSets || []).map((s) => ({
        weight: String(s?.w ?? ''),
        reps: '',
        rir: '1'
      }));
    });
    setSessionSets(initSets);
    setRevealedSets({});
    setEditingSettingExId(null);
  }, [selectedSplit, workoutTemplates]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  // ============================================================
  // BERECHNETE WERTE (DASHBOARD & COACH)
  // ============================================================
  const sortedDailyAsc = useMemo(() => {
    return [...(dailyCheckins || [])].sort((a, b) => (a?.date || '').localeCompare(b?.date || ''));
  }, [dailyCheckins]);

  const sortedDailyDesc = useMemo(() => [...sortedDailyAsc].reverse(), [sortedDailyAsc]);

  const countdownInfo = useMemo(() => {
    const now = new Date();
    const diffMs = TARGET_DATE.getTime() - now.getTime();
    const days = Math.max(0, Math.ceil(diffMs / 86400000));
    const weeks = Math.floor(days / 7);
    const totalPrepMs = TARGET_DATE.getTime() - PHASE_AUFBAU_START.getTime();
    const elapsedMs = Math.max(0, now.getTime() - PHASE_AUFBAU_START.getTime());
    const progress = Math.min(100, Math.max(0, (elapsedMs / totalPrepMs) * 100));
    return { days, weeks, progress };
  }, []);

  const stats = useMemo(() => {
    const count = sortedDailyAsc.length;
    if (count === 0) {
      return { startWeight: 71.0, currentWeight: 72.5, diff: 1.5, avgSleep: 7.5, avgSteps: 10000, avgAdherence: 95 };
    }
    const startWeight = Number(sortedDailyAsc[0]?.weight || 0);
    const currentWeight = Number(sortedDailyAsc[count - 1]?.weight || 0);
    const last7 = sortedDailyAsc.slice(-7);
    const avgSleep = last7.reduce((sum, d) => sum + Number(d?.sleepHours || 0), 0) / last7.length;
    const avgSteps = Math.round(last7.reduce((sum, d) => sum + Number(d?.steps || 0), 0) / last7.length);
    const avgAdherence = Math.round(last7.reduce((sum, d) => sum + Number(d?.adherence || 0), 0) / last7.length);
    return {
      startWeight,
      currentWeight,
      diff: currentWeight - startWeight,
      avgSleep,
      avgSteps,
      avgAdherence
    };
  }, [sortedDailyAsc]);

  const coachAnalysis = useMemo(() => {
    const weightGainGood = phase === 'Aufbau' ? stats.diff >= 0.4 && stats.diff <= 2.5 : stats.diff <= -0.2;
    const sleepOk = stats.avgSleep >= 7.2;
    const adherenceOk = stats.avgAdherence >= 90;

    // Trainings- & RIR-Auswertung
    let totalRir = 0;
    let rirCount = 0;
    const readyToIncrease = [];
    const latestSession = workoutHistory?.[0];

    if (latestSession?.exercises) {
      latestSession.exercises.forEach((ex) => {
        (ex.sets || []).forEach((s) => {
          const rirNum = Number(s?.rir);
          if (!Number.isNaN(rirNum)) {
            totalRir += rirNum;
            rirCount += 1;
          }
          if (Number(s?.reps) >= Number(ex.maxRep || 12) && rirNum <= 1) {
            readyToIncrease.push(`${ex.name} (${s.weight} kg × ${s.reps}, RIR ${rirNum})`);
          }
        });
      });
    } else {
      // Fallback: Basis-Template analysieren
      Object.values(workoutTemplates || {}).forEach((tpl) => {
        (tpl?.exercises || []).forEach((ex) => {
          const first = ex?.lastSets?.[0];
          if (first) {
            totalRir += Number(first.rir ?? 0);
            rirCount += 1;
            if (Number(first.r) >= Number(ex.maxRep || 12) && Number(first.rir ?? 1) <= 1) {
              readyToIncrease.push(`${ex.name} (${tpl.name})`);
            }
          }
        });
      });
    }

    const avgRir = rirCount > 0 ? totalRir / rirCount : 0.6;
    const insights = [];

    if (phase === 'Aufbau') {
      insights.push({
        type: weightGainGood ? 'good' : 'warn',
        title: `Gewichtstrend: ${stats.diff >= 0 ? '+' : ''}${stats.diff.toFixed(1)} kg in 4 Wochen`,
        text: weightGainGood
          ? 'Perfektes Aufbau-Tempo für maximale Muskelmasse bei sauberer Form.'
          : 'Gewichtstrend liegt leicht außerhalb des idealen Aufbau-Korridors (+0.4 bis +2.0 kg/Monat). Kalorien ggf. um ±150 kcal anpassen.'
      });
    } else {
      insights.push({
        type: weightGainGood ? 'good' : 'warn',
        title: `Prep-Trend: ${stats.diff >= 0 ? '+' : ''}${stats.diff.toFixed(1)} kg`,
        text: weightGainGood
          ? 'Gewicht bewegt sich kontrolliert Richtung Bühnenziel (65–67 kg).'
          : 'In der Prep sollte der Trend klar abwärts zeigen. Schritte erhöhen oder Kalorien senken.'
      });
    }

    insights.push({
      type: sleepOk ? 'good' : 'warn',
      title: `Schlaf-Ø (7 Tage): ${stats.avgSleep.toFixed(1)} h`,
      text: sleepOk
        ? 'Sehr starke Regeneration. Ideal für Progression im 4er-Split.'
        : 'Unter 7,2 h Schlaf leidet die Kraftentwicklung und Regeneration. Abendroutine priorisieren.'
    });

    insights.push({
      type: adherenceOk ? 'good' : 'warn',
      title: `Makro-Adherence: ${stats.avgAdherence}%`,
      text: adherenceOk
        ? 'Konstanz ist on point – genau so gewinnt man eine Prep.'
        : 'Adherence unter 90%. Meal-Prep für Trainingstage vorbereiten.'
    });

    insights.push({
      type: avgRir <= 1.8 ? 'good' : 'warn',
      title: `Trainingsintensität: Ø-RIR ${avgRir.toFixed(1)}`,
      text:
        avgRir <= 1.8
          ? 'Du trainierst sauber nah am Muskelversagen. Keine verschwendeten Sätze.'
          : 'Ø-RIR ist relativ hoch (≥ 2). Geh in den Arbeitssätzen näher ans Versagen (RIR 0–1).'
    });

    return { insights, avgRir, readyToIncrease: readyToIncrease.slice(0, 5) };
  }, [phase, stats, workoutHistory, workoutTemplates]);

  // ============================================================
  // WORKOUT-AKTIONEN
  // ============================================================
  const updateSetField = (exId, idx, field, value) => {
    setSessionSets((prev) => {
      const list = [...(prev[exId] || [])];
      if (!list[idx]) return prev;
      list[idx] = { ...list[idx], [field]: value };
      return { ...prev, [exId]: list };
    });
  };

  const toggleRevealSet = (exId, idx) => {
    const key = `${exId}_${idx}`;
    setRevealedSets((prev) => ({ ...prev, [key]: true }));
  };

  const saveExerciseSetting = (exId) => {
    setWorkoutTemplates((prev) => {
      const tpl = prev?.[selectedSplit];
      if (!tpl) return prev;
      const updatedExercises = (tpl.exercises || []).map((ex) =>
        ex.id === exId ? { ...ex, setting: settingDraft } : ex
      );
      return { ...prev, [selectedSplit]: { ...tpl, exercises: updatedExercises } };
    });
    setEditingSettingExId(null);
    showToast('Maschinen-Setting gespeichert');
  };

  const saveWorkoutSession = () => {
    const tpl = workoutTemplates?.[selectedSplit];
    if (!tpl) return;

    const loggedExercises = (tpl.exercises || []).map((ex) => {
      const currentSets = sessionSets[ex.id] || [];
      return {
        id: ex.id,
        name: ex.name,
        maxRep: ex.maxRep,
        sets: currentSets.map((s, i) => ({
          weight: Number(s.weight) || ex.lastSets?.[i]?.w || 0,
          reps: Number(s.reps) || ex.lastSets?.[i]?.r || 0,
          rir: Number(s.rir)
        }))
      };
    });

    const newEntry = {
      id: `wh_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      splitId: selectedSplit,
      splitName: tpl.name,
      exercises: loggedExercises
    };

    setWorkoutHistory((prev) => [newEntry, ...(prev || [])]);

    // Letzte Sätze als neue Basis übernehmen
    setWorkoutTemplates((prev) => {
      const currTpl = prev?.[selectedSplit];
      if (!currTpl) return prev;
      const nextExercises = (currTpl.exercises || []).map((ex, eIdx) => ({
        ...ex,
        lastSets: loggedExercises[eIdx].sets.map((s) => ({ w: s.weight, r: s.reps, rir: s.rir }))
      }));
      return { ...prev, [selectedSplit]: { ...currTpl, exercises: nextExercises } };
    });

    const currOrderIdx = SPLIT_ORDER.indexOf(selectedSplit);
    const upcomingId = SPLIT_ORDER[(currOrderIdx + 1) % SPLIT_ORDER.length];
    setNextSplitId(upcomingId);
    setSelectedSplit(upcomingId);
    showToast(`${tpl.name} gespeichert! Nächste Einheit: ${workoutTemplates?.[upcomingId]?.name}`);
  };

  // ============================================================
  // DAILY CHECK-IN AKTIONEN
  // ============================================================
  const addDailyCheckin = (e) => {
    e.preventDefault();
    const entry = {
      id: `d_${Date.now()}`,
      date: dailyForm.date || new Date().toISOString().split('T')[0],
      weight: Number(dailyForm.weight) || 72.5,
      sleepHours: Number(dailyForm.sleepHours) || 7.5,
      sleepQuality: Number(dailyForm.sleepQuality) || 4,
      steps: Number(dailyForm.steps) || 10000,
      adherence: Number(dailyForm.adherence) || 100,
      note: dailyForm.note || ''
    };
    setDailyCheckins((prev) => {
      const filtered = (prev || []).filter((item) => item.date !== entry.date);
      return [...filtered, entry];
    });
    setDailyForm((prev) => ({ ...prev, note: '' }));
    showToast('Daily Check-in gespeichert');
  };

  const deleteDailyCheckin = (id) => {
    setDailyCheckins((prev) => (prev || []).filter((item) => item.id !== id));
    showToast('Eintrag gelöscht');
  };

  // ============================================================
  // WEEKLY CHECK-IN & KAMERA (SAFE)
  // ============================================================
  const stopCamera = () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      setCameraActive(false);
      setCountdown(0);
    } catch (e) {
      // ignore
    }
  };

  const startCamera = async (mode = facingMode) => {
    setCameraError('');
    try {
      if (!navigator?.mediaDevices?.getUserMedia) {
        setCameraError('Kamera wird in dieser Vorschau/Browser-Umgebung nicht unterstützt. Nutze einfach den Foto-Upload.');
        return;
      }
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode },
        audio: false
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch (err) {
      setCameraError('Kamera-Zugriff blockiert oder nicht verfügbar. Bitte nutze den Foto-Upload.');
      setCameraActive(false);
    }
  };

  const capturePhoto = (delaySec = 0) => {
    if (!cameraActive || !videoRef.current) return;
    if (delaySec > 0) {
      setCountdown(delaySec);
      let rem = delaySec;
      const timer = setInterval(() => {
        rem -= 1;
        setCountdown(rem);
        if (rem <= 0) {
          clearInterval(timer);
          takeSnapshot();
        }
      }, 1000);
    } else {
      takeSnapshot();
    }
  };

  const takeSnapshot = () => {
    try {
      const video = videoRef.current;
      if (!video) return;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 800;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      setDraftPhotos((prev) => ({ ...prev, [selectedPose]: dataUrl }));
      showToast(`Foto für "${selectedPose}" aufgenommen`);
    } catch (e) {
      setCameraError('Foto konnte nicht erstellt werden.');
    }
  };

  const handleFileUpload = (e) => {
    const file = e?.target?.files?.[0];
    if (!file) return;
    try {
      const reader = new FileReader();
      reader.onload = () => {
        setDraftPhotos((prev) => ({ ...prev, [selectedPose]: String(reader.result || '') }));
        showToast(`Foto für "${selectedPose}" hochgeladen`);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      showToast('Fehler beim Laden des Bildes');
    }
  };

  const saveWeeklyCheckin = () => {
    const id = `w_${Date.now()}`;
    const photos = POSES.reduce((acc, pose) => {
      acc[pose] = draftPhotos[pose] || makePlaceholderSvg(pose, newWeekWeight || '72.5', newWeekDate);
      return acc;
    }, {});
    const entry = {
      id,
      date: newWeekDate,
      weight: Number(newWeekWeight) || 72.5,
      note: newWeekNote || 'Weekly Check-in',
      photos
    };
    setWeeklyCheckins((prev) => [...(prev || []), entry]);
    setCompareRightId(id);
    setDraftPhotos({});
    setNewWeekNote('');
    stopCamera();
    showToast('Weekly Check-in gespeichert');
  };

  const leftCheckin = weeklyCheckins.find((w) => w.id === compareLeftId) || weeklyCheckins[0];
  const rightCheckin = weeklyCheckins.find((w) => w.id === compareRightId) || weeklyCheckins[weeklyCheckins.length - 1];
  const activeMacros = macros?.[macroDayType] || INITIAL_MACROS.training;

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'workouts', label: 'Workouts', icon: Dumbbell },
    { id: 'daily', label: 'Daily Check-in', icon: CalendarCheck2 },
    { id: 'weekly', label: 'Weekly', icon: Camera },
    { id: 'coach', label: 'Coach', icon: Sparkles }
  ];

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans pb-20 md:pb-8">
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">Road to SNBF &apos;27</h1>
              <p className="text-[11px] text-amber-400 font-medium">
                Samstag, 6. November 2027 · noch {countdownInfo.days} Tage
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    active ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* TOAST */}
      {toast && (
        <div className="fixed top-16 right-4 z-50 bg-emerald-500 text-slate-950 px-4 py-2 rounded-xl text-sm font-semibold shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {toast}
        </div>
      )}

      {/* MAIN */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-5 space-y-5">
        {/* ======================== 1. DASHBOARD ======================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-5">
            {/* Hero Countdown + Phase */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                      <Target className="w-3.5 h-3.5" />
                      Ziel: SNBF · 6. Nov. 2027
                    </span>
                    <div className="mt-3 flex items-baseline gap-3">
                      <span className="text-4xl sm:text-5xl font-black text-white tabular-nums">{countdownInfo.days}</span>
                      <span className="text-slate-400 text-sm">Tage ({countdownInfo.weeks} Wochen)</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {['Aufbau', 'Prep'].map((p) => (
                      <button
                        key={p}
                        onClick={() => setPhase(p)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          phase === p ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                    <span>Aktuelle Phase: <strong className="text-emerald-400">{phase}</strong> {phase === 'Aufbau' ? '(bis ca. April 2027)' : '(bis 6. Nov. 2027)'}</span>
                    <span>{countdownInfo.progress.toFixed(0)}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-500"
                      style={{ width: `${countdownInfo.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Daily Motivation Quote */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-900/60 border border-amber-500/25 rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">Daily Legend Quote</span>
                    <button
                      onClick={() => setQuoteIdx((prev) => (prev + 1) % QUOTES.length)}
                      className="text-xs text-slate-400 hover:text-amber-400 flex items-center gap-1 transition"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Nächstes
                    </button>
                  </div>
                  <p className="mt-3 text-sm sm:text-base text-slate-100 italic leading-relaxed">
                    &ldquo;{QUOTES[quoteIdx]?.text}&rdquo;
                  </p>
                </div>
                <p className="text-xs font-semibold text-amber-400">— {QUOTES[quoteIdx]?.author}</p>
              </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400 flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-amber-400" /> Aktuelles Gewicht</p>
                <p className="text-2xl font-bold text-white mt-1 tabular-nums">{stats.currentWeight.toFixed(1)} kg</p>
                <p className="text-xs text-emerald-400 mt-0.5">{stats.diff >= 0 ? '+' : ''}{stats.diff.toFixed(1)} kg seit 20.11.</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400 flex items-center gap-1.5"><Moon className="w-3.5 h-3.5 text-sky-400" /> Schlaf-Ø (7 Tage)</p>
                <p className="text-2xl font-bold text-white mt-1 tabular-nums">{stats.avgSleep.toFixed(1)} h</p>
                <p className="text-xs text-slate-400 mt-0.5">Ziel: ≥ 7.5 h</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400 flex items-center gap-1.5"><Footprints className="w-3.5 h-3.5 text-emerald-400" /> Schritte-Ø (7 Tage)</p>
                <p className="text-2xl font-bold text-white mt-1 tabular-nums">{stats.avgSteps.toLocaleString('de-DE')}</p>
                <p className="text-xs text-slate-400 mt-0.5">Ziel: 10.000+</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400 flex items-center gap-1.5"><Flame className="w-3.5 h-3.5 text-amber-400" /> Makro-Adherence</p>
                <p className="text-2xl font-bold text-white mt-1 tabular-nums">{stats.avgAdherence}%</p>
                <p className="text-xs text-emerald-400 mt-0.5">Ø der letzten 7 Tage</p>
              </div>
            </div>

            {/* Chart + Makros */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-white">Gewichtsverlauf</h3>
                    <p className="text-xs text-slate-400">
                      Bühnenziel: {STAGE_WEIGHT_MIN}–{STAGE_WEIGHT_MAX} kg · Messung {BODY_COMP_REF.date}: {BODY_COMP_REF.muscle} kg Muskeln, {BODY_COMP_REF.fat} kg Fett
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-slate-400">Start: <strong className="text-white tabular-nums">{stats.startWeight.toFixed(1)} kg</strong></span>
                    <span className="text-slate-400">Aktuell: <strong className="text-amber-400 tabular-nums">{stats.currentWeight.toFixed(1)} kg</strong></span>
                  </div>
                </div>
                <WeightTrendSvg data={sortedDailyAsc} />
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-white">Tagesmakros</h3>
                  <button
                    onClick={() => {
                      setMacroDraft(macros);
                      setEditingMacros((v) => !v);
                    }}
                    className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    {editingMacros ? 'Abbrechen' : 'Bearbeiten'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  <button
                    onClick={() => setMacroDayType('training')}
                    className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                      macroDayType === 'training' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    Trainingstag
                  </button>
                  <button
                    onClick={() => setMacroDayType('rest')}
                    className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                      macroDayType === 'rest' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
                    }`}
                  >
                    Restday
                  </button>
                </div>

                {!editingMacros ? (
                  <div className="space-y-3">
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-center">
                      <span className="text-xs text-slate-400">Kalorienziel</span>
                      <p className="text-2xl font-black text-amber-400 tabular-nums">
                        {Number(activeMacros.calories).toLocaleString('de-DE')} kcal
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                        <p className="text-[11px] text-slate-400">Carbs</p>
                        <p className="text-base font-bold text-white tabular-nums">{activeMacros.carbs}g</p>
                      </div>
                      <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                        <p className="text-[11px] text-slate-400">Protein</p>
                        <p className="text-base font-bold text-emerald-400 tabular-nums">{activeMacros.protein}g</p>
                      </div>
                      <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                        <p className="text-[11px] text-slate-400">Fett</p>
                        <p className="text-base font-bold text-amber-300 tabular-nums">{activeMacros.fats}g</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {['calories', 'carbs', 'protein', 'fats'].map((field) => (
                      <div key={field} className="flex items-center justify-between gap-2">
                        <label className="text-xs text-slate-300 capitalize">
                          {field === 'calories' ? 'Kalorien' : field === 'carbs' ? 'Carbs (g)' : field === 'protein' ? 'Protein (g)' : 'Fett (g)'}
                        </label>
                        <input
                          type="number"
                          value={macroDraft?.[macroDayType]?.[field] ?? 0}
                          onChange={(e) =>
                            setMacroDraft((prev) => ({
                              ...prev,
                              [macroDayType]: { ...prev[macroDayType], [field]: Number(e.target.value) }
                            }))
                          }
                          className="w-24 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-sm text-right text-white"
                        />
                      </div>
                    ))}
                    <button
                      onClick={() => {
                        setMacros(macroDraft);
                        setEditingMacros(false);
                        showToast('Makros aktualisiert');
                      }}
                      className="w-full py-2 rounded-xl bg-amber-500 text-slate-950 font-semibold text-sm flex items-center justify-center gap-1.5"
                    >
                      <Save className="w-4 h-4" />
                      Speichern
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ======================== 2. WORKOUTS ======================== */}
        {activeTab === 'workouts' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {SPLIT_ORDER.map((id) => {
                const tpl = workoutTemplates?.[id];
                const isSelected = selectedSplit === id;
                const isNext = nextSplitId === id;
                return (
                  <button
                    key={id}
                    onClick={() => setSelectedSplit(id)}
                    className={`relative p-3.5 rounded-2xl border text-left transition ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {isNext && (
                      <span className="absolute top-2 right-2 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950">
                        Next
                      </span>
                    )}
                    <p className="font-bold text-sm">{tpl?.name}</p>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{tpl?.subtitle}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Dumbbell className="w-5 h-5 text-amber-400" />
                  {workoutTemplates?.[selectedSplit]?.name}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Blind-Logging aktiv: Arbeitsgewicht ist vorausgefüllt, <strong className="text-amber-400">Reps bleiben bis zum Abschließen verdeckt</strong>.
                </p>
              </div>
              <button
                onClick={saveWorkoutSession}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                <Save className="w-4 h-4" />
                Einheit speichern
              </button>
            </div>

            <div className="space-y-3">
              {(workoutTemplates?.[selectedSplit]?.exercises || []).map((ex) => {
                const sets = sessionSets[ex.id] || [];
                const isEditingSetting = editingSettingExId === ex.id;
                return (
                  <div key={ex.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-white">{ex.name}</h3>
                          <span className="text-[11px] font-semibold bg-slate-800 text-amber-300 px-2 py-0.5 rounded-md">
                            {ex.range}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-400">
                          {isEditingSetting ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={settingDraft}
                                onChange={(e) => setSettingDraft(e.target.value)}
                                className="bg-slate-950 border border-amber-500 rounded-lg px-2 py-1 text-xs text-white"
                              />
                              <button onClick={() => saveExerciseSetting(ex.id)} className="text-emerald-400 font-semibold">
                                Speichern
                              </button>
                              <button onClick={() => setEditingSettingExId(null)} className="text-slate-400">
                                Abbruch
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingSettingExId(ex.id);
                                setSettingDraft(ex.setting || '');
                              }}
                              className="inline-flex items-center gap-1 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded-md hover:border-amber-500/50 transition"
                            >
                              <span>Setting: <strong className="text-slate-200">{ex.setting || '—'}</strong></span>
                              <Edit3 className="w-3 h-3 text-amber-400" />
                            </button>
                          )}
                          {ex.note && <span className="text-amber-400/90 italic">Note: {ex.note}</span>}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {sets.map((s, idx) => {
                        const revealed = Boolean(revealedSets[`${ex.id}_${idx}`]);
                        const prev = ex.lastSets?.[idx];
                        const diffReps = revealed && prev ? (Number(s.reps) || 0) - Number(prev.r || 0) : null;
                        return (
                          <div
                            key={idx}
                            className="grid grid-cols-12 gap-2 items-center bg-slate-950 border border-slate-800/80 rounded-xl p-2"
                          >
                            <span className="col-span-2 sm:col-span-1 text-xs font-bold text-slate-400 text-center">
                              S{idx + 1}
                            </span>

                            <div className="col-span-3 sm:col-span-2">
                              <input
                                type="number"
                                step="0.5"
                                value={s.weight}
                                onChange={(e) => updateSetField(ex.id, idx, 'weight', e.target.value)}
                                placeholder="kg"
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-sm text-white text-center"
                              />
                              <p className="text-[10px] text-slate-500 text-center mt-0.5">kg</p>
                            </div>

                            <div className="col-span-3 sm:col-span-2">
                              <input
                                type="number"
                                value={s.reps}
                                onChange={(e) => updateSetField(ex.id, idx, 'reps', e.target.value)}
                                placeholder="Reps"
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-sm text-white text-center"
                              />
                              <p className="text-[10px] text-slate-500 text-center mt-0.5">
                                Letzte: {revealed ? (prev ? `${prev.r} Wdh.` : '—') : '???'}
                              </p>
                            </div>

                            <div className="col-span-2 sm:col-span-2">
                              <select
                                value={s.rir}
                                onChange={(e) => updateSetField(ex.id, idx, 'rir', e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-1.5 py-1.5 text-sm text-white text-center"
                              >
                                {[0, 1, 2, 3, 4].map((val) => (
                                  <option key={val} value={val}>RIR {val}</option>
                                ))}
                              </select>
                              <p className="text-[10px] text-slate-500 text-center mt-0.5">Reserve</p>
                            </div>

                            <div className="col-span-12 sm:col-span-5 flex items-center justify-end gap-2">
                              {!revealed ? (
                                <button
                                  onClick={() => toggleRevealSet(ex.id, idx)}
                                  className="w-full sm:w-auto px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center justify-center gap-1.5"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  Satz abschließen
                                </button>
                              ) : (
                                <div className="flex items-center gap-2 text-xs">
                                  <span className="text-slate-400">
                                    Vorher: {prev ? `${prev.w}kg × ${prev.r} (RIR ${prev.rir ?? 0})` : '—'}
                                  </span>
                                  {s.reps && prev && (
                                    <span
                                      className={`px-2 py-0.5 rounded font-bold ${
                                        diffReps > 0
                                          ? 'bg-emerald-500/20 text-emerald-400'
                                          : diffReps === 0
                                          ? 'bg-amber-500/20 text-amber-300'
                                          : 'bg-rose-500/20 text-rose-400'
                                      }`}
                                    >
                                      {diffReps > 0 ? `+${diffReps}` : diffReps === 0 ? '=' : diffReps}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ======================== 3. DAILY CHECK-IN ======================== */}
        {activeTab === 'daily' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <form onSubmit={addDailyCheckin} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 h-fit">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <CalendarCheck2 className="w-5 h-5 text-emerald-400" />
                Daily Check-in eintragen
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Datum</label>
                  <input
                    type="date"
                    value={dailyForm.date}
                    onChange={(e) => setDailyForm((p) => ({ ...p, date: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Morgen-Gewicht (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={dailyForm.weight}
                    onChange={(e) => setDailyForm((p) => ({ ...p, weight: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Schlaf (Stunden)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={dailyForm.sleepHours}
                    onChange={(e) => setDailyForm((p) => ({ ...p, sleepHours: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Schritte</label>
                  <input
                    type="number"
                    value={dailyForm.steps}
                    onChange={(e) => setDailyForm((p) => ({ ...p, steps: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Makro-Adherence</span>
                  <span className="font-bold text-amber-400">{dailyForm.adherence}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={dailyForm.adherence}
                  onChange={(e) => setDailyForm((p) => ({ ...p, adherence: Number(e.target.value) }))}
                  className="w-full accent-amber-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Schlafqualität (1–5)</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setDailyForm((p) => ({ ...p, sleepQuality: q }))}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition ${
                        dailyForm.sleepQuality === q
                          ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                          : 'bg-slate-950 border-slate-700 text-slate-400'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Notiz</label>
                <input
                  type="text"
                  value={dailyForm.note}
                  onChange={(e) => setDailyForm((p) => ({ ...p, note: e.target.value }))}
                  placeholder="Pump, Energie, Hunger..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Eintrag speichern
              </button>
            </form>

            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-white">Historie ({sortedDailyDesc.length} Einträge)</h3>
                <span className="text-xs text-slate-400">20.11.–19.12.2026 hinterlegt</span>
              </div>
              <div className="max-h-[520px] overflow-y-auto space-y-2 pr-1">
                {sortedDailyDesc.map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 border border-slate-800/80 rounded-xl px-3.5 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-mono text-slate-400">{d.date}</span>
                      <span className="font-bold text-amber-400 tabular-nums">{Number(d.weight).toFixed(1)} kg</span>
                      <span className="text-xs text-sky-400">{Number(d.sleepHours).toFixed(1)} h</span>
                      <span className="text-xs text-emerald-400">{Number(d.steps).toLocaleString('de-DE')} Schritte</span>
                      <span className="text-xs text-slate-300">{d.adherence}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {d.note && <span className="text-xs text-slate-400 italic truncate max-w-[160px]">{d.note}</span>}
                      <button
                        onClick={() => deleteDailyCheckin(d.id)}
                        className="text-slate-600 hover:text-rose-400 p-1 transition"
                        title="Löschen"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================== 4. WEEKLY CHECK-IN ======================== */}
        {activeTab === 'weekly' && (
          <div className="space-y-5">
            {/* Posen-Auswahl */}
            <div className="flex flex-wrap gap-2">
              {POSES.map((pose) => (
                <button
                  key={pose}
                  onClick={() => setSelectedPose(pose)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    selectedPose === pose
                      ? 'bg-amber-500 text-slate-950 border-amber-500'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {pose}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Aufnahme / Upload */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-white flex items-center gap-2">
                    <Camera className="w-5 h-5 text-amber-400" />
                    Aufnahme: {selectedPose}
                  </h2>
                  <button
                    onClick={() => (cameraActive ? stopCamera() : startCamera(facingMode))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      cameraActive ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {cameraActive ? 'Kamera stoppen' : 'Kamera starten'}
                  </button>
                </div>

                {cameraError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                    {cameraError}
                  </div>
                )}

                <div className="relative bg-slate-950 border border-slate-800 rounded-xl overflow-hidden aspect-[4/5] max-h-80 flex items-center justify-center mx-auto w-full">
                  {cameraActive ? (
                    <>
                      <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                      {countdown > 0 && (
                        <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center text-6xl font-black text-amber-400">
                          {countdown}
                        </div>
                      )}
                    </>
                  ) : draftPhotos[selectedPose] ? (
                    <img src={draftPhotos[selectedPose]} alt={selectedPose} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center text-slate-500 p-4">
                      <Camera className="w-10 h-10 mx-auto mb-2 opacity-40" />
                      <p className="text-xs">Starte die Kamera oder lade ein Foto hoch.</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {cameraActive && (
                    <>
                      <button
                        onClick={() => capturePhoto(0)}
                        className="flex-1 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
                      >
                        Sofort aufnehmen
                      </button>
                      <button
                        onClick={() => capturePhoto(5)}
                        className="px-3 py-2 rounded-xl bg-slate-800 text-white font-semibold text-xs"
                      >
                        5s Timer
                      </button>
                      <button
                        onClick={() => {
                          const next = facingMode === 'user' ? 'environment' : 'user';
                          setFacingMode(next);
                          startCamera(next);
                        }}
                        className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Upload className="w-4 h-4" />
                    Foto hochladen
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                  <input
                    type="date"
                    value={newWeekDate}
                    onChange={(e) => setNewWeekDate(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="number"
                    step="0.1"
                    value={newWeekWeight}
                    onChange={(e) => setNewWeekWeight(e.target.value)}
                    placeholder="Gewicht kg"
                    className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <button
                  onClick={saveWeeklyCheckin}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm"
                >
                  Weekly Check-in speichern
                </button>
              </div>

              {/* Vergleich */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-bold text-white">Form-Vergleich: {selectedPose}</h2>
                  <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                    <button
                      onClick={() => setCompareMode('side')}
                      className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 ${
                        compareMode === 'side' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                      }`}
                    >
                      <Columns className="w-3.5 h-3.5" /> Side
                    </button>
                    <button
                      onClick={() => setCompareMode('slider')}
                      className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 ${
                        compareMode === 'slider' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                      }`}
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" /> Slider
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={compareLeftId}
                    onChange={(e) => setCompareLeftId(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  >
                    {weeklyCheckins.map((w) => (
                      <option key={w.id} value={w.id}>{w.date} ({w.weight} kg)</option>
                    ))}
                  </select>
                  <select
                    value={compareRightId}
                    onChange={(e) => setCompareRightId(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  >
                    {weeklyCheckins.map((w) => (
                      <option key={w.id} value={w.id}>{w.date} ({w.weight} kg)</option>
                    ))}
                  </select>
                </div>

                {compareMode === 'side' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                      <img src={leftCheckin?.photos?.[selectedPose]} alt="Vorher" className="w-full h-72 object-cover" />
                      <p className="text-[11px] text-center py-1.5 text-slate-400">{leftCheckin?.date} · {leftCheckin?.weight} kg</p>
                    </div>
                    <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                      <img src={rightCheckin?.photos?.[selectedPose]} alt="Nachher" className="w-full h-72 object-cover" />
                      <p className="text-[11px] text-center py-1.5 text-amber-400">{rightCheckin?.date} · {rightCheckin?.weight} kg</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="relative h-80 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                      <img src={rightCheckin?.photos?.[selectedPose]} alt="Nachher" className="absolute inset-0 w-full h-full object-cover" />
                      <div
                        className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-amber-400"
                        style={{ width: `${sliderPos}%` }}
                      >
                        <img src={leftCheckin?.photos?.[selectedPose]} alt="Vorher" className="w-full h-full object-cover max-w-none" style={{ width: '100%' }} />
                      </div>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={sliderPos}
                      onChange={(e) => setSliderPos(Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>
                )}

                <p className="text-xs text-center text-slate-400">
                  Differenz: <strong className="text-emerald-400">{((rightCheckin?.weight || 0) - (leftCheckin?.weight || 0)).toFixed(1)} kg</strong>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ======================== 5. COACH ======================== */}
        {activeTab === 'coach' && (
          <div className="space-y-5">
            <div className="bg-gradient-to-br from-slate-900 to-slate-900/70 border border-amber-500/25 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  Dein Live-Coach
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Analysiert automatisch Biometrie, {phase}-Phase, Schlaf, Adherence &amp; RIR aus deinen Trainings.
                </p>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-center">
                <p className="text-[11px] text-slate-400">Ø-RIR</p>
                <p className="text-xl font-black text-amber-400 tabular-nums">{coachAnalysis.avgRir.toFixed(1)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {coachAnalysis.insights.map((ins, i) => (
                <div
                  key={i}
                  className={`rounded-2xl p-4 border ${
                    ins.type === 'good'
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : 'bg-amber-500/10 border-amber-500/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {ins.type === 'good' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h3 className="font-bold text-white text-sm">{ins.title}</h3>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{ins.text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                Steigerungsempfehlungen (obere Rep-Range + RIR 0–1)
              </h3>
              {coachAnalysis.readyToIncrease.length > 0 ? (
                <ul className="space-y-2">
                  {coachAnalysis.readyToIncrease.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-emerald-300"
                    >
                      <ChevronRight className="w-4 h-4 text-emerald-400" />
                      {item} → <strong className="text-white">Nächstes Training leicht steigern</strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400">
                  Logge eine Einheit mit Reps &amp; RIR, um gezielte Steigerungsempfehlungen zu erhalten.
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 px-1">
              <ShieldCheck className="w-4 h-4 text-slate-400" />
              Alle Daten bleiben sicher lokal im Browser (Namespace: snbf27_v9_).
            </div>
          </div>
        )}
      </main>

      {/* MOBILE BOTTOM NAV */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-950/95 backdrop-blur border-t border-slate-800 px-2 py-2 flex justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-semibold transition ${
                active ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
