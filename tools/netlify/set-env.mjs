// Writes src/environments/environment.ts (gitignored) from environment variables on Netlify.
// The values end up in the browser bundle, so only the public anon / publishable key belongs here.
import { mkdirSync, writeFileSync } from 'node:fs';

const { SUPABASE_URL, SUPABASE_ANON_KEY, NETLIFY } = process.env;

function fail(message) {
  console.error(message);
  process.exit(1);
}

// Guard against overwriting the local environment.ts when run by hand.
if (NETLIFY !== 'true') fail('set-env.mjs only runs on Netlify (NETLIFY=true).');

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  fail('Set SUPABASE_URL and SUPABASE_ANON_KEY in the Netlify environment variables.');
}

function isSecretKey(key) {
  if (key.startsWith('sb_secret_')) return true;
  const payload = key.split('.')[1];
  if (!payload) return false;
  return Buffer.from(payload, 'base64url').toString().includes('service_role');
}

if (isSecretKey(SUPABASE_ANON_KEY)) {
  fail('SUPABASE_ANON_KEY holds a secret key. It would be published to every visitor.');
}

mkdirSync('src/environments', { recursive: true });
writeFileSync(
  'src/environments/environment.ts',
  `export const environment = {
  production: true,
  supabaseUrl: ${JSON.stringify(SUPABASE_URL)},
  supabaseKey: ${JSON.stringify(SUPABASE_ANON_KEY)},
  useSupabase: true,
};
`,
);
