import path from 'node:path';

const IMPORT = /(?:import\s[^'"]*?from\s*|import\s*\(\s*|require\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g;

/** Isolation: apps reach other apps or the kernel only through declared seams. */
export function isolationChecks(repo) {
  const out = [];
  const kernelByApp = new Map();
  for (const [file, src] of repo.source) {
    const app = repo.ownerOf(file);
    if (!app) continue;
    const kernel = kernelByApp.get(app) || new Set();
    kernelByApp.set(app, kernel);
    for (const m of src.matchAll(IMPORT)) {
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(file), m[1]));
      const owner = repo.ownerOf(target);
      if (owner && owner !== app) {
        out.push({ id: 'iso-cross-app-import', app, where: file, detail: `imports ${target} (app: ${owner})` });
      } else if (!owner && !target.startsWith('..')) {
        kernel.add(target);
      }
    }
  }
  for (const [app, kernel] of kernelByApp) {
    if (kernel.size) out.push({ id: 'iso-kernel-import', app, where: `${repo.appsDir}/${app}/`, detail: [...kernel].sort().join(', ') });
  }
  return out;
}
