#!/usr/bin/env node
import path from 'node:path';
import { install } from '../src/installer.js';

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

  const targetPath = path.resolve(opts.positional[0] ?? process.cwd());
  const result = install({ targetPath, templateId: opts.template, list: opts.list, force: opts.force });

  if (result.ok) {
    console.log(result.message);
  } else {
    console.error(result.message);
  }
  process.exit(result.exitCode);
}

main();
