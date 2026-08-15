import { describe, it, expect } from 'vitest';
import { layoutTemplate } from '../src/render/shared/layout.js';
import { getTemplate } from '../src/templates/index.js';

describe('layoutTemplate', () => {
  it('lays out request-cache-db left-to-right with the DB-only branch node below the main lane', () => {
    const template = getTemplate('request-cache-db');
    const byId = Object.fromEntries(layoutTemplate(template).map((n) => [n.id, n]));

    expect(byId.client).toEqual({ id: 'client', x: 0, y: 0 });
    expect(byId.server).toEqual({ id: 'server', x: 220, y: 0 });
    expect(byId.cache).toEqual({ id: 'cache', x: 440, y: 0 });
    expect(byId.db).toEqual({ id: 'db', x: 660, y: 140 });
  });

  it('lays out load-balancing with the failover-only backend below the main lane', () => {
    const template = getTemplate('load-balancing');
    const byId = Object.fromEntries(layoutTemplate(template).map((n) => [n.id, n]));

    expect(byId.client).toEqual({ id: 'client', x: 0, y: 0 });
    expect(byId.lb).toEqual({ id: 'lb', x: 220, y: 0 });
    expect(byId.backend1).toEqual({ id: 'backend1', x: 440, y: 0 });
    expect(byId.backend2).toEqual({ id: 'backend2', x: 660, y: 140 });
  });

  it('places every node on the main lane (y=0) when the template has no branch step', () => {
    const template = getTemplate('tcp-handshake');
    const layout = layoutTemplate(template);
    expect(layout.every((n) => n.y === 0)).toBe(true);
  });

  it('returns one entry per node, in template.nodes order', () => {
    const template = getTemplate('dns-resolution');
    const layout = layoutTemplate(template);
    expect(layout.map((n) => n.id)).toEqual(template.nodes.map((n) => n.id));
  });
});
