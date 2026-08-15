# Flow-Cast template schema

A template is `{ id, title, description, nodes, steps }`.

- `nodes`: array of `{ id, label, kind }`. `kind` is one of `actor`, `service`,
  `cache`, `datastore` — it only controls the generated node color.
- `steps`: ordered array. Each entry is either:
  - a plain step: `{ from, to, label, duration }` (`from`/`to` are node ids,
    `duration` is milliseconds the packet takes to travel that edge), or
  - a branch step: `{ branch, condition, thenLabel, elseLabel, then, else }`
    where `then`/`else` are each arrays of plain steps. The generated
    component/page renders `thenLabel`/`elseLabel` as toggle buttons that
    replay the sequence down that branch.

Hand-authoring a new template: copy the shape of an existing file in
`src/templates/`, keep every `from`/`to` referencing a declared node `id`,
and keep branch `then`/`else` non-empty. There is no template-file
registration step — any `.json` file dropped into `src/templates/` in the
`flow-cast` package is picked up automatically by `src/templates/index.js`.
