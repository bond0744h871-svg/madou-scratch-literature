import { sites, styles, harbor } from './catalog.mjs';

const shelf = new URL('reserve/index.json', import.meta.url);
const historyKey = 'madou-reserve-v1';
const used = new Set();
let entriesPromise;
const sceneClues = [
  ['清晨', '早晨', '早上', '晨光'], ['中午', '正午', '烈日'], ['午後', '下午', '放學'],
  ['傍晚', '黃昏', '夕陽'], ['雨天', '下雨', '雨後', '陰天', '水窪'],
  ['近景', '特寫', '靠近'], ['遠景', '全景', '遠方'],
];

try {
  for (const id of JSON.parse(localStorage.getItem(historyKey) || '[]')) used.add(id);
} catch {}

export function getReserve() {
  entriesPromise ??= fetch(shelf).then((response) => {
    if (!response.ok) throw new Error('Gallery unavailable');
    return response.json();
  }).catch((error) => {
    entriesPromise = undefined;
    throw error;
  });
  return entriesPromise;
}

export function placeId(name) {
  return name === harbor ? 'harbor' : sites.find((site) => site.name === name)?.id;
}

export function reserveName(entry) {
  if (entry.site === 'harbor') return '水堀頭';
  return sites.find((site) => site.id === entry.site)?.name ?? '麻豆地景';
}

export function reserveStyle(entry) {
  return styles.find((style) => style.id === entry.style)?.name ?? '繪本風';
}

export async function selectReserve({ site, style, text }) {
  const all = (await getReserve()).filter((entry) => entry.site === site);
  if (!all.length) return null;
  const details = text.trim();
  const scene = sceneClues.filter((words) => words.some((word) => details.includes(word)));
  const sceneWords = new Set(sceneClues.flat());
  const keywords = new Set(all.flatMap((entry) => entry.tags).filter((tag) => !sceneWords.has(tag)));
  const matched = [...keywords].filter((keyword) => details.includes(keyword));
  if (!matched.length) return null;

  let candidates = all.filter((entry) => !used.has(entry.id));
  const restarted = candidates.length === 0;
  if (restarted) {
    for (const entry of all) used.delete(entry.id);
    candidates = all;
  }
  const ranked = candidates.map((entry) => ({
    entry,
    score: (entry.style === style ? 3 : 0)
      + matched.filter((word) => entry.tags.includes(word)).length * 3
      + scene.filter((words) => words.some((word) => entry.tags.includes(word))).length * 2,
  })).sort((a, b) => b.score - a.score);
  const best = ranked.filter((item) => item.score >= ranked[0].score - 2).slice(0, 5);
  const { entry } = best[Math.floor(Math.random() * best.length)];
  used.add(entry.id);
  try { localStorage.setItem(historyKey, JSON.stringify([...used])); } catch {}
  const matches = matched.filter((word) => entry.tags.includes(word)).slice(0, 4);
  return { entry, restarted, matches };
}
