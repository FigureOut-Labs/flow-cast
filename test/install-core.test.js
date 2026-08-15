import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { install } from '../src/installer.js';

let dir;

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'flow-cast-install-'));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

function makeReactViteProject() {
  writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { react: '18.0.0' } }));
  mkdirSync(path.join(dir, 'src'));
}

function makePlainHtmlProject() {
  writeFileSync(path.join(dir, 'index.html'), '<!doctype html><html></html>');
}

describe('install', () => {
  it('returns exitCode 1 for a target that does not exist', () => {
    const result = install({ targetPath: path.join(dir, 'nope'), templateId: 'tcp-handshake' });
    expect(result.ok).toBe(false);
    expect(result.exitCode).toBe(1);
    expect(result.message).toMatch(/does not exist/i);
  });

  it('returns exitCode 1 when the target path is a file, not a directory', () => {
    const filePath = path.join(dir, 'not-a-dir.txt');
    writeFileSync(filePath, 'x');
    const result = install({ targetPath: filePath, templateId: 'tcp-handshake' });
    expect(result.ok).toBe(false);
    expect(result.exitCode).toBe(1);
    expect(result.message).toMatch(/does not exist or is not a directory/i);
  });

  it('returns exitCode 1 and lists detected deps for an unsupported stack', () => {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { vue: '3.0.0' } }));
    const result = install({ targetPath: dir, templateId: 'tcp-handshake' });
    expect(result.ok).toBe(false);
    expect(result.message).toContain('vue');
  });

  it('lists templates and exits 0 when list is requested', () => {
    makePlainHtmlProject();
    const result = install({ targetPath: dir, list: true });
    expect(result.ok).toBe(true);
    expect(result.exitCode).toBe(0);
    expect(result.message).toContain('tcp-handshake');
    expect(result.filesWritten).toEqual([]);
  });

  it('lists templates and exits 0 when no template is given', () => {
    makePlainHtmlProject();
    const result = install({ targetPath: dir });
    expect(result.ok).toBe(true);
    expect(result.exitCode).toBe(0);
    expect(result.message).toContain('--template=');
  });

  it('rejects an unknown template id', () => {
    makePlainHtmlProject();
    const result = install({ targetPath: dir, templateId: 'not-a-template' });
    expect(result.ok).toBe(false);
    expect(result.message).toContain('not-a-template');
  });

  it('writes a .tsx component and the skill files for a React project, without touching package.json', () => {
    makeReactViteProject();
    const before = readFileSync(path.join(dir, 'package.json'), 'utf8');
    const result = install({ targetPath: dir, templateId: 'tcp-handshake' });
    expect(result.ok).toBe(true);
    const componentPath = path.join(dir, 'src', 'components', 'flow-cast', 'tcp-handshake.tsx');
    expect(existsSync(componentPath)).toBe(true);
    expect(existsSync(path.join(dir, '.claude', 'skills', 'flow-cast', 'SKILL.md'))).toBe(true);
    expect(existsSync(path.join(dir, '.claude', 'skills', 'flow-cast', 'reference.md'))).toBe(true);
    expect(readFileSync(path.join(dir, 'package.json'), 'utf8')).toBe(before);
    expect(result.message).toContain('npm install @xyflow/react framer-motion');
  });

  it('writes a self-contained .html file for a plain-HTML project', () => {
    makePlainHtmlProject();
    const result = install({ targetPath: dir, templateId: 'dns-resolution' });
    expect(result.ok).toBe(true);
    expect(existsSync(path.join(dir, 'flow-cast', 'dns-resolution.html'))).toBe(true);
    expect(result.message).toMatch(/open .* in a browser/i);
  });

  it('refuses to overwrite an existing output file without --force', () => {
    makePlainHtmlProject();
    install({ targetPath: dir, templateId: 'dns-resolution' });
    const result = install({ targetPath: dir, templateId: 'dns-resolution' });
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/already exists/i);
  });

  it('overwrites an existing output file with --force', () => {
    makePlainHtmlProject();
    install({ targetPath: dir, templateId: 'dns-resolution' });
    const result = install({ targetPath: dir, templateId: 'dns-resolution', force: true });
    expect(result.ok).toBe(true);
  });

  it('substitutes the detected stack into the written SKILL.md', () => {
    makePlainHtmlProject();
    install({ targetPath: dir, templateId: 'tcp-handshake' });
    const skillMd = readFileSync(path.join(dir, '.claude', 'skills', 'flow-cast', 'SKILL.md'), 'utf8');
    expect(skillMd).toContain('detected stack: html');
    expect(skillMd).not.toContain('{{STACK}}');
  });
});
