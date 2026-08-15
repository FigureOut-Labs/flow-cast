import { layoutTemplate } from './shared/layout.js';
import { flattenSteps } from './shared/flattenSteps.js';

const NODE_STYLE_BY_KIND = {
  actor: { background: '#e0f2fe', border: '1px solid #0284c7' },
  service: { background: '#eef2ff', border: '1px solid #4338ca' },
  cache: { background: '#fef9c3', border: '1px solid #ca8a04' },
  datastore: { background: '#fee2e2', border: '1px solid #dc2626' },
};

function pascalCase(id) {
  return id
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function uniqueEdgePairs(steps) {
  const pairs = [];
  const seen = new Set();
  function visit(list) {
    for (const step of list) {
      if (step.branch) {
        visit(step.then);
        visit(step.else);
      } else {
        const key = `${step.from}->${step.to}`;
        if (!seen.has(key)) {
          seen.add(key);
          pairs.push([step.from, step.to]);
        }
      }
    }
  }
  visit(steps);
  return pairs;
}

export function renderReact(template, { needsUseClientDirective }) {
  const layout = layoutTemplate(template);
  const positionById = Object.fromEntries(layout.map((n) => [n.id, { x: n.x, y: n.y }]));
  const componentName = `${pascalCase(template.id)}Flow`;
  const branchStep = template.steps.find((s) => s.branch) ?? null;

  const nodesLiteral = JSON.stringify(
    template.nodes.map((n) => ({
      id: n.id,
      data: { label: n.label },
      position: positionById[n.id],
      style: NODE_STYLE_BY_KIND[n.kind] ?? NODE_STYLE_BY_KIND.service,
    })),
  );

  const edgesLiteral = JSON.stringify(
    uniqueEdgePairs(template.steps).map(([from, to], i) => ({
      id: `e${i}-${from}-${to}`,
      source: from,
      target: to,
    })),
  );

  const positionsLiteral = JSON.stringify(positionById);
  const stepsLiteral = JSON.stringify(template.steps);
  const directive = needsUseClientDirective ? '"use client";\n\n' : '';

  const controls = branchStep
    ? `<button onClick={() => chooseOutcome("then")} disabled={outcome === "then"}>${branchStep.thenLabel}</button>
        <button onClick={() => chooseOutcome("else")} disabled={outcome === "else"}>${branchStep.elseLabel}</button>
        <button onClick={replay}>Replay</button>`
    : `<button onClick={replay}>Replay</button>`;

  const stepsHook = branchStep
    ? 'const steps = useMemo(() => flattenSteps(RAW_STEPS, outcome), [outcome]);'
    : 'const steps = RAW_STEPS;';

  const outcomeState = branchStep ? '  const [outcome, setOutcome] = useState("then");\n' : '';

  const chooseOutcomeFn = branchStep
    ? `
  function chooseOutcome(next) {
    setOutcome(next);
    setIndex(0);
  }
`
    : '';

  return `${directive}import { useEffect, useMemo, useState } from "react";
import ReactFlow, { Background, Controls as FlowControls } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { motion } from "framer-motion";

const NODES = ${nodesLiteral};
const EDGES = ${edgesLiteral};
const POSITIONS = ${positionsLiteral};
const RAW_STEPS = ${stepsLiteral};

${flattenSteps.toString()}

export default function ${componentName}() {
${outcomeState}  ${stepsHook}
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index >= steps.length) return undefined;
    const timer = setTimeout(() => setIndex((i) => i + 1), steps[index].duration);
    return () => clearTimeout(timer);
  }, [index, steps]);

  function replay() {
    setIndex(0);
  }
${chooseOutcomeFn}
  const current = steps[Math.min(index, steps.length - 1)];
  const target = POSITIONS[current.to];

  return (
    <div style={{ width: "100%", height: 480 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "center", fontFamily: "monospace" }}>
        <span>{index < steps.length ? current.label : "Done"}</span>
        ${controls}
      </div>
      <div style={{ position: "relative", width: "100%", height: 420 }}>
        <ReactFlow nodes={NODES} edges={EDGES} fitView>
          <Background />
          <FlowControls />
        </ReactFlow>
        <motion.div
          animate={{ x: target.x, y: target.y }}
          transition={{ duration: current.duration / 1000, ease: "easeInOut" }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 12,
            height: 12,
            borderRadius: "50%",
            background: "#f97316",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
}
`;
}
