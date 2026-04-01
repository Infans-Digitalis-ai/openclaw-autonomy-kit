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

function main(){
  const cmd = process.argv[2] || 'status';
  if(cmd === 'status') return cmdStatus();
  console.error('Usage: node src/kit.js status');
  process.exit(2);
}

main();
