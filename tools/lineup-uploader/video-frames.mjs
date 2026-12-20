#!/usr/bin/env node
// Turns an MP4 lineup tutorial into images an AI (or you) can look at, using ffmpeg.
//
//   extract <video.mp4> [--every=1] [--out=lineups/work/<name>]
//       Samples one frame every N seconds → frames/t0012.0.jpg, contact sheets of 4x4 frames
//       with the timestamp printed on each tile → sheets/sheet-01.jpg, and index.json.
//   grab <video.mp4> <seconds> <out.png>
//       Saves one full-resolution frame (use it as positionImg / aimImg).
//   points <map> <posX> <posY> <targetX> <targetY> <out.png>
//       Draws position (green) and target (red) on the app's minimap to check coordinates.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, resolve } from 'node:path';
import { ROOT, slugify } from './shared.mjs';

const [cmd, ...rest] = process.argv.slice(2);
const positional = rest.filter((a) => !a.startsWith('--'));
const opt = (name, fallback) => rest.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;

function run(bin, args) {
  const r = spawnSync(bin, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw new Error(`${bin} not found. Install it: winget install Gyan.FFmpeg`);
  if (r.status !== 0) throw new Error(`${bin} failed:\n${r.stderr.split('\n').slice(-15).join('\n')}`);
  return r.stdout;
}

// Windows ffmpeg builds have no fontconfig: point drawtext at a font file (':' must be escaped).
const WIN_FONT = 'C:/Windows/Fonts/arial.ttf';
const FONT = existsSync(WIN_FONT) ? `fontfile='${WIN_FONT.replace(':', '\\:')}':` : 'font=Arial:';

const ffmpeg = (args) => run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);

function probe(video) {
  const info = JSON.parse(run('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', video]));
  const v = info.streams.find((s) => s.codec_type === 'video');
  return { duration: Number(info.format.duration), width: v.width, height: v.height, hasAudio: info.streams.some((s) => s.codec_type === 'audio') };
}

function extract(video) {
  if (!video || !existsSync(video)) throw new Error(`Video not found: ${video}`);
  const every = Number(opt('every', '1'));
  const out = resolve(opt('out', resolve(ROOT, 'lineups/work', slugify(basename(video, extname(video))))));
  const framesDir = resolve(out, 'frames');
  const sheetsDir = resolve(out, 'sheets');
  mkdirSync(framesDir, { recursive: true });
  mkdirSync(sheetsDir, { recursive: true });

  const meta = probe(video);
  console.log(`${basename(video)}: ${meta.duration.toFixed(1)}s, ${meta.width}x${meta.height}, sampling every ${every}s`);

  // Individual frames (1280px wide: enough to read the HUD/minimap, small enough to view).
  ffmpeg(['-i', video, '-vf', `fps=1/${every},scale=1280:-2`, '-q:v', '3', resolve(framesDir, 'f%05d.jpg')]);
  const frames = readdirSync(framesDir).filter((f) => /^f\d+\.jpg$/.test(f)).sort();
  const index = frames.map((f, i) => ({ file: `frames/${f}`, seconds: +(i * every).toFixed(2) }));

  // Contact sheets: 16 timestamped tiles per image, for a fast overview of the whole video.
  ffmpeg([
    '-i', video,
    '-vf', `fps=1/${every},scale=480:-2,drawtext=${FONT}text='%{pts\\:hms}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.7,tile=4x4:padding=4`,
    '-q:v', '3', resolve(sheetsDir, 'sheet-%02d.jpg'),
  ]);
  const sheets = readdirSync(sheetsDir).sort().map((f, i) => ({
    file: `sheets/${f}`,
    fromSeconds: i * 16 * every,
    toSeconds: Math.min((i + 1) * 16 * every, meta.duration),
  }));

  writeFileSync(resolve(out, 'index.json'), JSON.stringify({ video: resolve(video), ...meta, every, sheets, frames: index }, null, 2) + '\n');
  console.log(`${index.length} frames, ${sheets.length} sheets → ${out}`);
}

function grab(video, seconds, outFile) {
  if (!video || seconds === undefined || !outFile) throw new Error('Usage: grab <video.mp4> <seconds> <out.png>');
  mkdirSync(dirname(resolve(outFile)), { recursive: true });
  // -ss before -i is fast; frame-accurate on modern ffmpeg.
  ffmpeg(['-ss', String(seconds), '-i', video, '-frames:v', '1', resolve(outFile)]);
  console.log(`frame @${seconds}s → ${resolve(outFile)}`);
}

function points(map, px, py, tx, ty, outFile) {
  if (!outFile) throw new Error('Usage: points <map> <posX> <posY> <targetX> <targetY> <out.png>');
  const mapName = map.charAt(0).toUpperCase() + map.slice(1);
  const minimap = resolve(ROOT, 'public/assets/valorant_radar_maps', `${mapName}_minimap.webp`);
  if (!existsSync(minimap)) throw new Error(`No minimap: ${minimap}`);
  // Black outline + colored fill so the marker is visible on any part of the radar.
  const box = (x, y, color) =>
    `drawbox=x=iw*${x / 100}-11:y=ih*${y / 100}-11:w=22:h=22:color=black:t=fill,` +
    `drawbox=x=iw*${x / 100}-8:y=ih*${y / 100}-8:w=16:h=16:color=${color}:t=fill`;
  // The radar is transparent outside the playable area: flatten it onto white first,
  // otherwise markers drawn over transparent pixels are invisible.
  const graph = `[0]format=rgba,split[a][b];[a]drawbox=x=0:y=0:w=iw:h=ih:color=white:t=fill[bg];[bg][b]overlay,format=rgb24,${box(px, py, 'lime')},${box(tx, ty, 'red')}`;
  mkdirSync(dirname(resolve(outFile)), { recursive: true });
  ffmpeg(['-i', minimap, '-filter_complex', graph, '-frames:v', '1', resolve(outFile)]);
  console.log(`position (green) ${px},${py} → target (red) ${tx},${ty} on ${mapName} → ${resolve(outFile)}`);
}

try {
  if (cmd === 'extract') extract(positional[0]);
  else if (cmd === 'grab') grab(positional[0], positional[1], positional[2]);
  else if (cmd === 'points') points(...positional);
  else {
    console.log('Commands: extract <video> [--every=1] [--out=dir] | grab <video> <sec> <out.png> | points <map> <px> <py> <tx> <ty> <out.png>');
    process.exit(1);
  }
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
