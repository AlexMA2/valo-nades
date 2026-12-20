#!/usr/bin/env node
// Bulk-uploads lineups from a JSON manifest + local screenshots into Supabase.
//
//   node tools/lineup-uploader/upload.mjs <manifest.json> [--dry-run] [--status=pending|approved]
//
// Each lineup's images go to the `nades-images` bucket and a row is inserted into `nades`
// with the same shape the Submit Nade form produces. Re-running is safe: lineups whose `id`
// was already imported (metadata.extra.importId) are skipped.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { loadAppConstants, loadEnv, MOVEMENTS, requireEnv, toAbilitySlot } from './shared.mjs';

const NADES_TABLE = 'nades';
const NADES_BUCKET = 'nades-images';
const CONTENT_TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

const args = process.argv.slice(2);
const manifestPath = args.find((a) => !a.startsWith('--'));
const dryRun = args.includes('--dry-run');
const status = args.find((a) => a.startsWith('--status='))?.split('=')[1] ?? 'pending';

if (!manifestPath) {
  console.error('Usage: node tools/lineup-uploader/upload.mjs <manifest.json> [--dry-run] [--status=pending|approved]');
  process.exit(1);
}

const manifestFile = resolve(manifestPath);
const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
const imagesDir = resolve(dirname(manifestFile), manifest.imagesDir ?? '.');
const { maps, agents, abilities } = loadAppConstants();

/** Returns a list of problems; empty means the lineup is ready to upload. */
function validate(l) {
  const errors = [];
  if (!l.id) errors.push('missing "id"');
  if (!maps.includes(l.map)) errors.push(`map "${l.map}" not in ${maps.join(', ')}`);
  if (!agents.includes(l.agent)) errors.push(`agent "${l.agent}" unknown`);
  const slot = toAbilitySlot(l.ability);
  if (!slot) errors.push(`ability "${l.ability}" must be 1-4 or C/Q/E/X`);
  else if (agents.includes(l.agent) && !abilities[l.agent]?.[slot - 1]?.lineupable) {
    errors.push(`${l.agent} ability ${slot} (${abilities[l.agent]?.[slot - 1]?.name}) is not lineupable in the app`);
  }
  for (const key of ['position', 'target']) {
    const p = l[key];
    if (!p || typeof p.x !== 'number' || typeof p.y !== 'number' || p.x < 0 || p.x > 100 || p.y < 0 || p.y > 100) {
      errors.push(`"${key}" must be {x, y} in 0-100 (% of the minimap)`);
    }
  }
  for (const key of ['positionImg', 'aimImg']) {
    if (!l[key]) errors.push(`missing "${key}"`);
    else if (/^https?:/i.test(l[key])) errors.push(`"${key}" must be a local file you captured, not a URL`);
    else if (!existsSync(resolve(imagesDir, l[key]))) errors.push(`"${key}" not found: ${resolve(imagesDir, l[key])}`);
    else if (!CONTENT_TYPES[extname(l[key]).toLowerCase()]) errors.push(`"${key}" must be png/jpg/webp`);
  }
  const bad = (l.movements ?? []).filter((m) => !MOVEMENTS.includes(m));
  if (bad.length) errors.push(`unknown movements: ${bad.join(', ')}`);
  return errors;
}

const lineups = manifest.lineups ?? [];
const ready = [];
for (const l of lineups) {
  const errors = validate(l);
  if (errors.length) console.warn(`✗ ${l.id ?? '(no id)'}\n    - ${errors.join('\n    - ')}`);
  else ready.push(l);
}
console.log(`\n${ready.length}/${lineups.length} lineups valid.`);

if (dryRun || ready.length === 0) {
  if (dryRun) console.log('Dry run: nothing uploaded.');
  process.exit(ready.length === lineups.length ? 0 : 1);
}

loadEnv();
const supabase = createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
  auth: { persistSession: false },
});

async function uploadImage(map, prefix, importId, file) {
  const ext = extname(file).toLowerCase();
  const path = `${map}/${prefix}_${map}_${importId}${ext}`;
  const { error } = await supabase.storage
    .from(NADES_BUCKET)
    .upload(path, readFileSync(resolve(imagesDir, file)), { contentType: CONTENT_TYPES[ext], upsert: true });
  if (error) throw new Error(`upload ${path}: ${error.message}`);
  return supabase.storage.from(NADES_BUCKET).getPublicUrl(path).data.publicUrl;
}

let inserted = 0;
let skipped = 0;
let failed = 0;
for (const l of ready) {
  try {
    const { data: existing, error: lookupError } = await supabase
      .from(NADES_TABLE)
      .select('id')
      .contains('metadata', { extra: { importId: l.id } })
      .limit(1);
    if (lookupError) throw new Error(`lookup: ${lookupError.message}`);
    if (existing.length) {
      console.log(`↷ ${l.id} already imported`);
      skipped++;
      continue;
    }

    const [positionImg, aimImg] = await Promise.all([
      uploadImage(l.map, 'pos', l.id, l.positionImg),
      uploadImage(l.map, 'aim', l.id, l.aimImg),
    ]);

    const { error } = await supabase.from(NADES_TABLE).insert({
      map: l.map,
      agent: l.agent,
      ability: toAbilitySlot(l.ability),
      position: l.position,
      target: l.target,
      status,
      metadata: {
        positionImg,
        aimImg,
        movements: l.movements?.length ? l.movements : ['stand'],
        extra: { importId: l.id, title: l.title, source: l.source, ...l.extra },
      },
    });
    if (error) throw new Error(`insert: ${error.message}`);
    console.log(`✓ ${l.id}`);
    inserted++;
  } catch (e) {
    console.error(`✗ ${l.id}: ${e.message}`);
    failed++;
  }
}

console.log(`\nInserted ${inserted}, skipped ${skipped}, failed ${failed}.`);
process.exit(failed ? 1 : 0);
