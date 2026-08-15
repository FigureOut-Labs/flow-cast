import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

function readPackageJson(targetPath) {
  const pkgPath = path.join(targetPath, 'package.json');
  if (!existsSync(pkgPath)) return null;
  try {
    return JSON.parse(readFileSync(pkgPath, 'utf8'));
  } catch {
    return null;
  }
}

function hasIndexHtml(targetPath) {
  return (
    existsSync(path.join(targetPath, 'index.html')) ||
    existsSync(path.join(targetPath, 'public', 'index.html')) ||
    existsSync(path.join(targetPath, 'src', 'index.html'))
  );
}

const KNOWN_OTHER_FRAMEWORKS = ['vue', 'svelte', '@angular/core', 'solid-js', 'preact', 'lit'];

function hasKnownOtherFramework(deps) {
  return KNOWN_OTHER_FRAMEWORKS.some((name) => deps[name]);
}

export function detect(targetPath) {
  const pkg = readPackageJson(targetPath);
  const deps = { ...(pkg?.dependencies ?? {}), ...(pkg?.devDependencies ?? {}) };

  if (deps.next) {
    const router = existsSync(path.join(targetPath, 'app'))
      ? 'app'
      : existsSync(path.join(targetPath, 'pages'))
        ? 'pages'
        : null;
    return { stack: 'nextjs', details: { router, nextVersion: deps.next } };
  }

  if (deps.react) {
    return { stack: 'react', details: { reactVersion: deps.react } };
  }

  if (!hasKnownOtherFramework(deps) && hasIndexHtml(targetPath)) {
    return { stack: 'html', details: {} };
  }

  return { stack: 'unsupported', details: { detected: Object.keys(deps) } };
}
