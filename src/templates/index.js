import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadTemplates() {
  return readdirSync(__dirname)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(readFileSync(path.join(__dirname, f), 'utf8')))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export const templates = loadTemplates();

export function listTemplates() {
  return templates.map((t) => ({ id: t.id, title: t.title, description: t.description }));
}

export function getTemplate(id) {
  return templates.find((t) => t.id === id) ?? null;
}
