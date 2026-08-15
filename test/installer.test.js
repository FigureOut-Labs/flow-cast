import { describe, it, expect, afterEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.join(__dirname, '..', 'bin', 'flow-cast.js');
const FIXTURES = path.join(__dirname, '..', 'fixtures');

function copyFixture(name) {
  const dest = mkdtempSync(path.join(tmpdir(), `flow-cast-e2e-${name}-`));
  cpSync(path.join(FIXTURES, name), dest, { recursive: true });
  return dest;
}

function runCli(args) {
  try {
    const stdout = execFileSync('node', [CLI, ...args], { encoding: 'utf8' });
    return { stdout, stderr: '', status: 0 };
  } catch (err) {
    return { stdout: err.stdout ?? '', stderr: err.stderr ?? '', status: err.status };
  }
}

describe('end-to-end install', () => {
  let dirs = [];

  afterEach(() => {
    for (const d of dirs) rmSync(d, { recursive: true, force: true });
    dirs = [];
  });

  it('scaffolds a "use client" component under app/ for the Next.js App Router fixture', () => {
    const dir = copyFixture('next-app-router');
    dirs.push(dir);
    const { status } = runCli(['install', dir, '--template=request-cache-db']);
    expect(status).toBe(0);
    const componentPath = path.join(dir, 'components', 'flow-cast', 'request-cache-db.tsx');
    expect(existsSync(componentPath)).toBe(true);
    expect(readFileSync(componentPath, 'utf8').startsWith('"use client";')).toBe(true);
  });

  it('scaffolds a component without "use client" for the Next.js Pages Router fixture', () => {
    const dir = copyFixture('next-pages-router');
    dirs.push(dir);
    const { status } = runCli(['install', dir, '--template=request-cache-db']);
    expect(status).toBe(0);
    const componentPath = path.join(dir, 'components', 'flow-cast', 'request-cache-db.tsx');
    expect(readFileSync(componentPath, 'utf8').startsWith('"use client";')).toBe(false);
  });

  it('scaffolds under the existing src/ directory for the Vite+React fixture', () => {
    const dir = copyFixture('react-vite');
    dirs.push(dir);
    const { status } = runCli(['install', dir, '--template=pub-sub']);
    expect(status).toBe(0);
    expect(existsSync(path.join(dir, 'src', 'components', 'flow-cast', 'pub-sub.tsx'))).toBe(true);
  });

  it('scaffolds a self-contained HTML file for the plain-HTML fixture', () => {
    const dir = copyFixture('plain-html');
    dirs.push(dir);
    const { status } = runCli(['install', dir, '--template=load-balancing']);
    expect(status).toBe(0);
    expect(existsSync(path.join(dir, 'flow-cast', 'load-balancing.html'))).toBe(true);
  });

  it('exits 1 for the unsupported Vue fixture and never writes any file', () => {
    const dir = copyFixture('unsupported-vue');
    dirs.push(dir);
    const { status, stderr } = runCli(['install', dir, '--template=tcp-handshake']);
    expect(status).toBe(1);
    expect(stderr).toContain('vue');
    expect(existsSync(path.join(dir, 'flow-cast'))).toBe(false);
    expect(existsSync(path.join(dir, '.claude'))).toBe(false);
  });

  it('never writes to the target package.json for any supported fixture', () => {
    const dir = copyFixture('react-vite');
    dirs.push(dir);
    const before = readFileSync(path.join(dir, 'package.json'), 'utf8');
    runCli(['install', dir, '--template=dns-resolution']);
    expect(readFileSync(path.join(dir, 'package.json'), 'utf8')).toBe(before);
  });
});
