import { existsSync, mkdirSync, writeFileSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detect } from './detect.js';
import { listTemplates, getTemplate } from './templates/index.js';
import { renderReact } from './render/react.js';
import { renderHtml } from './render/html.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function templateListMessage() {
  const lines = listTemplates().map((t) => `  ${t.id} — ${t.description}`);
  return ['Available templates:', ...lines].join('\n');
}

function reactComponentPath(targetPath, templateId) {
  const base = existsSync(path.join(targetPath, 'src')) ? path.join('src', 'components') : 'components';
  return path.join(targetPath, base, 'flow-cast', `${templateId}.tsx`);
}

function htmlOutputPath(targetPath, templateId) {
  return path.join(targetPath, 'flow-cast', `${templateId}.html`);
}

function writeSkillFiles(targetPath, stack) {
  const skillDir = path.join(targetPath, '.claude', 'skills', 'flow-cast');
  mkdirSync(skillDir, { recursive: true });
  const skillTemplate = readFileSync(path.join(__dirname, 'skill', 'SKILL.md'), 'utf8');
  writeFileSync(path.join(skillDir, 'SKILL.md'), skillTemplate.replace('{{STACK}}', stack));
  writeFileSync(
    path.join(skillDir, 'reference.md'),
    readFileSync(path.join(__dirname, 'skill', 'reference.md'), 'utf8'),
  );
  return [path.join(skillDir, 'SKILL.md'), path.join(skillDir, 'reference.md')];
}

export function install({ targetPath, templateId, list = false, force = false }) {
  if (!existsSync(targetPath) || !statSync(targetPath).isDirectory()) {
    return { ok: false, exitCode: 1, message: `Target path does not exist or is not a directory: ${targetPath}`, filesWritten: [] };
  }

  const detection = detect(targetPath);
  if (detection.stack === 'unsupported') {
    const detected = detection.details.detected.length ? detection.details.detected.join(', ') : '(none)';
    return {
      ok: false,
      exitCode: 1,
      message: `Unsupported project stack. Detected dependencies: ${detected}. Supported stacks: nextjs, react, html.`,
      filesWritten: [],
    };
  }

  if (list) {
    return { ok: true, exitCode: 0, message: templateListMessage(), filesWritten: [] };
  }

  if (!templateId) {
    return {
      ok: true,
      exitCode: 0,
      message: `${templateListMessage()}\n\nRe-run with --template=<id> to install one.`,
      filesWritten: [],
    };
  }

  const template = getTemplate(templateId);
  if (!template) {
    return {
      ok: false,
      exitCode: 1,
      message: `Unknown template "${templateId}". ${templateListMessage()}`,
      filesWritten: [],
    };
  }

  const isReactLike = detection.stack === 'nextjs' || detection.stack === 'react';
  const outputPath = isReactLike ? reactComponentPath(targetPath, templateId) : htmlOutputPath(targetPath, templateId);

  if (existsSync(outputPath) && !force) {
    return { ok: false, exitCode: 1, message: `Output file already exists: ${outputPath} (use --force to overwrite).`, filesWritten: [] };
  }

  const source = isReactLike
    ? renderReact(template, { needsUseClientDirective: detection.stack === 'nextjs' && detection.details.router === 'app' })
    : renderHtml(template);

  let skillFiles;
  try {
    mkdirSync(path.dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, source);
    skillFiles = writeSkillFiles(targetPath, detection.stack);
  } catch (err) {
    return { ok: false, exitCode: 1, message: `Could not write to ${targetPath}: ${err.message}`, filesWritten: [] };
  }

  const nextSteps = isReactLike
    ? `Written ${outputPath}.\nNext: run "npm install @xyflow/react framer-motion" in ${targetPath}, then import the default export from that file.`
    : `Written ${outputPath}.\nNext: open ${outputPath} in a browser — it is fully self-contained.`;

  return { ok: true, exitCode: 0, message: nextSteps, filesWritten: [outputPath, ...skillFiles] };
}
