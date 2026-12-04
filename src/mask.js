import { tr } from './i18n.js';

// Presentation mode ("hide info") of Harness: the product never tells an extension, but keeps it in
// localStorage 'mx-ui' (the app's saved UI settings); without it the names are always shown. When it is on, the graph is drawn from a pseudonymous copy:
// same shape, generic names, no excerpts, paths or ids. The real node stays only in JS (n.real) so that
// the "Open" buttons still go to the right place; nothing real is written to the DOM or the canvas.
export function presentationOn() {
  try { return !!(JSON.parse(localStorage.getItem('mx-ui') || '{}').state || {}).presentation; } catch { return false; }
}

const NAMES = { memory: 'Memory', plan: 'Plan', skill: 'Skill', doc: 'Document', session: 'Session' };

export function maskData(D) {
  const byKind = k => D.nodes.filter(n => n.kind === k).sort((a, b) => a.label.localeCompare(b.label));
  const proj = new Map([['(workspace)', '(workspace)']]);
  byKind('project').forEach((p, i) => proj.set(p.label, tr('Project') + ' ' + (i + 1)));
  const P = p => proj.get(p) || tr('Project') + ' ?';
  const where = new Map();
  byKind('topic').forEach((t, i) => where.set(t.project + '/' + t.label, { label: tr('Topic') + ' ' + (i + 1), w: P(t.project) + '/' + tr('Topic') + ' ' + (i + 1) }));
  const W = w => (w == null ? w : (where.get(w) || { w: P(w.split('/')[0]) + '/…' }).w);
  const count = {}, ids = new Map();
  const nodes = D.nodes.map((n, i) => {
    let label, path;
    if (n.kind === 'project') label = P(n.label);
    else if (n.kind === 'topic') label = where.get(n.project + '/' + n.label).label;
    else if (n.kind === 'claude') label = 'CLAUDE.md';
    else if (n.kind === 'memory' && n.label === 'memory.md') label = 'memory.md';
    else label = tr(NAMES[n.kind]) + ' ' + (count[n.kind] = (count[n.kind] || 0) + 1);
    if (n.path) path = n.kind === 'memory' && label === 'memory.md' ? 'memory.md' : label.replace(/\s+/g, '-').toLowerCase() + '.md';
    const id = n.kind === 'project' ? 'p:' + label : n.kind === 'topic' ? 't:' + W(n.project + '/' + n.label) : 'n' + i;
    ids.set(n.id, id);
    const m = { id, kind: n.kind, label, project: P(n.project), real: n };
    if (n.where != null) m.where = W(n.where);
    if (path) m.path = path;
    for (const k of ['size', 'mtime', 'updated', 'created', 'turns', 'source', 'cron', 'archived', 'running']) if (k in n) m[k] = n[k];
    if ('agent' in n) m.agent = n.agent ? 'agent' : '';
    return m;
  });
  const edges = D.edges.map(e => ({ s: ids.get(e.s), t: ids.get(e.t), k: e.k }));
  return { ...D, root: D.root, nodes, edges, masked: true };
}
