import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const TEXT = /\.(m?js|cjs|ts|json|ejs|html|css|md|py|txt|spec)$/;

function git(root, args) {
  try { return execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }); } catch { return ''; }
}

/**
 * Measured facts per app, kept apart from assumptions so the cost report can
 * say which numbers are real. Tokens are bytes / 4 (an estimate, labelled so).
 */
export function appStats(repo, { months = 6 } = {}) {
  const testSrc = [...repo.source].filter(([f]) => /(^|\/)test\/|\.test\.m?js$/.test(f)).map(([, s]) => s).join('\n');
  const units = [...repo.apps, { name: '(server)', dir: null }];

  return units.map((app) => {
    const scope = app.dir ? [app.dir] : ['src', 'public', 'server.js', 'standards', '.hooks', 'data'];
    const mine = [...repo.tracked].filter((f) => scope.some((d) => f === d || f.startsWith(d + '/')) && TEXT.test(f));
    const code = mine.filter((f) => !/(^|\/)(data|seed)\//.test(f) && !f.endsWith('.md') && f !== 'package-lock.json');
    const bytes = (files) => files.reduce((n, f) => { try { return n + readFileSync(path.join(repo.root, f)).length; } catch { return n; } }, 0);
    const commits = git(repo.root, ['log', `--since=${months} months ago`, '--pretty=format:%h', '--', ...scope]).split('\n').filter(Boolean).length;
    const lastTouched = git(repo.root, ['log', '-1', '--format=%as', '--', ...scope]).trim() || null;
    const tested = app.dir ? testSrc.includes(`/apps/${app.name}`) || testSrc.includes(`apps/${app.name}/`) : /createServer/.test(testSrc);
    const liveData = app.dir
      ? repo.ignoredOnDisk.some((p) => p.startsWith(app.dir + '/')) || repo.ignorePatterns.some((p) => p.startsWith(app.dir + '/data'))
      : repo.ignoredOnDisk.some((p) => p.startsWith('data/'));
    return { app: app.name, codeTokens: Math.round(bytes(code) / 4), dataTokens: Math.round((bytes(mine) - bytes(code)) / 4), commits, months, lastTouched, tested, liveData };
  });
}
