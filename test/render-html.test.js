import { describe, it, expect } from 'vitest';
import { parse } from 'node-html-parser';
import { renderHtml } from '../src/render/html.js';
import { templates } from '../src/templates/index.js';

describe('renderHtml', () => {
  for (const template of templates) {
    it(`renders well-formed HTML for "${template.id}"`, () => {
      const source = renderHtml(template);
      const root = parse(source, { comment: false });
      expect(root.querySelector('svg#stage')).not.toBeNull();
      expect(root.querySelector('script[src*="gsap"]')).not.toBeNull();
    });

    it(`includes every node label for "${template.id}"`, () => {
      const source = renderHtml(template);
      for (const node of template.nodes) {
        expect(source).toContain(node.label);
      }
    });
  }

  it('renders outcome-toggle buttons for a branching template', () => {
    const source = renderHtml(templates.find((t) => t.id === 'request-cache-db'));
    expect(source).toContain('Cache hit');
    expect(source).toContain('Cache miss');
  });

  it('renders only a Replay control for a non-branching template', () => {
    const source = renderHtml(templates.find((t) => t.id === 'tcp-handshake'));
    expect(source).toContain('Replay');
    expect(source).toContain('BRANCH = null');
  });

  it('has no unresolved template placeholders', () => {
    for (const template of templates) {
      expect(renderHtml(template)).not.toMatch(/\{\{.*?\}\}/);
    }
  });
});
