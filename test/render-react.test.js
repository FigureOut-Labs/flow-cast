import { describe, it, expect } from 'vitest';
import ts from 'typescript';
import { renderReact } from '../src/render/react.js';
import { templates } from '../src/templates/index.js';

function hasSyntaxErrors(source) {
  const result = ts.transpileModule(source, {
    reportDiagnostics: true,
    compilerOptions: {
      jsx: ts.JsxEmit.Preserve,
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2020,
    },
  });
  return result.diagnostics.length > 0;
}

describe('renderReact', () => {
  for (const template of templates) {
    it(`renders syntactically valid TSX for "${template.id}"`, () => {
      const source = renderReact(template, { needsUseClientDirective: false });
      expect(hasSyntaxErrors(source)).toBe(false);
    });

    it(`includes every node label for "${template.id}"`, () => {
      const source = renderReact(template, { needsUseClientDirective: false });
      for (const node of template.nodes) {
        expect(source).toContain(node.label);
      }
    });
  }

  it('prepends "use client" only when needsUseClientDirective is true', () => {
    const template = templates[0];
    expect(renderReact(template, { needsUseClientDirective: true }).startsWith('"use client";')).toBe(true);
    expect(renderReact(template, { needsUseClientDirective: false }).startsWith('"use client";')).toBe(false);
  });

  it('renders outcome-toggle buttons for a branching template', () => {
    const source = renderReact(templates.find((t) => t.id === 'request-cache-db'), {
      needsUseClientDirective: false,
    });
    expect(source).toContain('Cache hit');
    expect(source).toContain('Cache miss');
  });

  it('renders only a Replay control for a non-branching template', () => {
    const source = renderReact(templates.find((t) => t.id === 'tcp-handshake'), {
      needsUseClientDirective: false,
    });
    expect(source).toContain('Replay');
    expect(source).not.toContain('chooseOutcome(');
  });
});
