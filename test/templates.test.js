import { describe, it, expect } from 'vitest';
import { templates, listTemplates, getTemplate } from '../src/templates/index.js';

const VALID_KINDS = new Set(['actor', 'service', 'cache', 'datastore']);

function collectSteps(steps) {
  const flat = [];
  for (const step of steps) {
    if (step.branch) {
      flat.push(...collectSteps(step.then), ...collectSteps(step.else));
    } else {
      flat.push(step);
    }
  }
  return flat;
}

describe('template library', () => {
  it('ships exactly 5 templates', () => {
    expect(templates).toHaveLength(5);
  });

  it('has unique template ids', () => {
    const ids = templates.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('getTemplate returns null for an unknown id', () => {
    expect(getTemplate('does-not-exist')).toBeNull();
  });

  it('listTemplates exposes id/title/description only', () => {
    for (const entry of listTemplates()) {
      expect(Object.keys(entry).sort()).toEqual(['description', 'id', 'title']);
    }
  });

  for (const template of [
    'request-cache-db',
    'tcp-handshake',
    'dns-resolution',
    'pub-sub',
    'load-balancing',
  ]) {
    describe(template, () => {
      it('has valid node kinds', () => {
        const t = getTemplate(template);
        for (const node of t.nodes) {
          expect(VALID_KINDS.has(node.kind)).toBe(true);
        }
      });

      it('references only declared node ids in every step', () => {
        const t = getTemplate(template);
        const nodeIds = new Set(t.nodes.map((n) => n.id));
        for (const step of collectSteps(t.steps)) {
          expect(nodeIds.has(step.from)).toBe(true);
          expect(nodeIds.has(step.to)).toBe(true);
        }
      });

      it('every branch step declares thenLabel, elseLabel, then[], else[]', () => {
        const t = getTemplate(template);
        for (const step of t.steps) {
          if (step.branch) {
            expect(typeof step.thenLabel).toBe('string');
            expect(typeof step.elseLabel).toBe('string');
            expect(Array.isArray(step.then)).toBe(true);
            expect(Array.isArray(step.else)).toBe(true);
          }
        }
      });
    });
  }
});
