import { describe, it, expect } from 'vitest';
import { flattenSteps } from '../src/render/shared/flattenSteps.js';

describe('flattenSteps', () => {
  const steps = [
    { from: 'a', to: 'b', label: 'first', duration: 100 },
    {
      branch: 'check',
      condition: 'x',
      thenLabel: 'Then',
      elseLabel: 'Else',
      then: [{ from: 'b', to: 'c', label: 'then-path', duration: 100 }],
      else: [
        { from: 'b', to: 'd', label: 'else-path-1', duration: 100 },
        { from: 'd', to: 'b', label: 'else-path-2', duration: 100 },
      ],
    },
    { from: 'b', to: 'e', label: 'last', duration: 100 },
  ];

  it('substitutes the then[] array for a "then" outcome', () => {
    expect(flattenSteps(steps, 'then').map((s) => s.label)).toEqual(['first', 'then-path', 'last']);
  });

  it('substitutes the else[] array for an "else" outcome', () => {
    expect(flattenSteps(steps, 'else').map((s) => s.label)).toEqual([
      'first',
      'else-path-1',
      'else-path-2',
      'last',
    ]);
  });

  it('leaves a branch-free step list unchanged', () => {
    const plain = [{ from: 'a', to: 'b', label: 'only', duration: 100 }];
    expect(flattenSteps(plain, 'then')).toEqual(plain);
  });

  it('the toString()-embedded source evaluates to an equivalent function (regresses the embedding technique used by both renderers)', () => {
    const rebuilt = new Function(`return (${flattenSteps.toString()})`)();
    expect(rebuilt(steps, 'then').map((s) => s.label)).toEqual(['first', 'then-path', 'last']);
  });
});
