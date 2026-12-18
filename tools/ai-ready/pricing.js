/**
 * Prices in USD per million tokens. Never edit from memory: copy from the
 * source page and update `checked`. Override at runtime with --pricing <file.json>.
 * On a subscription plan these give an API-equivalent figure, not a bill.
 */
export const pricing = {
  source: 'https://platform.claude.com/docs/en/about-claude/pricing',
  checked: '2026-12-18',
  model: 'claude-opus-5-5',
  input: 4,
  cacheWrite1h: 8,   // Claude Code sessions here use a 1-hour cache TTL
  cacheRead: 0.2,
  output: 20,
};
