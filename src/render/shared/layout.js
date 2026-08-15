const COLUMN_WIDTH = 220;
const ROW_HEIGHT = 140;

function markMainNodes(steps) {
  const mainNodes = new Set();
  for (const step of steps) {
    if (step.branch) continue;
    mainNodes.add(step.from);
    mainNodes.add(step.to);
  }
  return mainNodes;
}

function classifyLanes(steps) {
  const mainNodes = markMainNodes(steps);
  const thenOnly = new Set();
  const elseOnly = new Set();

  for (const step of steps) {
    if (!step.branch) continue;
    for (const s of step.then) {
      if (!mainNodes.has(s.from)) thenOnly.add(s.from);
      if (!mainNodes.has(s.to)) thenOnly.add(s.to);
    }
    for (const s of step.else) {
      if (!mainNodes.has(s.from)) elseOnly.add(s.from);
      if (!mainNodes.has(s.to)) elseOnly.add(s.to);
    }
  }

  const lane = new Map();
  for (const id of thenOnly) if (!elseOnly.has(id)) lane.set(id, -1);
  for (const id of elseOnly) if (!thenOnly.has(id)) lane.set(id, 1);
  return lane;
}

function flattenForColumns(steps) {
  const flat = [];
  for (const step of steps) {
    if (step.branch) flat.push(...step.then, ...step.else);
    else flat.push(step);
  }
  return flat;
}

export function layoutTemplate(template) {
  const laneById = classifyLanes(template.steps);
  const columnById = new Map();
  let nextColumn = 0;

  for (const step of flattenForColumns(template.steps)) {
    for (const id of [step.from, step.to]) {
      if (!columnById.has(id)) {
        columnById.set(id, nextColumn);
        nextColumn += 1;
      }
    }
  }

  return template.nodes.map((node) => ({
    id: node.id,
    x: (columnById.get(node.id) ?? 0) * COLUMN_WIDTH,
    y: (laneById.get(node.id) ?? 0) * ROW_HEIGHT,
  }));
}
