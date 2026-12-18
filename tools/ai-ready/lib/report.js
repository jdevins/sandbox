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
  if (report.cost) lines.push('', ...costMarkdown(report.cost));
  return lines.join('\n');
}

const usd = (u) => `$${u.low.toFixed(2)} / $${u.expected.toFixed(2)} / $${u.high.toFixed(2)}`;
const be = (n) => (Number.isFinite(n) ? n.toFixed(0) : 'never');

function costMarkdown(c) {
  const p = c.pricing;
  return [
    '## Cost',
    '',
    `Model ${p.model}; per MTok: cache read $${p.cacheRead}, 1h cache write $${p.cacheWrite1h}, output $${p.output} (source ${p.source}, checked ${p.checked}). On a subscription plan this is an API-equivalent figure.`,
    'Dollar ranges are low / expected / high. Review = your minutes. Tokens include context resent each turn.',
    '',
    '### Scenarios',
    '',
    '| | scenario | turns | tokens | $ low / exp / high | your review |',
    '|---|---|---|---|---|---|',
    ...c.scenarios.map((s) => `| ${s.id} | ${s.name} | ${s.turns} | ${Math.round(s.tokens / 1000)}k | ${usd(s.usd)} | ${Math.round(s.reviewMin)} min |`),
    '',
    '### Per app',
    '',
    '| app | code tok (est) | commits | last touched | tested | live data | repair $ | rewrite $ | port turns | split big files $ | saving/task $ | break-even tasks | tasks/12mo | verdict |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...c.apps.map((x) => `| ${x.app} | ${x.codeTokens} | ${x.commits} | ${x.lastTouched} | ${x.tested ? 'yes' : 'no'} | ${x.liveData ? 'yes' : 'no'} | ${usd(x.repair.usd)} | ${usd(x.rewrite.usd)} | ${x.portAdapt.turns} | ${x.split ? usd(x.split.usd) : '-'} | ${x.savingUsd.toFixed(3)} | ${be(x.breakEvenTasks)} | ${x.tasks12m} | ${x.verdict} |`),
    '',
    '### Assumptions (guesses; calibrate against real session usage)',
    '',
    ...Object.entries(c.assumptions).map(([k, v]) => `- ${k}: ${JSON.stringify(v)}`),
  ];
}
