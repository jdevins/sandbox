import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync, mkdtempSync, realpathSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PRELOAD = fileURLToPath(new URL('./preload.js', import.meta.url));
const TOOL_DIR = path.dirname(path.dirname(path.dirname(PRELOAD)));

/**
 * Run `command` in root with fs writes traced, then classify every observed
 * write against the repo snapshot. Catches what static scanning can't:
 * paths built from injected config (e.g. a store handed a dir by its app).
 */
export function traceWrites(repo, command) {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'ai-ready-'));
  const out = path.join(tmp, 'writes.jsonl');
  const env = { ...process.env, AI_READY_TRACE: out, NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --import=${PRELOAD}`.trim() };
  const run = spawnSync(command, { cwd: repo.root, env, shell: true, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

  let events = [];
  try { events = readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch {}
  rmSync(tmp, { recursive: true, force: true });

  return { exitCode: run.status, events: events.length, findings: classify(repo, events) };
}

function classify(repo, events) {
  const root = realpathSync(repo.root);
  const tmpRoots = [os.tmpdir(), '/tmp', '/var/folders'].map((p) => { try { return realpathSync(p); } catch { return p; } });
  const seen = new Map();

  for (const e of events) {
    const abs = path.resolve(e.cwd, e.path);
    const writer = e.frames.map((f) => path.relative(root, f)).find((f) => !f.startsWith('..') && !f.startsWith('node_modules') && !f.startsWith(path.relative(root, TOOL_DIR)));
    const writerApp = writer ? repo.ownerOf(writer) : null;
    let finding = null;

    if (abs.startsWith(root + path.sep)) {
      const rel = path.relative(root, abs).split(path.sep).join('/');
      const pathApp = repo.ownerOf(rel);
      if (repo.tracked.has(rel) && e.op !== 'mkdir' && e.op !== 'mkdirSync') {
        finding = { id: 'data-writes-tracked', where: rel };
      } else if (!pathApp && writerApp && rel.startsWith('data/')) {
        finding = { id: 'data-shared-root', where: rel.split('/').slice(0, 2).join('/') };
      }
      if (finding) finding.app = writerApp || pathApp;
    } else if (writer && !tmpRoots.some((t) => abs.startsWith(t + path.sep))) {
      // writer required: tooling (npm, the test runner) writing its own caches is not the server's doing
      finding = { id: 'data-outside-server', app: writerApp, where: abs.replace(os.homedir(), '~') };
    }
    if (!finding) continue;

    const key = `${finding.id}|${finding.app}|${finding.where}`;
    const prev = seen.get(key) || { ...finding, ops: new Set(), writers: new Set(), source: 'trace' };
    prev.ops.add(e.op);
    if (writer) prev.writers.add(writer);
    seen.set(key, prev);
  }

  return [...seen.values()].map(({ ops, writers, ...f }) => ({ ...f, detail: `observed ${[...ops].join(', ')} by ${[...writers].slice(0, 3).join(', ') || 'unknown'}` }));
}
