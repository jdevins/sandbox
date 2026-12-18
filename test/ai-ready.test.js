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
