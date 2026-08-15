import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { detect } from '../src/detect.js';

let dir;

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'flow-cast-detect-'));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe('detect', () => {
  it('classifies a Next.js App Router project', () => {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { next: '15.0.0', react: '19.0.0' } }));
    mkdirSync(path.join(dir, 'app'));
    const result = detect(dir);
    expect(result.stack).toBe('nextjs');
    expect(result.details.router).toBe('app');
  });

  it('classifies a Next.js Pages Router project', () => {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { next: '15.0.0', react: '19.0.0' } }));
    mkdirSync(path.join(dir, 'pages'));
    const result = detect(dir);
    expect(result.stack).toBe('nextjs');
    expect(result.details.router).toBe('pages');
  });

  it('classifies a Vite+React project as "react"', () => {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { react: '18.0.0' } }));
    const result = detect(dir);
    expect(result.stack).toBe('react');
  });

  it('classifies a plain HTML project with no package.json', () => {
    writeFileSync(path.join(dir, 'index.html'), '<!doctype html><html></html>');
    const result = detect(dir);
    expect(result.stack).toBe('html');
  });

  it('classifies a plain HTML project with a non-framework package.json', () => {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { lodash: '4.0.0' } }));
    writeFileSync(path.join(dir, 'index.html'), '<!doctype html><html></html>');
    const result = detect(dir);
    expect(result.stack).toBe('html');
  });

  it('reports "unsupported" with the detected dependencies for an unrecognized stack', () => {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { vue: '3.0.0' } }));
    const result = detect(dir);
    expect(result.stack).toBe('unsupported');
    expect(result.details.detected).toEqual(['vue']);
  });

  it('reports "unsupported" for a Vue project even when an index.html is also present', () => {
    writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { vue: '3.0.0' } }));
    writeFileSync(path.join(dir, 'index.html'), '<!doctype html><html></html>');
    const result = detect(dir);
    expect(result.stack).toBe('unsupported');
    expect(result.details.detected).toEqual(['vue']);
  });

  it('reports "unsupported" for an empty directory with no signal at all', () => {
    const result = detect(dir);
    expect(result.stack).toBe('unsupported');
    expect(result.details.detected).toEqual([]);
  });
});
