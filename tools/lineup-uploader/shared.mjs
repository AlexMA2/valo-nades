// Shared helpers for the lineup tools: env loading and app constants.
// Constants are parsed from the Angular sources so the app stays the single source of truth.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const CONSTANTS_DIR = resolve(ROOT, 'src/app/shared/constants');
const MODELS_DIR = resolve(ROOT, 'src/app/shared/models');

export const ABILITY_KEYS = ['C', 'Q', 'E', 'X'];
export const MOVEMENTS = ['stand', 'walk', 'run', 'jump', 'crouch'];

/** Loads `<repo>/.env` (gitignored) into process.env, if present. */
export function loadEnv() {
  const envFile = resolve(ROOT, '.env');
  if (existsSync(envFile)) process.loadEnvFile(envFile);
}

export function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing ${name}. Add it to ${resolve(ROOT, '.env')} (see tools/lineup-uploader/README.md).`);
    process.exit(1);
  }
  return value;
}

const read = (file) => readFileSync(file, 'utf8');

/** `enum X { A = 'a', ... }` → ['a', ...] */
function parseEnumValues(source, enumName) {
  const body = source.match(new RegExp(`enum\\s+${enumName}\\s*{([^}]*)}`))?.[1];
  if (!body) throw new Error(`Could not find enum ${enumName}`);
  return [...body.matchAll(/=\s*'([^']+)'/g)].map((m) => m[1]);
}

/** @returns {{ maps: string[], agents: string[], abilities: Record<string, {name: string, lineupable: boolean}[]> }} */
export function loadAppConstants() {
  const maps = parseEnumValues(read(resolve(MODELS_DIR, 'map.model.ts')), 'MapEnum');

  const agentsSrc = read(resolve(CONSTANTS_DIR, 'agents.ts'));
  const agentBody = agentsSrc.match(/enum\s+AgentEnum\s*{([^}]*)}/)[1];
  const agentKeyToValue = Object.fromEntries(
    [...agentBody.matchAll(/(\w+)\s*=\s*'([^']+)'/g)].map((m) => [m[1], m[2]]),
  );

  // Split abilities.ts into `[AgentEnum.KEY]: [ ... ]` blocks, keeping ability order (slot 1-4).
  const abilitiesSrc = read(resolve(CONSTANTS_DIR, 'abilities.ts'));
  const abilities = {};
  const blocks = abilitiesSrc.split(/\[AgentEnum\.(\w+)\]\s*:/).slice(1);
  for (let i = 0; i < blocks.length; i += 2) {
    const agent = agentKeyToValue[blocks[i]];
    abilities[agent] = [...blocks[i + 1].matchAll(/name:\s*(['"])(.*?)\1[\s\S]*?lineupable:\s*(true|false)/g)].map(
      (m) => ({ name: m[2], lineupable: m[3] === 'true' }),
    );
  }

  return { maps, agents: Object.values(agentKeyToValue), abilities };
}

/** Accepts 1-4 or a key letter (C/Q/E/X). Returns the 1-based slot or null. */
export function toAbilitySlot(ability) {
  if (typeof ability === 'number' && ability >= 1 && ability <= 4) return ability;
  const idx = ABILITY_KEYS.indexOf(String(ability).toUpperCase());
  return idx === -1 ? null : idx + 1;
}

export const slugify = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
