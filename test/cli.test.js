import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.join(__dirname, '..', 'bin', 'flow-cast.js');

export function run(args, cwd) {
  try {
    const stdout = execFileSync('node', [CLI, ...args], { encoding: 'utf8', cwd });
    return { stdout, stderr: '', status: 0 };
  } catch (err) {
    return { stdout: err.stdout ?? '', stderr: err.stderr ?? '', status: err.status };
  }
}

describe('flow-cast CLI', () => {
  it('prints usage and exits 0 with no arguments', () => {
    const { stdout, status } = run([]);
    expect(status).toBe(0);
    expect(stdout).toContain('Usage: flow-cast install');
  });

  it('exits 1 for an unknown command', () => {
    const { status } = run(['bogus']);
    expect(status).toBe(1);
  });
});

describe('flow-cast install', () => {
  let dir;

  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), 'flow-cast-cli-'));
    writeFileSync(path.join(dir, 'index.html'), '<!doctype html><html></html>');
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('defaults the target path to the current working directory', () => {
    const { stdout, status } = run(['install', '--list'], dir);
    expect(status).toBe(0);
    expect(stdout).toContain('tcp-handshake');
  });

  it('installs a template into an explicit path argument', () => {
    const { status } = run(['install', dir, '--template=tcp-handshake']);
    expect(status).toBe(0);
    expect(existsSync(path.join(dir, 'flow-cast', 'tcp-handshake.html'))).toBe(true);
  });

  it('exits 1 with a message for an unsupported stack', () => {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { vue: '3.0.0' } }));
    const { stderr, status } = run(['install', dir, '--template=tcp-handshake']);
    expect(status).toBe(1);
    expect(stderr).toContain('Unsupported');
  });
});
