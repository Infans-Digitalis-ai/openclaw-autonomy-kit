import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';

function run(cwd, args, env={}){
  return spawnSync(process.execPath, args, {
    cwd,
    encoding: 'utf-8',
    env: { ...process.env, ...env },
  });
}

test('status prints OS and memAvailable from a workspace system-info.json', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'autonomy-kit-'));
  const repo = path.join(tmp, 'repo');
  fs.mkdirSync(path.join(repo, 'src'), { recursive: true });

  // Copy CLI
  const srcKit = path.resolve('src', 'kit.js');
  fs.copyFileSync(srcKit, path.join(repo, 'src', 'kit.js'));

  // Fake workspace sysinfo where kit.js expects it: ../../aegis/data/system-info.json
  const ws = path.join(repo, '..', '..');
  const sysPath = path.join(ws, 'aegis', 'data');
  fs.mkdirSync(sysPath, { recursive: true });
  fs.writeFileSync(
    path.join(sysPath, 'system-info.json'),
    JSON.stringify({ os: { prettyName: 'TestOS' }, cpu: { model: 'CPU' }, memory: { available: '555 MB' }, disks: { root: { used: '1G', size: '10G', usePct: '10%' } } }, null, 2),
    'utf-8'
  );

  const res = run(repo, ['src/kit.js', 'status']);
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /os: TestOS/);
  assert.match(res.stdout, /memAvailable: 555 MB/);
});

test('report writes a markdown file path to docs/reports', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'autonomy-kit-'));
  const repo = path.join(tmp, 'repo');
  fs.mkdirSync(path.join(repo, 'src'), { recursive: true });

  const srcKit = path.resolve('src', 'kit.js');
  fs.copyFileSync(srcKit, path.join(repo, 'src', 'kit.js'));

  // Fake workspace sysinfo
  const ws = path.join(repo, '..', '..');
  const sysPath = path.join(ws, 'aegis', 'data');
  fs.mkdirSync(sysPath, { recursive: true });
  fs.writeFileSync(
    path.join(sysPath, 'system-info.json'),
    JSON.stringify({ os: { prettyName: 'TestOS' }, cpu: { model: 'CPU' }, memory: { available: '999 MB' }, disks: { root: { used: '1G', size: '10G', usePct: '10%' } } }, null, 2),
    'utf-8'
  );

  const res = run(repo, ['src/kit.js', 'report']);
  assert.equal(res.status, 0, res.stderr || res.stdout);
  const outPath = res.stdout.trim();
  assert.ok(outPath.includes(path.join('docs', 'reports')), `expected docs/reports in ${outPath}`);
  assert.ok(fs.existsSync(outPath), 'report file should exist');
  const body = fs.readFileSync(outPath, 'utf-8');
  assert.match(body, /Autonomy Kit Report/);
  assert.match(body, /mem_available:/);
});

test('guard exits non-zero when below MIN_MEM_MB', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'autonomy-kit-'));
  const repo = path.join(tmp, 'repo');
  fs.mkdirSync(path.join(repo, 'src'), { recursive: true });

  const srcKit = path.resolve('src', 'kit.js');
  fs.copyFileSync(srcKit, path.join(repo, 'src', 'kit.js'));

  const ws = path.join(repo, '..', '..');
  const sysPath = path.join(ws, 'aegis', 'data');
  fs.mkdirSync(sysPath, { recursive: true });
  fs.writeFileSync(
    path.join(sysPath, 'system-info.json'),
    JSON.stringify({ memory: { available: '100 MB' } }, null, 2),
    'utf-8'
  );

  const res = run(repo, ['src/kit.js', 'guard'], { MIN_MEM_MB: '900' });
  assert.equal(res.status, 3);
  assert.match(res.stderr, /low memory/);
});
