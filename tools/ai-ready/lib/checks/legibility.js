const GUIDES = ['CLAUDE.md', 'AGENTS.md'];
const LINE_BUDGET = 600;

/** Legibility: can an agent orient inside one app without reading all of it? */
export function legibilityChecks(repo) {
  const out = [];
  for (const app of repo.apps) {
    if (!GUIDES.some((g) => repo.tracked.has(`${app.dir}/${g}`))) {
      out.push({ id: 'legibility-no-local-guide', app: app.name, where: app.dir + '/', detail: `no ${GUIDES.join(' / ')}` });
    }
  }
  for (const [file, src] of repo.source) {
    const lines = src.split('\n').length;
    if (lines > LINE_BUDGET) out.push({ id: 'legibility-large-file', app: repo.ownerOf(file), where: file, detail: `${lines} lines (budget ${LINE_BUDGET})` });
  }
  return out;
}
