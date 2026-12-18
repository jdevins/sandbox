import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

const SKIP_DIRS = new Set(['node_modules', '.git', '.venv', '__pycache__', 'build', 'dist']);

function git(root, args) {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return '';
  }
}

/**
 * Snapshot of the target server: its apps, source files and git view of data.
 * Everything checks need is computed once here so checks stay pure functions.
 */
export function loadRepo(root, { appsDir = 'apps', exclude = [] } = {}) {
  const tracked = new Set(git(root, ['ls-files']).split('\n').filter(Boolean));
  const ignoredOnDisk = git(root, ['ls-files', '--others', '--ignored', '--exclude-standard', '--directory'])
    .split('\n').filter(Boolean).map((p) => p.replace(/\/$/, ''));
  const ignorePatterns = readIgnorePatterns(root);

  const appsRoot = path.join(root, appsDir);
  const apps = existsSync(appsRoot)
    ? readdirSync(appsRoot, { withFileTypes: true })
        .filter((d) => d.isDirectory() && !/^[._]/.test(d.name))
        .map((d) => ({ name: d.name, dir: path.posix.join(appsDir, d.name) }))
    : [];

  const files = walk(root, '').filter((f) => /\.(m?js|cjs)$/.test(f) && !exclude.some((x) => f.startsWith(x + '/')));
  const source = new Map(files.map((f) => [f, readFileSync(path.join(root, f), 'utf8')]));

  return { root, appsDir, apps, tracked, ignoredOnDisk, ignorePatterns, files, source, ownerOf: (f) => ownerOf(apps, f) };
}

function walk(root, rel) {
  const out = [];
  for (const ent of readdirSync(path.join(root, rel), { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name) || ent.name.startsWith('.')) continue;
    const child = rel ? `${rel}/${ent.name}` : ent.name;
    if (ent.isDirectory()) out.push(...walk(root, child));
    else if (statSync(path.join(root, child)).size < 2_000_000) out.push(child);
  }
  return out;
}

/** Path-anchored ignore patterns from every .gitignore (patterns that name a location, not a glob). */
function readIgnorePatterns(root) {
  const out = [];
  for (const gi of git(root, ['ls-files', '--', '*.gitignore', '.gitignore']).split('\n').filter(Boolean)) {
    const base = path.posix.dirname(gi) === '.' ? '' : path.posix.dirname(gi);
    for (const raw of readFileSync(path.join(root, gi), 'utf8').split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('#') || line.startsWith('!')) continue;
      const p = line.replace(/^\//, '').replace(/\/$/, '');
      if (!p.includes('/') || /[*?[]/.test(p)) continue; // unanchored or glob: not a data location
      out.push(base ? `${base}/${p}` : p);
    }
  }
  return out;
}

export function ownerOf(apps, file) {
  const app = apps.find((a) => file === a.dir || file.startsWith(a.dir + '/'));
  return app ? app.name : null;
}

/** Tracked files anywhere below dir. */
export function trackedUnder(tracked, dir) {
  const prefix = dir ? dir + '/' : '';
  const out = [];
  for (const f of tracked) if (f.startsWith(prefix)) out.push(f);
  return out;
}
