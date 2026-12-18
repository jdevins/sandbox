/**
 * Loaded via NODE_OPTIONS=--import into every process of a traced command.
 * Wraps fs write functions to log { path, op, frames } as JSONL to AI_READY_TRACE.
 * Observes only; every call still goes to the original function.
 */
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { fileURLToPath } from 'node:url';

const OUT = process.env.AI_READY_TRACE;
const append = fs.appendFileSync.bind(fs);
const SELF = fileURLToPath(import.meta.url);

const SYNC = ['writeFileSync', 'appendFileSync', 'mkdirSync', 'renameSync', 'copyFileSync', 'unlinkSync', 'rmSync', 'createWriteStream'];
const CB = ['writeFile', 'appendFile', 'mkdir', 'rename', 'copyFile', 'unlink', 'rm'];
const PROMISES = ['writeFile', 'appendFile', 'mkdir', 'rename', 'copyFile', 'unlink', 'rm'];

function record(op, target) {
  if (typeof target !== 'string' && !(target instanceof URL)) return; // fds and handles: skip
  const p = target instanceof URL ? fileURLToPath(target) : target;
  if (p === OUT) return;
  const frames = (new Error().stack || '').split('\n').slice(2)
    .map((l) => (l.match(/\(?(file:\/\/[^)]+|\/[^):]+):\d+:\d+\)?$/) || [])[1])
    .filter((f) => f && !f.includes(SELF) && !f.startsWith('node:'))
    .map((f) => (f.startsWith('file://') ? fileURLToPath(f.split('?')[0]) : f))
    .slice(0, 6);
  try { append(OUT, JSON.stringify({ op, path: p, cwd: process.cwd(), frames }) + '\n'); } catch {}
}

function wrap(obj, name) {
  const orig = obj[name];
  if (typeof orig !== 'function') return;
  obj[name] = function traced(target, ...rest) {
    record(name, target);
    if (name === 'renameSync' || name === 'copyFileSync' || name === 'rename' || name === 'copyFile') record(name, rest[0]);
    return orig.call(this, target, ...rest);
  };
}

if (OUT) {
  for (const n of [...SYNC, ...CB]) wrap(fs, n);
  for (const n of PROMISES) wrap(fs.promises, n);
  syncBuiltinESMExports();
}
