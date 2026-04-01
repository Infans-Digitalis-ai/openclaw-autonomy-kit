#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const WORKSPACE = path.resolve(process.cwd(), '..', '..');
const SYSINFO = path.join(WORKSPACE, 'aegis', 'data', 'system-info.json');

function readJSON(p){
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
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

function main(){
  const cmd = process.argv[2] || 'status';
  if(cmd === 'status') return cmdStatus();
  if(cmd === 'report') return cmdReport();
  console.error('Usage: node src/kit.js status|report');
  process.exit(2);
}

main();
