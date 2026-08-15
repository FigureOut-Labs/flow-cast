#!/usr/bin/env node
function parseArgs(argv) {
  const [command, ...rest] = argv;
  const opts = { command, positional: [], list: false, force: false, template: undefined };
  for (const arg of rest) {
    if (arg === '--list') opts.list = true;
    else if (arg === '--force') opts.force = true;
    else if (arg.startsWith('--template=')) opts.template = arg.slice('--template='.length);
    else opts.positional.push(arg);
  }
  return opts;
}

function printUsage() {
  console.log(`Usage: flow-cast install [path] [--template=<id>] [--list] [--force]

If [path] is omitted, the current working directory is used.
Run with --list to see available templates.`);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.command !== 'install') {
    printUsage();
    process.exit(opts.command ? 1 : 0);
    return;
  }

  console.error('flow-cast: install is not implemented yet');
  process.exit(1);
}

main();
