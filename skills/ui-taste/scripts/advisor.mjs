#!/usr/bin/env node
// Independent design advisor: a fresh, isolated Claude Code session critiques
// screenshots (or verifies a build against its spec) without ever seeing the app's
// code, CLAUDE.md, project memory, skills, MCP servers or this conversation.
//
// Usage:
//   node advisor.mjs critique --url <url> [--url <url>...] | --shots <dir>
//        [--job "<what users do here>"] [--brand <BRAND.md>] [--out <dir>]
//   node advisor.mjs verify --spec <out>/critique.md --before <out>/shots
//        --url <url>... | --shots <dir>  [--deviations <file>] [--out <dir>]
//
// Common options:
//   --model <alias|id>   critic model; pick a different one than the builder (e.g. opus)
//   --budget <usd>       spend cap for the critic run (default 2)
//   --claude <path>      claude binary (default: claude on PATH)
//   --keep               keep the isolated work folder for inspection
//   --dry-run            build the folder and print the command, don't call the model
//
// Output: <out>/critique.md or <out>/verify.md, <out>/shots/, <out>/run.json.
// verify exits 0 on ACCEPT, 2 on REVISE.

import { spawnSync } from 'node:child_process';
import {
  mkdtempSync, mkdirSync, cpSync, readdirSync, existsSync, writeFileSync,
  readFileSync, realpathSync, rmSync, statSync,
} from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, dirname, resolve, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const IMG = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const RULES = ['layout.md', 'controls.md', 'principles.md', 'anti-patterns.md', 'components.md', 'tokens.md'];

function die(msg) { console.error(`advisor: ${msg}`); process.exit(1); }

function parseArgs(argv) {
  const [mode, ...rest] = argv;
  const opts = { mode, url: [], budget: '2', claude: 'claude', out: 'ui-advice' };
  for (let i = 0; i < rest.length; i++) {
    const k = rest[i].replace(/^--/, '');
    if (k === 'keep' || k === 'dry-run') { opts[k] = true; continue; }
    const v = rest[++i];
    if (v === undefined) die(`--${k} needs a value`);
    if (k === 'url') opts.url.push(v); else opts[k] = v;
  }
  if (!['critique', 'verify'].includes(mode)) {
    die('first argument must be "critique" or "verify" (see the top of this file)');
  }
  if (!opts.url.length && !opts.shots) die('give --url <url> or --shots <dir>');
  if (mode === 'verify' && (!opts.spec || !opts.before)) die('verify needs --spec and --before');
  if (opts.job && opts.job.length > 300) die('--job is one line about the user task (max 300 chars), not a design brief');
  return opts;
}

// The critic must not sit under anything Claude Code would pick up as project context.
function assertIsolated(dir) {
  const markers = ['CLAUDE.md', 'CLAUDE.local.md', 'AGENTS.md', '.claude', '.git', '.mcp.json'];
  const userConfig = join(homedir(), '.claude'); // loaded anyway; isolated by flags and env
  for (let d = dirname(dir); ; d = dirname(d)) {
    for (const m of markers) {
      if (join(d, m) !== userConfig && existsSync(join(d, m))) die(`${join(d, m)} is above the work folder; set TMPDIR to a clean location`);
    }
    if (dirname(d) === d) break;
  }
}

function copyImages(from, to, prefix = '') {
  mkdirSync(to, { recursive: true });
  const files = readdirSync(from).filter((f) => IMG.has(extname(f).toLowerCase()));
  if (!files.length) die(`no images in ${from}`);
  for (const f of files) cpSync(join(from, f), join(to, prefix + f));
  return files.length;
}

function capture(urls, to, label) {
  mkdirSync(to, { recursive: true });
  urls.forEach((url, i) => {
    const slug = new URL(url).pathname.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home';
    const name = urls.length > 1 ? `${String(i + 1).padStart(2, '0')}-${slug}-${label}` : `${slug}-${label}`;
    const r = spawnSync(process.execPath, [join(SKILL, 'scripts/screenshot.mjs'), url, to, name], { stdio: 'inherit' });
    if (r.status !== 0) die(`screenshot failed for ${url}`);
  });
}

function buildFolder(opts) {
  const work = realpathSync(mkdtempSync(join(tmpdir(), 'ui-critic-')));
  assertIsolated(work);
  mkdirSync(join(work, 'rules'));
  for (const f of RULES) cpSync(join(SKILL, 'references', f), join(work, 'rules', f));
  mkdirSync(join(work, 'brand'));
  const brand = opts.brand || join(SKILL, 'brand/BRAND.md');
  if (!existsSync(brand)) die(`brand file not found: ${brand}`);
  cpSync(brand, join(work, 'brand/BRAND.md'));

  if (opts.mode === 'critique') {
    const shots = join(work, 'shots');
    if (opts.shots) copyImages(opts.shots, shots); else capture(opts.url, shots, 'before');
    if (opts.job) writeFileSync(join(work, 'job.txt'), opts.job.replace(/\s+/g, ' ').trim() + '\n');
  } else {
    cpSync(opts.spec, join(work, 'spec.md'));
    copyImages(opts.before, join(work, 'shots/before'));
    const after = join(work, 'shots/after');
    if (opts.shots) copyImages(opts.shots, after); else capture(opts.url, after, 'after');
    if (opts.deviations) cpSync(opts.deviations, join(work, 'deviations.txt'));
  }
  return work;
}

// Use only flags this CLI version actually has; say what isolation we got.
function buildCommand(opts) {
  const help = spawnSync(opts.claude, ['--help'], { encoding: 'utf8' });
  if (help.error) die(`can't run "${opts.claude}": ${help.error.message}`);
  const has = (flag) => new RegExp(`${flag}\\b`).test(help.stdout);
  const system = readFileSync(join(SKILL, 'advisor', opts.mode === 'critique' ? 'critic.md' : 'verify.md'), 'utf8');
  const prompt = opts.mode === 'critique'
    ? 'Review the screenshots in ./shots following your brief. Read ./rules, ./brand/BRAND.md and ./job.txt (if present) first. Reply with the report only.'
    : 'Verify the after screenshots in ./shots/after against ./spec.md following your brief. Reply with the report only.';

  const args = ['-p', prompt, '--output-format', 'json', '--system-prompt', system];
  const isolation = ['fresh empty cwd', 'CLAUDE.md disabled (env)', 'auto memory disabled (env)'];
  if (process.env.ANTHROPIC_API_KEY && has('--bare')) { args.push('--bare'); isolation.push('bare mode'); }
  else if (has('--safe-mode')) { args.push('--safe-mode'); isolation.push('safe mode (no skills, plugins, hooks, MCP, CLAUDE.md)'); }
  if (has('--restricted')) { args.push('--restricted'); isolation.push('restricted (no Bash/WebFetch, files confined to cwd)'); }
  args.push('--tools', 'Read,Glob', '--allowedTools', 'Read', 'Glob');
  isolation.push('tools: Read, Glob only');
  if (has('--strict-mcp-config')) args.push('--strict-mcp-config');
  args.push('--disallowedTools', 'mcp__*');
  if (/dontAsk/.test(help.stdout)) args.push('--permission-mode', 'dontAsk');
  if (has('--no-session-persistence')) args.push('--no-session-persistence');
  if (has('--max-budget-usd')) args.push('--max-budget-usd', opts.budget);
  if (opts.model) args.push('--model', opts.model);

  const env = { ...process.env, CLAUDE_CODE_DISABLE_CLAUDE_MDS: '1', CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1' };
  for (const k of ['CLAUDECODE', 'CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD', 'CLAUDE_ADDITIONAL_DIRECTORIES']) delete env[k];
  return { args, env, isolation };
}

function listTree(dir, base = dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? listTree(p, base) : [p.slice(base.length + 1)];
  });
}

const opts = parseArgs(process.argv.slice(2));
const work = buildFolder(opts);
const { args, env, isolation } = buildCommand(opts);
const out = resolve(opts.out);
mkdirSync(out, { recursive: true });
const shown = args.map((a) => (a.length > 80 ? `<${a.length} chars>` : a));

console.error(`advisor: isolated folder ${work}\n  ${listTree(work).join('\n  ')}`);
console.error(`advisor: isolation: ${isolation.join('; ')}`);
if (opts['dry-run']) {
  console.log([opts.claude, ...shown].join(' '));
  if (!opts.keep) rmSync(work, { recursive: true, force: true });
  process.exit(0);
}

console.error(`advisor: running ${opts.mode}${opts.model ? ` on ${opts.model}` : ''} (cap $${opts.budget})…`);
const r = spawnSync(opts.claude, args, { cwd: work, env, encoding: 'utf8', maxBuffer: 64 << 20, timeout: 20 * 60 * 1000 });
let res;
try { res = JSON.parse(r.stdout); } catch { die(`critic returned no JSON.\n${r.stderr || r.stdout}`.slice(0, 2000)); }
if (res.is_error || !res.result) die(`critic failed (${res.subtype || res.terminal_reason || 'error'}): ${res.result || r.stderr}`.slice(0, 2000));

const report = join(out, `${opts.mode}.md`);
writeFileSync(report, res.result.trim() + '\n');
cpSync(join(work, 'shots'), join(out, 'shots'), { recursive: true });
writeFileSync(join(out, 'run.json'), JSON.stringify({
  mode: opts.mode, model: opts.model || 'default', cost_usd: res.total_cost_usd,
  isolation, command: shown, at: new Date().toISOString(),
}, null, 2));
if (!opts.keep) rmSync(work, { recursive: true, force: true });

console.log(report);
console.error(`advisor: done, cost $${(res.total_cost_usd ?? 0).toFixed(2)}`);
if (opts.mode === 'verify') process.exit(/^#+\s*Verdict\s*\n+\s*`?ACCEPT/im.test(res.result) ? 0 : 2);
