/**
 * Repair-vs-rebuild cost model. Measured inputs come from stats + findings;
 * everything guessed lives in `assumptions` so it can be calibrated against
 * real session usage and overridden without touching the math.
 *
 * Cost of a work item (agent sessions resend context every turn):
 *   turns * avgContext * cacheRead + newInput * cacheWrite + output * outputPrice
 * where avgContext = baseContext + reads / 2 (reads accumulate over the session).
 */
export const assumptions = {
  baseContext: 25_000,        // system prompt + CLAUDE.md + tool schemas per turn
  toolResultPerTurn: 2_500,   // new input per turn besides file reads
  chatterOutPerTurn: 800,     // output per turn besides code (reasoning, messages)
  tokensPerLine: 12,
  retry: 1.5,                 // output multiplier for rework
  band: { low: 0.6, high: 1.8, highUntested: 2.5 },
  turnsPerTask: 6,            // a typical future change to one app
  tasksPerCommit: 1,          // projected tasks = commits in window * this, scaled to 12 months
  expectedTasks: {},          // { app: tasks in next 12 months } beats the git projection; supply it
  correctionTurns: 2,         // cost of one wrong-data-path mistake
  correctionRate: { base: 0.04, perDataError: 0.04, cap: 0.25 },
  orientReadNoGuide: 0.15,    // share of app code re-read per task when no local guide exists
  minutesPerCorrection: 5,    // your time per mistake you have to notice and redirect
};

const DATA_IDS = new Set(['data-mixed-lifecycle', 'data-shared-root', 'data-writes-tracked', 'data-outside-server', 'data-undeclared']);

function priceItem({ turns, read = 0, output = 0, reviewMin = 0, untested = false }, p, a) {
  const avgCtx = a.baseContext + read / 2;
  const newIn = read + turns * a.toolResultPerTurn;
  const out = output * a.retry + turns * a.chatterOutPerTurn;
  const usd = (turns * avgCtx * p.cacheRead + newIn * p.cacheWrite1h + out * p.output) / 1e6;
  const hi = untested ? a.band.highUntested : a.band.high;
  return { turns: round(turns, 1), tokens: Math.round(turns * avgCtx + newIn + out), usd: { low: usd * a.band.low, expected: usd, high: usd * hi }, reviewMin: Math.round(reviewMin) };
}

function sum(items) {
  const z = { turns: 0, tokens: 0, usd: { low: 0, expected: 0, high: 0 }, reviewMin: 0 };
  for (const i of items.filter(Boolean)) {
    z.turns += i.turns; z.tokens += i.tokens; z.reviewMin += i.reviewMin;
    for (const k of ['low', 'expected', 'high']) z.usd[k] += i.usd[k];
  }
  z.turns = round(z.turns, 1);
  return z;
}

/** Work items for one app, each priced. */
function appWork(s, fs, p, a) {
  const err = fs.filter((f) => f.severity === 'error' && DATA_IDS.has(f.id)).length;
  const warn = fs.filter((f) => f.severity === 'warn' && DATA_IDS.has(f.id)).length;
  const kernel = fs.find((f) => f.id === 'iso-kernel-import');
  const kernelImports = kernel ? kernel.detail.split(',').length : 0;
  const noGuide = fs.some((f) => f.id === 'legibility-no-local-guide');
  const big = fs.filter((f) => f.id === 'legibility-large-file').map((f) => Number(f.detail.match(/^(\d+)/)[1]) * 10);
  const footprint = Math.min(s.codeTokens, 40_000);
  const untested = !s.tested;

  const repairData = err + warn === 0 ? null : priceItem({
    turns: 3 + 3 * err + 1.5 * warn + (s.liveData ? 3 : 0) + (untested ? 3 : 0),
    read: footprint * 0.5,
    output: (err * 40 + warn * 15 + (untested ? 60 : 0)) * a.tokensPerLine,
    reviewMin: 5 * err + (s.liveData ? 15 : 0),
    untested,
  }, p, a);
  const guide = noGuide ? priceItem({ turns: 2, read: footprint * 0.3, output: 50 * a.tokensPerLine, reviewMin: 3 }, p, a) : null;
  const split = big.length ? priceItem({ turns: 3 * big.length, read: big.reduce((x, y) => x + y, 0), output: big.reduce((x, y) => x + y, 0) * 1.1, reviewMin: 5 * big.length, untested }, p, a) : null;
  const portAdapt = priceItem({ turns: 2 + kernelImports, read: 3_000, output: kernelImports * 20 * a.tokensPerLine, reviewMin: 5 }, p, a);
  const rewrite = priceItem({ turns: 8 + s.codeTokens / 1_500, read: s.codeTokens * 0.6, output: s.codeTokens, reviewMin: 20 + s.codeTokens / 2_000 + (s.liveData ? 15 : 0), untested }, p, a);

  // Friction per future task, now vs after repair (same end state for every path).
  const rate = (e) => Math.min(a.correctionRate.base + a.correctionRate.perDataError * e, a.correctionRate.cap);
  const turnUsd = priceItem({ turns: 1, read: footprint * 0.3 }, p, a).usd.expected;
  const extraRead = noGuide ? footprint * a.orientReadNoGuide : 0;
  const savingUsd = (extraRead * (p.cacheWrite1h + p.cacheRead * a.turnsPerTask / 2)) / 1e6 + (rate(err) - rate(0)) * a.correctionTurns * turnUsd;
  const savingMin = (rate(err) - rate(0)) * a.minutesPerCorrection;

  return { err, warn, repairData, guide, split, portAdapt, rewrite, savingUsd, savingMin };
}

export function costPlan(report, stats, { pricing, assumptions: over = {} } = {}) {
  const a = { ...assumptions, ...over };
  const p = pricing;
  const apps = stats.map((s) => {
    const fs = report.findings.filter((f) => f.app === s.app);
    const w = appWork(s, fs, p, a);
    const tasks12m = a.expectedTasks[s.app] ?? Math.round(s.commits * a.tasksPerCommit * (12 / s.months));
    const repair = sum([w.repairData, w.guide]);
    const verdict = s.app === '(server)' ? 'kernel (see scenarios)'
      : tasks12m === 0 ? 'leave / archive'
      : w.rewrite.usd.expected < repair.usd.expected ? 'rewrite'
      : w.err + w.warn ? 'repair' : 'guide only';
    const breakEven = w.savingUsd > 0 ? repair.usd.expected / w.savingUsd : Infinity;
    return { ...s, ...w, repair, tasks12m, verdict, breakEvenTasks: breakEven, net12m: tasks12m * w.savingUsd - repair.usd.expected, minutesSaved12m: tasks12m * w.savingMin };
  });

  const active = apps.filter((x) => x.app !== '(server)' && x.tasks12m > 0);
  const server = stats.find((s) => s.app === '(server)');
  const kernelRead = server.codeTokens;
  const kernel = {
    inPlace: priceItem({ turns: 20 + (server.liveData ? 4 : 0), read: kernelRead, output: 400 * a.tokensPerLine, reviewMin: 30 + (server.liveData ? 15 : 0) }, p, a),
    strangler: priceItem({ turns: 25 + (server.liveData ? 4 : 0), read: kernelRead, output: 700 * a.tokensPerLine, reviewMin: 40 + (server.liveData ? 15 : 0) }, p, a),
    fresh: priceItem({ turns: 38, read: kernelRead * 1.5, output: 1_200 * a.tokensPerLine, reviewMin: 60 }, p, a),
  };
  const scenarios = [
    { id: 'A', name: 'Repair in place', items: [kernel.inPlace, ...active.map((x) => x.repair)] },
    { id: 'B', name: 'New server, port active apps', items: [kernel.fresh, ...active.flatMap((x) => [x.repair, x.portAdapt])] },
    { id: 'C', name: 'New kernel inside this repo, migrate apps as touched', items: [kernel.strangler, ...active.flatMap((x) => [x.repair, { ...x.portAdapt, turns: x.portAdapt.turns / 2, tokens: x.portAdapt.tokens / 2, usd: halve(x.portAdapt.usd), reviewMin: x.portAdapt.reviewMin / 2 }])] },
    { id: 'R', name: 'New server, rewrite active apps from scratch', items: [kernel.fresh, ...active.map((x) => x.rewrite)] },
  ].map((sc) => ({ id: sc.id, name: sc.name, ...sum(sc.items) }));

  return { pricing: p, assumptions: a, apps, kernel, scenarios };
}

const halve = (u) => ({ low: u.low / 2, expected: u.expected / 2, high: u.high / 2 });
const round = (n, d) => Math.round(n * 10 ** d) / 10 ** d;
