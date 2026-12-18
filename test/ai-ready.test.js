import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { audit } from '../tools/ai-ready/audit.js';
import { findings as catalog, zones } from '../tools/ai-ready/model.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('ai-ready: model catalog is well formed', () => {
  assert.deepEqual(Object.keys(zones), ['seed', 'runtime', 'user', 'inbox', 'outbox']);
  for (const [id, f] of Object.entries(catalog)) {
    assert.ok(['error', 'warn', 'info'].includes(f.severity), id);
    assert.ok(f.fix, id);
  }
});

test('ai-ready: static audit of this sandbox flags known data mixing', () => {
  const report = audit(ROOT);
  const has = (id, where) => report.findings.some((f) => f.id === id && f.where === where);

  assert.ok(report.apps.includes('storyboard'));
  assert.ok(has('data-mixed-lifecycle', 'data/'), 'server data/ mixes tracked schedules with ignored runtime files');
  assert.ok(has('data-shared-root', 'apps/storyboard/lib/store.js'));
  assert.ok(report.findings.every((f) => catalog[f.id]), 'every finding id is in the catalog');
  assert.ok(report.findings.every((f) => !f.where.startsWith('tools/ai-ready')), 'the auditor does not audit itself');
});

test('ai-ready: cost plan prices every scenario and keeps rewrite dearest', () => {
  const { cost } = audit(ROOT, { cost: true });
  const by = Object.fromEntries(cost.scenarios.map((s) => [s.id, s]));
  for (const s of cost.scenarios) assert.ok(s.usd.low <= s.usd.expected && s.usd.expected <= s.usd.high, s.id);
  assert.ok(by.R.usd.expected > by.B.usd.expected, 'rewriting costs more than porting');
  assert.ok(by.A.usd.expected < by.B.usd.expected, 'repairing in place costs less than a new kernel');
  assert.ok(cost.pricing.source && cost.pricing.checked, 'prices cite a source and date');
});
