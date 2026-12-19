export type Item = {
  id: string;
  parent: string;
  name: string;
  blob?: string;
  size?: number;
  private?: boolean;
};
export type Session = {
  id: string;
  company: string;
  site: string;
  title: string;
  provider: string;
  count: string;
  from: string;
  until: string;
  open: boolean;
  downloads: boolean;
  grants: string[];
  workshops: string[];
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
  nodes.reduce((sum, n) => sum + (n.size || 0), 0);
export function branch(nodes: Item[], root: string) {
  const ids = new Set([root]);
  for (const id of ids)
    for (const n of nodes) if (n.parent === id) ids.add(n.id);
  return ids;
}
export function visible(nodes: Item[], grants: string[]) {
  const access = new Set(grants);
  for (const id of access)
    for (const n of nodes) if (n.parent === id) access.add(n.id);
  for (const n of nodes)
    if (n.private) for (const id of branch(nodes, n.id)) access.delete(id);
  return nodes
    .filter((n) => access.has(n.id))
    .map((n) => ({ ...n, parent: access.has(n.parent) ? n.parent : '' }));
}
export function active(
  s: Session,
  today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(
    new Date(),
  ),
) {
  return (
    s.open && (!s.from || s.from <= today) && (!s.until || today <= s.until)
  );
}
export function view(state: State, s: Session) {
  return {
    rev: state.rev,
    nodes: visible(state.nodes, s.grants)
      .filter((n) => s.downloads || !n.blob || /\.pdf$/i.test(n.name))
      .map((n) => ({ ...n, blob: n.blob ? 'file' : undefined })),
    sessions: [{ ...s, code: '', workshopCode: undefined, grants: [] }],
  };
}

export function parisDay() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(
    new Date(),
  );
}
// Last inclusive day, ending at midnight on the two-month anniversary.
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
  date.setUTCMonth(date.getUTCMonth() + 3);
  date.setUTCDate(0);
  date.setUTCDate(Math.min(day - 1, date.getUTCDate()));
  return date.toISOString().slice(0, 10);
}
