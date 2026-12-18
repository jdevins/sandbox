/**
 * The AI-ready data model, as code.
 *
 * Every byte an app persists answers two questions:
 *   1. Who authored it?   app (shipped) | user (typed/uploaded) | machine (observed) | derived
 *   2. What may happen to it? tracked in git | wiped on reset | must survive | handed out
 *
 * The answers collapse into five zones. A zone is a *lifecycle*, not a topic:
 * two files belong in the same folder only if they share git status, reset
 * behaviour, backup policy and audience. Mixing lifecycles in one folder is the
 * root cause of "user data muddied with app runtime data".
 *
 * Data meant for OTHER APPS is deliberately not a zone: it is an API (declared
 * in meta.exports), so the producing app keeps ownership of its shape.
 */
export const zones = {
  seed: {
    author: 'app',
    tracked: true,
    runtimeWrites: false,
    survivesReset: true,
    purpose: 'Core data the app ships with: defaults, catalogs, fixtures. Read-only at runtime; changed by commits.',
  },
  runtime: {
    author: 'app|machine|derived',
    tracked: false,
    runtimeWrites: true,
    survivesReset: false,
    purpose: 'Working state, caches, logs, indexes. Disposable: the app rebuilds it from seed + user.',
  },
  user: {
    author: 'user',
    tracked: 'by sync policy',
    runtimeWrites: true,
    survivesReset: true,
    purpose: 'Content a person (or their machine on their behalf) created. Never wiped by reset; backed up; exportable.',
  },
  inbox: {
    author: 'user|machine',
    tracked: false,
    runtimeWrites: 'drop only',
    survivesReset: true,
    purpose: 'Raw material handed to the app for ingestion. Immutable once dropped; processing results go elsewhere.',
  },
  outbox: {
    author: 'derived',
    tracked: false,
    runtimeWrites: true,
    survivesReset: false,
    purpose: 'Files produced for a human to take away (exports, reports). Regenerable.',
  },
};

/** Suggested physical layout. Seed sits with code; everything mutable sits under one ignored root. */
export const layout = {
  seed: 'apps/<app>/seed/',
  runtime: 'var/<app>/runtime/',
  user: 'var/<app>/user/',
  inbox: 'var/<app>/inbox/',
  outbox: 'var/<app>/outbox/',
};

/** Finding catalog: id -> severity + what to do about it. */
export const findings = {
  'data-mixed-lifecycle': {
    severity: 'error',
    title: 'Tracked and ignored data share a folder',
    fix: 'Split the folder by zone: tracked files to seed/, ignored files to var/<app>/runtime|user.',
  },
  'data-shared-root': {
    severity: 'error',
    title: 'App writes into the server-wide data folder',
    fix: 'Give the app its own zone under var/<app>/ and inject the path via ctx.',
  },
  'data-outside-server': {
    severity: 'warn',
    title: 'Writes outside the server tree',
    fix: 'Declare it in meta.effects (what, where, why) so agents and auditors know the app touches the host.',
  },
  'data-writes-tracked': {
    severity: 'warn',
    title: 'Runtime writes land in git-tracked files',
    fix: 'If it is user content, move it to the user zone with an explicit sync policy; if app state, to runtime.',
  },
  'data-undeclared': {
    severity: 'warn',
    title: 'App persists data but declares no zones',
    fix: 'Add meta.data = { seed, runtime, user, inbox, outbox } listing which zones it uses.',
  },
  'iso-cross-app-import': {
    severity: 'error',
    title: 'Imports code from another app',
    fix: 'Call the other app\'s API, or promote the shared code to the server kernel.',
  },
  'iso-kernel-import': {
    severity: 'info',
    title: 'Imports server internals directly',
    fix: 'Prefer receiving the capability through ctx so the app runs on other servers.',
  },
  'legibility-no-local-guide': {
    severity: 'info',
    title: 'No local CLAUDE.md / AGENTS.md',
    fix: 'Add a short guide: purpose, zones used, API, gotchas.',
  },
  'legibility-large-file': {
    severity: 'info',
    title: 'File over the size budget',
    fix: 'Split by responsibility so an agent can read only what it changes.',
  },
};
