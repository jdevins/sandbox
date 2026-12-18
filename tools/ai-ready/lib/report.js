import { findings as catalog } from '../model.js';

export function toMarkdown(report) {
  const counts = { error: 0, warn: 0, info: 0 };
  for (const f of report.findings) counts[f.severity]++;

  const lines = [
    '# AI-ready audit',
    '',
    `Root: \`${report.root}\` | apps: ${report.apps.length} | errors: ${counts.error} | warnings: ${counts.warn} | info: ${counts.info}`,
  ];
  if (report.trace) lines.push(`Trace: \`${report.trace.command}\` exit ${report.trace.exitCode}, ${report.trace.events} fs writes observed`);

  const byId = new Map();
  for (const f of report.findings) byId.set(f.id, [...(byId.get(f.id) || []), f]);
  for (const [id, list] of byId) {
    const c = catalog[id];
    lines.push('', `## [${c.severity}] ${c.title} (${list.length})`, '', `Fix: ${c.fix}`, '', '| app | where | detail | source |', '|---|---|---|---|');
    for (const f of list) lines.push(`| ${f.app} | \`${f.where}\` | ${String(f.detail).replace(/\|/g, '\\|')} | ${f.source} |`);
  }

  lines.push('', '## Per app', '', '| app | error | warn | info |', '|---|---|---|---|');
  for (const app of [...report.apps, '(server)']) {
    const mine = report.findings.filter((f) => f.app === app);
    lines.push(`| ${app} | ${mine.filter((f) => f.severity === 'error').length} | ${mine.filter((f) => f.severity === 'warn').length} | ${mine.filter((f) => f.severity === 'info').length} |`);
  }
  return lines.join('\n');
}
