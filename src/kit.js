#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const WORKSPACE = path.resolve(process.cwd(), '..', '..');
const SYSINFO = path.join(WORKSPACE, 'aegis', 'data', 'system-info.json');

function readJSON(p){
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
}

function parseMbFromString(s){
  // Accepts strings like "619 MB" or "0 MB"; returns number or null.
  const m = String(s||'').trim().match(/^(\d+(?:\.\d+)?)\s*MB$/i);
  if(!m) return null;
  const v = Number(m[1]);
  return Number.isFinite(v) ? v : null;
}

function cmdStatus(){
  if(!fs.existsSync(SYSINFO)){
    console.error(`system-info.json not found at: ${SYSINFO}`);
    process.exit(1);
  }
  const s = readJSON(SYSINFO);
  const memAvail = s?.memory?.available ?? null;
  const diskRoot = s?.disks?.root ?? null;
  const cpu = s?.cpu?.model ?? null;
  const host = s?.os?.prettyName ?? null;
  console.log('OpenClaw Autonomy Kit — status');
  console.log(`- os: ${host ?? 'unknown'}`);
  console.log(`- cpu: ${cpu ?? 'unknown'}`);
  console.log(`- memAvailable: ${memAvail ?? 'unknown'}`);
  console.log(`- diskRoot: ${diskRoot ? `${diskRoot.used}/${diskRoot.size} (${diskRoot.usePct})` : 'unknown'}`);
}

function cmdGuard(){
  if(!fs.existsSync(SYSINFO)){
    console.error(`system-info.json not found at: ${SYSINFO}`);
    process.exit(1);
  }
  const s = readJSON(SYSINFO);
  const memAvailMb = parseMbFromString(s?.memory?.available);

  // Conservative default for this machine; tune later.
  const minMb = Number(process.env.MIN_MEM_MB || 900);

  if(memAvailMb !== null && memAvailMb < minMb){
    console.error(`[guard] FAIL: low memory available (${memAvailMb} MB < ${minMb} MB)`);
    console.error('[guard] Suggested actions: close browser/IDE tabs, stop extra services, then retry.');
    process.exit(3);
  }

  console.log(`[guard] OK: memory available ${memAvailMb ?? 'unknown'} MB (threshold ${minMb} MB)`);
}

function cmdReport(){
  const ts = new Date().toISOString().replace(/[:.]/g,'-');
  const outDir = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'docs', 'reports');
  const outPath = path.join(outDir, `${ts}.md`);
  fs.mkdirSync(outDir, { recursive: true });

  const sys = fs.existsSync(SYSINFO) ? readJSON(SYSINFO) : null;

  let projects = null;
  try{
    const pp = path.join(WORKSPACE, 'aegis', 'data', 'projects.json');
    if(fs.existsSync(pp)) projects = readJSON(pp);
  }catch{}

  const doing = projects?.doing?.[0]?.title ?? null;
  const backlogN = Array.isArray(projects?.backlog) ? projects.backlog.length : null;

  const lines = [];
  lines.push(`# Autonomy Kit Report`);
  lines.push('');
  lines.push(`- generated_at: ${new Date().toISOString()}`);
  if(sys){
    lines.push(`- os: ${sys?.os?.prettyName ?? 'unknown'}`);
    lines.push(`- cpu: ${String(sys?.cpu?.model ?? 'unknown').trim()}`);
    lines.push(`- mem_available: ${sys?.memory?.available ?? 'unknown'}`);
    lines.push(`- disk_root: ${sys?.disks?.root ? `${sys.disks.root.used}/${sys.disks.root.size} (${sys.disks.root.usePct})` : 'unknown'}`);
  }
  lines.push('');
  lines.push('## Current task state (Aegis)');
  lines.push('');
  lines.push(`- doing: ${doing ?? 'none'}`);
  lines.push(`- backlog_count: ${backlogN ?? 'unknown'}`);
  lines.push('');

  fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf-8');
  console.log(outPath);
}

function cmdPlan(){
  const goalsPath = path.join(process.cwd(), 'goals.md');
  const outDir = path.join(process.cwd(), 'docs', 'plans');
  const ts = new Date().toISOString().replace(/[:.]/g,'-');
  const outPath = path.join(outDir, `${ts}.md`);
  fs.mkdirSync(outDir, { recursive: true });

  const goals = fs.existsSync(goalsPath) ? fs.readFileSync(goalsPath, 'utf-8') : '';

  // Lightweight heuristic planning: propose tasks aligned to goals + constraints.
  // This does NOT mutate Aegis; it only writes a proposal artifact for review.
  const proposals = [
    {
      title: 'Add resource guardrails (refuse heavy actions when low RAM/disk)',
      why: 'Directly reduces failure/suffering on this low-RAM machine; makes behavior safer.',
      evidence: 'Read system-info.json and emit warnings + recommended actions.'
    },
    {
      title: 'Add node:test coverage for status/report/plan commands',
      why: 'Prevents regressions; increases reliability of autonomy tooling.',
      evidence: 'npm test passes; tests use temp dirs only.'
    },
    {
      title: 'Add CI workflow (node --test) for this repo',
      why: 'Keeps autonomy kit stable over time; prosperity via less babysitting.',
      evidence: 'GitHub Actions green.'
    },
    {
      title: 'Add "run" harness skeleton (run named procedure + write evidence log)',
      why: 'Turns planning into repeatable execution increments; builds autonomy.',
      evidence: 'Produces docs/runs/<ts>.md and exits non-zero on failure.'
    },
    {
      title: 'Improve report: include latest git commit + diff status for repo',
      why: 'More inspectable progress; easier for Father to audit.',
      evidence: 'Report shows commit hash + clean/dirty.'
    },
  ].slice(0, 7);

  const lines = [];
  lines.push('# Plan Proposal');
  lines.push('');
  lines.push(`- generated_at: ${new Date().toISOString()}`);
  lines.push(`- input_goals: ${fs.existsSync(goalsPath) ? 'goals.md' : '(missing goals.md)'}`);
  lines.push('');
  if(goals){
    lines.push('## Goals (excerpt)');
    lines.push('');
    lines.push(goals.trim());
    lines.push('');
  }
  lines.push('## Proposed tasks (ranked)');
  lines.push('');
  proposals.forEach((p, idx) => {
    lines.push(`${idx+1}. ${p.title}`);
    lines.push(`   - why: ${p.why}`);
    lines.push(`   - evidence: ${p.evidence}`);
  });
  lines.push('');
  lines.push('## Notes');
  lines.push('');
  lines.push('- This plan does not auto-update Aegis. It is an inspectable proposal artifact.');

  fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf-8');
  console.log(outPath);
}

import { spawnSync } from 'node:child_process';

function cmdRun(){
  const name = process.argv[3];
  if(!name){
    console.error('Missing procedure name. Example: node src/kit.js run example');
    process.exit(2);
  }

  const procPath = path.join(process.cwd(), 'procedures', `${name}.json`);
  if(!fs.existsSync(procPath)){
    console.error(`Procedure not found: ${procPath}`);
    process.exit(1);
  }

  const spec = readJSON(procPath);
  const steps = Array.isArray(spec?.steps) ? spec.steps : [];

  const ts = new Date().toISOString().replace(/[:.]/g,'-');
  const outDir = path.join(process.cwd(), 'docs', 'runs');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `${ts}--${name}.md`);

  const lines = [];
  lines.push(`# Run: ${name}`);
  lines.push('');
  lines.push(`- generated_at: ${new Date().toISOString()}`);
  lines.push(`- procedure: procedures/${name}.json`);
  lines.push('');

  let ok = true;

  for(let i=0;i<steps.length;i++){
    const st = steps[i] || {};
    if(st.kind !== 'shell') continue;
    const cmd = String(st.cmd || '').trim();
    if(!cmd) continue;

    lines.push(`## Step ${i+1}`);
    lines.push('');
    lines.push('```sh');
    lines.push(cmd);
    lines.push('```');

    const res = spawnSync(cmd, { shell: true, encoding: 'utf-8' });
    lines.push('');
    lines.push(`- exit: ${res.status}`);
    if(res.stdout){
      lines.push('');
      lines.push('### stdout');
      lines.push('```');
      lines.push(res.stdout.trimEnd());
      lines.push('```');
    }
    if(res.stderr){
      lines.push('');
      lines.push('### stderr');
      lines.push('```');
      lines.push(res.stderr.trimEnd());
      lines.push('```');
    }
    lines.push('');

    if(res.status !== 0){
      ok = false;
      break;
    }
  }

  lines.push('## Result');
  lines.push('');
  lines.push(ok ? '- OK' : '- FAIL');

  fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf-8');
  console.log(outPath);
  process.exit(ok ? 0 : 2);
}

function main(){
  const cmd = process.argv[2] || 'status';
  if(cmd === 'status') return cmdStatus();
  if(cmd === 'report') return cmdReport();
  if(cmd === 'plan') return cmdPlan();
  if(cmd === 'guard') return cmdGuard();
  if(cmd === 'run') return cmdRun();
  console.error('Usage: node src/kit.js status|report|plan|guard|run <procedureName>');
  process.exit(2);
}

main();
