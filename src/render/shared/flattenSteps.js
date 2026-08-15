export function flattenSteps(steps, outcome) {
  const out = [];
  for (const step of steps) {
    if (step.branch) {
      const chosen = outcome === 'then' ? step.then : step.else;
      out.push(...chosen);
    } else {
      out.push(step);
    }
  }
  return out;
}
