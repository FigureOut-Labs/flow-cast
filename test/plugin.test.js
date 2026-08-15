import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');

function readFrontmatter(markdown) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split('\n')) {
    const [key, ...rest] = line.split(':');
    if (key && rest.length) fields[key.trim()] = rest.join(':').trim();
  }
  return fields;
}

describe('Claude Code plugin packaging', () => {
  it('marketplace.json is valid JSON with the flow-cast plugin registered', () => {
    const manifest = JSON.parse(readFileSync(path.join(ROOT, '.claude-plugin', 'marketplace.json'), 'utf8'));
    expect(manifest.name).toBe('flow-cast');
    expect(manifest.plugins).toHaveLength(1);
    expect(manifest.plugins[0].name).toBe('flow-cast');
    expect(manifest.plugins[0].source).toBe('./plugins/flow-cast');
  });

  it('plugins/flow-cast/SKILL.md has valid frontmatter', () => {
    const markdown = readFileSync(path.join(ROOT, 'plugins', 'flow-cast', 'SKILL.md'), 'utf8');
    const frontmatter = readFrontmatter(markdown);
    expect(frontmatter).not.toBeNull();
    expect(frontmatter.name).toBe('flow-cast');
    expect(/^["']?Use when/.test(frontmatter.description)).toBe(true);
  });

  it('plugins/flow-cast/SKILL.md instructs the agent to invoke the npx CLI', () => {
    const markdown = readFileSync(path.join(ROOT, 'plugins', 'flow-cast', 'SKILL.md'), 'utf8');
    expect(markdown).toContain('npx flow-cast@latest install');
  });
});
