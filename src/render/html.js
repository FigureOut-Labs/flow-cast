import { layoutTemplate } from './shared/layout.js';
import { flattenSteps } from './shared/flattenSteps.js';

const BOX_WIDTH = 80;
const BOX_HEIGHT = 40;
const OFFSET_Y = 180;

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function renderHtml(template) {
  const layout = layoutTemplate(template);
  const positionById = Object.fromEntries(
    layout.map((n) => [n.id, { x: n.x, y: n.y + OFFSET_Y }]),
  );
  const branchStep = template.steps.find((s) => s.branch) ?? null;
  const maxX = Math.max(...layout.map((n) => n.x));
  const svgWidth = maxX + BOX_WIDTH + 60;
  const svgHeight = OFFSET_Y * 2;

  const nodeMarkup = template.nodes
    .map((node) => {
      const pos = positionById[node.id];
      const cx = pos.x + BOX_WIDTH / 2;
      const cy = pos.y + BOX_HEIGHT / 2 + 5;
      return `<rect x="${pos.x}" y="${pos.y}" width="${BOX_WIDTH}" height="${BOX_HEIGHT}" rx="6" class="node-box" />
  <text x="${cx}" y="${cy}" text-anchor="middle" class="node-label">${escapeHtml(node.label)}</text>`;
    })
    .join('\n  ');

  const positionsForCenter = Object.fromEntries(
    Object.entries(positionById).map(([id, pos]) => [id, { x: pos.x + BOX_WIDTH / 2, y: pos.y + BOX_HEIGHT / 2 }]),
  );

  const branchLiteral = branchStep
    ? JSON.stringify({ thenLabel: branchStep.thenLabel, elseLabel: branchStep.elseLabel })
    : 'null';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(template.title)}</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<style>
  body { font-family: system-ui, sans-serif; margin: 0; padding: 24px; background: #0f172a; color: #e2e8f0; }
  #status { font-family: monospace; margin-bottom: 12px; }
  button { margin-right: 8px; }
  .node-label { font-size: 12px; fill: #e2e8f0; }
  .node-box { fill: #1e293b; stroke: #64748b; }
</style>
</head>
<body>
<h1>${escapeHtml(template.title)}</h1>
<div id="status"></div>
<div id="controls"></div>
<svg id="stage" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}">
  ${nodeMarkup}
  <circle id="packet" r="7" fill="#f97316" cx="0" cy="0" />
</svg>
<script>
const POSITIONS = ${JSON.stringify(positionsForCenter)};
const RAW_STEPS = ${JSON.stringify(template.steps)};
const BRANCH = ${branchLiteral};

${flattenSteps.toString()}

let outcome = "then";
let index = 0;

function currentSteps() {
  return flattenSteps(RAW_STEPS, outcome);
}

function render() {
  const steps = currentSteps();
  const statusEl = document.getElementById("status");
  const packet = document.getElementById("packet");
  if (index >= steps.length) {
    statusEl.textContent = "Done";
    return;
  }
  const step = steps[index];
  statusEl.textContent = step.label;
  const from = POSITIONS[step.from];
  const to = POSITIONS[step.to];
  gsap.set(packet, { attr: { cx: from.x, cy: from.y } });
  gsap.to(packet, {
    attr: { cx: to.x, cy: to.y },
    duration: step.duration / 1000,
    ease: "power1.inOut",
    onComplete: () => {
      index += 1;
      render();
    },
  });
}

function replay() {
  gsap.killTweensOf("#packet");
  index = 0;
  render();
}

function chooseOutcome(next) {
  outcome = next;
  replay();
}

function buildControls() {
  const controls = document.getElementById("controls");
  const replayBtn = document.createElement("button");
  replayBtn.textContent = "Replay";
  replayBtn.onclick = replay;
  controls.appendChild(replayBtn);
  if (BRANCH) {
    const thenBtn = document.createElement("button");
    thenBtn.textContent = BRANCH.thenLabel;
    thenBtn.onclick = () => chooseOutcome("then");
    controls.appendChild(thenBtn);
    const elseBtn = document.createElement("button");
    elseBtn.textContent = BRANCH.elseLabel;
    elseBtn.onclick = () => chooseOutcome("else");
    controls.appendChild(elseBtn);
  }
}

buildControls();
render();
</script>
</body>
</html>
`;
}
