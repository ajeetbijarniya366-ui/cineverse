import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverDir = path.join(root, 'server');
const base = 'http://localhost:5000/api';

const child = spawn(process.execPath, ['src/server.js'], {
  cwd: serverDir,
  env: { ...process.env, SEED_ON_START: 'true', NODE_ENV: 'development' },
  stdio: ['ignore', 'pipe', 'pipe'],
});

let logs = '';
child.stdout.on('data', (chunk) => { logs += chunk.toString(); });
child.stderr.on('data', (chunk) => { logs += chunk.toString(); });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const request = async (endpoint, { method = 'GET', token, body } = {}) => {
  const response = await fetch(`${base}${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const json = await response.json();
  if (!response.ok) throw new Error(`${method} ${endpoint} -> ${response.status}: ${JSON.stringify(json)}`);
  return json;
};

const waitForApi = async () => {
  for (let attempt = 0; attempt < 150; attempt += 1) {
    try {
      await request('/health');
      return;
    } catch {
      if (child.exitCode !== null) throw new Error(`Server exited early (${child.exitCode}).\n${logs}`);
      await sleep(2000);
    }
  }
  throw new Error(`API did not become ready in time.\n${logs}`);
};

const main = async () => {
  await waitForApi();

  const home = await request('/movies/home');
  if (!home.data.featured.length || !home.data.categories.length) throw new Error('Home payload is empty.');

  const email = `smoke-${Date.now()}@cineverse.local`;
  const registered = await request('/auth/register', {
    method: 'POST',
    body: { name: 'Smoke Tester', email, password: 'Test@12345' },
  });
  const userToken = registered.data.token;

  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: process.env.ADMIN_EMAIL || 'admin@cineverse.local', password: process.env.ADMIN_PASSWORD || 'Admin@12345' },
  });
  const adminToken = adminLogin.data.token;

  await request('/auth/me', { token: userToken });
  await request('/library/state', { token: userToken });
  await request('/admin/overview', { token: adminToken });

  const movieId = home.data.trending[0]._id;
  await request(`/library/watchlist/${movieId}`, { method: 'POST', token: userToken });
  const stream = await request(`/stream/${movieId}`, { token: userToken });
  if (!stream.data.playback.url) throw new Error('Playback URL missing.');

  console.log('SMOKE TEST PASSED');
  console.log('  health: ok');
  console.log(`  seeded movies: ${home.data.trending.length + home.data.latest.length}`);
  console.log(`  categories: ${home.data.categories.length}`);
  console.log(`  registration: ${email}`);
  console.log('  admin login: ok');
  console.log('  watchlist toggle: ok');
  console.log('  playback token: issued');
};

try {
  await main();
} catch (error) {
  console.error('SMOKE TEST FAILED');
  console.error(error.message);
  console.error('\n--- server log ---\n' + logs);
  process.exitCode = 1;
} finally {
  child.kill('SIGTERM');
  setTimeout(() => child.kill('SIGKILL'), 3000).unref();
}
