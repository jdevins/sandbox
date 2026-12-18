import path from 'node:path';
import { trackedUnder } from '../repo.js';

const DATA_WORD = /(^|\/)(data|var|storage|uploads|runs|state|cache|db|repacks?|registries|exports?|inbox|outbox)(\/|$)/;
const FS_IMPORT = /from\s+['"](node:)?fs(\/promises)?['"]|require\(['"](node:)?fs/;
const WRITE_CALL = /\b(writeFile|writeFileSync|appendFile|appendFileSync|createWriteStream|mkdir|mkdirSync|rename|renameSync|copyFile|copyFileSync|unlink|unlinkSync|rmSync|rm)\s*\(/g;
const HAS_WRITE = new RegExp(WRITE_CALL.source);

/**
 * Data placement checks: is each app's data in a folder whose lifecycle is
 * unambiguous, owned by that app, and inside the server tree?
 */
export function placementChecks(repo) {
  return [...mixedLifecycle(repo), ...writeSites(repo), ...undeclared(repo)];
}

/** A folder holding both git-tracked and git-ignored data: the "muddied" gotcha. */
function mixedLifecycle(repo) {
  const ignored = new Set([...repo.ignorePatterns, ...repo.ignoredOnDisk]);
  const byParent = new Map();
  for (const p of ignored) {
    if (!DATA_WORD.test(p)) continue;
    const parent = path.posix.dirname(p);
    if (parent === '.') continue;
    const tracked = trackedUnder(repo.tracked, parent).filter((f) => !f.startsWith(p + '/') && f !== p);
    if (!tracked.length) continue;
    const entry = byParent.get(parent) || { ignored: new Set(), tracked };
    entry.ignored.add(p);
    byParent.set(parent, entry);
  }
  return [...byParent].map(([dir, e]) => ({
    id: 'data-mixed-lifecycle',
    app: repo.ownerOf(dir),
    where: dir + '/',
    detail: `${e.tracked.length} tracked file(s) beside ignored: ${[...e.ignored].map((p) => path.posix.relative(dir, p)).join(', ')}`,
  }));
}

/** Static scan of fs write calls, classified by the base path the file builds on. */
function writeSites(repo) {
  const out = [];
  for (const [file, src] of repo.source) {
    if (!FS_IMPORT.test(src)) continue;
    const calls = [...src.matchAll(WRITE_CALL)].map((m) => m[1]);
    if (!calls.length) continue;
    const app = repo.ownerOf(file);
    const ops = [...new Set(calls)].join(', ');
    if (/homedir\(\)|process\.env\.HOME\b|['"]~\//.test(src)) {
      out.push({ id: 'data-outside-server', app, where: file, detail: `${ops} in a file that builds home-directory paths (static guess; confirm with --trace)` });
    }
    if (app && /\(\s*ROOT\s*,\s*['"]data['"]/.test(src)) {
      out.push({ id: 'data-shared-root', app, where: file, detail: `${ops} under <server>/data` });
    }
  }
  return out;
}

/** Apps that persist data (they own write sites or data dirs) but declare no zones in meta. */
function undeclared(repo) {
  const out = [];
  for (const app of repo.apps) {
    const entry = [...repo.source].find(([f]) => f === `${app.dir}/index.js`);
    if (entry && /\bdata\s*:\s*\{/.test(entry[1].split('createApp')[0])) continue;
    const persists = [...repo.source].some(([f, s]) => repo.ownerOf(f) === app.name && FS_IMPORT.test(s) && HAS_WRITE.test(s))
      || [...repo.tracked].some((f) => f.startsWith(app.dir + '/') && DATA_WORD.test(f.slice(app.dir.length)));
    if (persists) out.push({ id: 'data-undeclared', app: app.name, where: `${app.dir}/index.js`, detail: 'no meta.data zone declaration' });
  }
  return out;
}
