#!/usr/bin/env node
/**
 * ai-ready audit: read-only report on how ready a Node server is for
 * agent-only maintenance, measured against model.js.
 *
 *   node tools/ai-ready/audit.js [root] [--apps apps] [--trace "npm test"] [--cost]
 *        [--pricing prices.json] [--assume assumptions.json] [--json] [--out report.md]
 *
 * --trace runs the command with fs writes observed (it executes the target's
 * code, so only trace a server you trust; prefer a throwaway worktree).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRepo } from './lib/repo.js';
import { placementChecks } from './lib/checks/placement.js';
import { isolationChecks } from './lib/checks/isolation.js';
import { legibilityChecks } from './lib/checks/legibility.js';
import { traceWrites } from './lib/trace/run.js';
import { toMarkdown } from './lib/report.js';
import { appStats } from './lib/stats.js';
import { costPlan } from './lib/cost.js';
import { pricing as defaultPricing } from './pricing.js';
import { findings as catalog } from './model.js';

export function audit(root, { apps = 'apps', trace, cost, pricing = defaultPricing, assumptions } = {}) {
  const toolDir = path.relative(path.resolve(root), path.dirname(fileURLToPath(import.meta.url))).split(path.sep).join('/');
  const repo = loadRepo(root, { appsDir: apps, exclude: toolDir.startsWith('..') ? [] : [toolDir] });
  const results = [
    ...placementChecks(repo),
    ...isolationChecks(repo),
    ...legibilityChecks(repo),
  ].map((f) => ({ source: 'static', ...f }));

  let traceInfo = null;
  if (trace) {
    traceInfo = traceWrites(repo, trace);
    results.push(...traceInfo.findings);
  }

  const withMeta = results.map((f) => ({ ...f, app: f.app || '(server)', severity: catalog[f.id].severity }));
  const order = { error: 0, warn: 1, info: 2 };
  withMeta.sort((a, b) => order[a.severity] - order[b.severity] || a.app.localeCompare(b.app) || a.id.localeCompare(b.id));
  const report = { root: path.resolve(root), apps: repo.apps.map((a) => a.name), trace: traceInfo && { command: trace, exitCode: traceInfo.exitCode, events: traceInfo.events }, findings: withMeta };
  if (cost) report.cost = costPlan(report, appStats(repo), { pricing, assumptions });
  return report;
}

function parseArgs(argv) {
  const opts = { root: '.' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--apps') opts.apps = argv[++i];
    else if (a === '--trace') opts.trace = argv[++i];
    else if (a === '--json') opts.json = true;
    else if (a === '--cost') opts.cost = true;
    else if (a === '--pricing') opts.pricing = JSON.parse(readFileSync(argv[++i], 'utf8'));
    else if (a === '--assume') opts.assumptions = JSON.parse(readFileSync(argv[++i], 'utf8'));
    else if (a === '--out') opts.out = argv[++i];
    else opts.root = a;
  }
  return opts;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const opts = parseArgs(process.argv.slice(2));
  const report = audit(opts.root, opts);
  const text = opts.json ? JSON.stringify(report, null, 2) : toMarkdown(report);
  if (opts.out) writeFileSync(opts.out, text);
  else process.stdout.write(text + '\n');
  process.exitCode = report.findings.some((f) => f.severity === 'error') ? 1 : 0;
}
