#!/usr/bin/env node
// Finds lineup videos with the official YouTube Data API v3 and writes *draft* manifest entries
// (one per video chapter) that point back to the source video + timestamp.
//
//   node tools/lineup-uploader/discover-youtube.mjs --agent=Brimstone --ability=Q [--map=ascent] [--max=10] [--out=lineups/brimstone.json]
//
// It reads metadata only (title, description, chapters). It does not download videos or
// thumbnails: you still capture your own position/aim screenshots in-game and fill in the
// minimap points, then run upload.mjs. Existing entries in --out are kept, never overwritten.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { loadAppConstants, loadEnv, requireEnv, slugify, toAbilitySlot } from './shared.mjs';

const API = 'https://www.googleapis.com/youtube/v3';
const opt = (name, fallback) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback;

loadEnv();
const key = requireEnv('YOUTUBE_API_KEY');
const { maps, agents, abilities } = loadAppConstants();

const agent = opt('agent', 'Brimstone');
const slot = toAbilitySlot(opt('ability', 'Q'));
const max = Math.min(Number(opt('max', '10')), 50);
const onlyMap = opt('map');
const out = resolve(opt('out', `lineups/${agent.toLowerCase()}.json`));

if (!agents.includes(agent)) throw new Error(`Unknown agent ${agent}`);
if (!slot) throw new Error('--ability must be 1-4 or C/Q/E/X');
if (onlyMap && !maps.includes(onlyMap)) throw new Error(`Unknown map ${onlyMap}`);
const abilityName = abilities[agent][slot - 1].name;

async function yt(endpoint, params) {
  const url = `${API}/${endpoint}?${new URLSearchParams({ ...params, key })}`;
  const res = await fetch(url);
  const body = await res.json();
  if (!res.ok) throw new Error(`YouTube ${endpoint}: ${body.error?.message ?? res.status}`);
  return body;
}

/** "0:32 A site default" / "1:02:10 - B main" → [{ seconds, label }] */
function parseChapters(description) {
  const chapters = [];
  for (const line of description.split('\n')) {
    const m = line.match(/^\s*\(?((?:\d{1,2}:)?\d{1,2}:\d{2})\)?\s*[-–—:|]?\s*(.+)$/);
    if (!m) continue;
    const seconds = m[1].split(':').reduce((acc, n) => acc * 60 + Number(n), 0);
    chapters.push({ seconds, label: m[2].trim() });
  }
  // YouTube only treats it as chapters if the list starts at 0:00; skip the intro chapter itself.
  return chapters.length >= 2 ? chapters.filter((c) => c.seconds > 0) : [];
}

const SKIP_CHAPTER = /intro|outro|subscribe|sponsor|thanks|conclusion|end screen/i;

const existing = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : { imagesDir: './captures', lineups: [] };
const known = new Set(existing.lineups.map((l) => l.id));
let added = 0;

for (const map of onlyMap ? [onlyMap] : maps) {
  const q = `${agent} ${abilityName} lineups ${map} valorant`;
  const search = await yt('search', { part: 'snippet', type: 'video', q, maxResults: String(max), order: 'relevance' });
  const ids = search.items.map((i) => i.id.videoId).filter(Boolean);
  if (!ids.length) continue;

  const { items: videos } = await yt('videos', { part: 'snippet', id: ids.join(',') });
  for (const v of videos) {
    const title = v.snippet.title;
    const text = `${title} ${v.snippet.description}`.toLowerCase();
    // Keep only videos that actually mention this map and agent.
    if (!text.includes(map) || !text.includes(agent.toLowerCase())) continue;

    const chapters = parseChapters(v.snippet.description).filter((c) => !SKIP_CHAPTER.test(c.label));
    const entries = chapters.length ? chapters : [{ seconds: 0, label: title }];
    for (const c of entries) {
      const id = `${slugify(agent)}-${map}-${v.id}-${c.seconds}`;
      if (known.has(id)) continue;
      known.add(id);
      existing.lineups.push({
        id,
        title: c.label,
        map,
        agent,
        ability: slot,
        position: null,
        target: null,
        positionImg: null,
        aimImg: null,
        movements: ['stand'],
        source: {
          url: `https://www.youtube.com/watch?v=${v.id}${c.seconds ? `&t=${c.seconds}s` : ''}`,
          videoTitle: title,
          channel: v.snippet.channelTitle,
        },
      });
      added++;
    }
  }
  console.log(`${map}: ${videos.length} videos checked`);
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(existing, null, 2) + '\n');
console.log(`\nAdded ${added} draft lineups → ${out}`);
console.log('Next: watch each source, capture position/aim screenshots in-game, fill position/target, then run upload.mjs --dry-run.');
