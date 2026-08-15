# flow-cast

Detects your project's stack and scaffolds an animated, educational
request/data-flow diagram — no build step required for plain HTML, one
React Flow + Framer Motion component for React/Next.js.

## Usage

```
npx flow-cast install [path] [--template=<id>] [--list] [--force]
```

`path` defaults to the current directory. Run with `--list` to see the five
available templates: `request-cache-db`, `tcp-handshake`, `dns-resolution`,
`pub-sub`, `load-balancing`.

Supported target stacks: Next.js (App Router or Pages Router), React
(Vite/CRA-style), and plain HTML. `flow-cast` never edits your
`package.json` or lockfile — for React/Next.js targets it prints the exact
`npm install` line to run yourself.

## Claude Code plugin

```
/plugin marketplace add FigureOut-Labs/flow-cast
```

registers a `flow-cast` skill that runs the same CLI on your behalf and
then refines the generated diagram for your exact scenario.

## Adding a template

Templates are stack-agnostic JSON files in `src/templates/`. See
`src/skill/reference.md` for the schema. Any `.json` file dropped into that
directory is picked up automatically — no registration step.

## Development

```
npm install
npm test
```

## License

MIT
