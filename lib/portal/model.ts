export type Item = {
  owner?: string;
  id: string;
  parent: string;
  name: string;
  displayName?: string;
  blob?: string;
  size?: number;
  private?: boolean;
};
export type Session = {
  kind?: 'inter' | 'intra';
  id: string;
  company: string;
  site: string;
  title: string;
  provider: string;
  count: string;
  from: string;
  until: string;
  separate?: boolean;
  workshopFrom?: string;
  workshopUntil?: string;
  resourcesEnabled?: boolean;
  workshopsEnabled?: boolean;
  open: boolean;
  downloads: boolean;
  grants: string[];
  workshops: string[];
  guidedEco?: boolean;
  galleryOrder?: string[];
  code: string;
  workshopCode?: string;
};
export type State = {
  admin_hash?: string | null;
  rev: number;
  nodes: Item[];
  sessions: Session[];
};
export const quota = 1_000_000_000;
export const usage = (nodes: Item[]) =>
  [
    ...new Map(
      nodes.filter((n) => n.blob).map((n) => [n.blob, n.size || 0]),
    ).values(),
  ].reduce((sum, n) => sum + n, 0);
export function space(nodes: Item[], owner = '') {
  return nodes.filter((n) => (n.owner || '') === owner);
}
export function shared(nodes: Item[]) {
  const allowed = new Set(['']);
  for (const id of allowed)
    for (const n of nodes) if (!n.private && n.parent === id) allowed.add(n.id);
  return nodes.filter((n) => allowed.has(n.id));
}
export function copyTree(
  nodes: Item[],
  source: string,
  owner: string,
  parent: string,
  uuid: () => string,
) {
  const pool = shared(space(nodes));
  const root = pool.find((n) => n.id === source);
  if (
    !owner ||
    !root ||
    nodes.some(
      (n) => n.owner === owner && n.parent === parent && n.name === root.name,
    )
  )
    return false;
  const ids = branch(pool, source);
  const mapping = new Map([...ids].map((id) => [id, uuid()]));
  for (const n of pool)
    if (ids.has(n.id))
      nodes.push({
        ...n,
        owner,
        id: mapping.get(n.id)!,
        parent: n.id === source ? parent : mapping.get(n.parent)!,
      });
  return true;
}
export function branch(nodes: Item[], root: string) {
  const ids = new Set([root]);
  for (const id of ids)
    for (const n of nodes) if (n.parent === id) ids.add(n.id);
  return ids;
}
export function period(s: Session, workshops = false) {
  const own = workshops && s.separate;
  return {
    from: own ? s.workshopFrom || s.from : s.from,
    until: own ? s.workshopUntil || s.until : s.until,
    enabled:
      !s.separate ||
      (workshops ? s.workshopsEnabled : s.resourcesEnabled) !== false,
  };
}
export function active(s: Session, today = parisDay(), workshops = false) {
  const { from, until, enabled } = period(s, workshops);
  return (
    s.open && enabled && (!from || from <= today) && (!until || today <= until)
  );
}
export function validDay(day: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(day + 'T00:00:00Z');
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === day
  );
}
export function galleryFiles(files: Item[], session: Session, parent = '') {
  const order = new Map((session.galleryOrder || []).map((id, i) => [id, i]));
  const cards: Item[] = [
    ...(parent
      ? []
      : [{ id: 'calendar', name: 'Mon calendrier CSE', parent: '' }]),
    ...files
      .filter((f) => f.parent === parent)
      .sort(
        (a, b) =>
          Number(!!a.blob) - Number(!!b.blob) ||
          (a.displayName || a.name).localeCompare(
            b.displayName || b.name,
            'fr',
          ),
      ),
  ];
  return cards.sort(
    (a, b) => (order.get(a.id) ?? order.size) - (order.get(b.id) ?? order.size),
  );
}
export function view(state: State, s: Session) {
  const nodes = shared(space(state.nodes, s.id))
    .filter((n) => s.downloads || !n.blob || /\.pdf$/i.test(n.name))
    .map((n) => ({ ...n, blob: n.blob ? 'file' : undefined }));
  const ids = new Set(nodes.map((n) => n.id));
  return {
    rev: state.rev,
    nodes,
    sessions: [
      {
        ...s,
        code: '',
        workshopCode: undefined,
        grants: [],
        galleryOrder: s.galleryOrder?.filter(
          (id) => id === 'calendar' || ids.has(id),
        ),
      },
    ],
  };
}

export function parisDay() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(
    new Date(),
  );
}
// Last inclusive day, ending at midnight on the one-month anniversary.
export function lastDay(start: string) {
  if (!/^\d{4}-\d\d-\d\d$/.test(start)) return '';
  const date = new Date(start + 'T00:00:00Z');
  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== start
  )
    return '';
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + 2);
  date.setUTCDate(0);
  date.setUTCDate(Math.min(day - 1, date.getUTCDate()));
  return date.toISOString().slice(0, 10);
}

export function interLabel(start: string) {
  if (!start) return 'Inter-entreprises · Date à définir';
  const date = new Date(start + 'T00:00:00Z');
  return (
    'Inter-entreprises · ' +
    date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    })
  );
}

export function remainingDays(until: string, today = parisDay()) {
  const days = (Date.parse(until) - Date.parse(today)) / 86400000;
  return Number.isFinite(days) ? Math.max(0, days + 1) : 0;
}
