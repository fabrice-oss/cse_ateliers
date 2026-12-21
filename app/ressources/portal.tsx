'use client';
import {
  chunkSize,
  maxFileSize,
  allowedDocument,
} from '../../lib/portal/upload';
import { droppedFiles, type DroppedFile } from './drop';
import Order from './order';
import Gallery from '../gallery';
import Image from 'next/image';
import { useState, useEffect, useCallback } from 'react';
import {
  active,
  galleryFiles,
  period,
  space,
  shared,
  lastDay,
  parisDay,
  remainingDays,
  branch,
  usage,
  quota,
  view,
  type Item,
  type Session,
  type State,
} from '../../lib/portal/model';
import {
  availableWorkshops,
  courses,
  ecoPath,
} from '../../lib/workshop-access';
import './portal.css';
const api = '/api/portail';
const link = (id: string) => api + '?file=' + id;
const format = (size: number) =>
  size > 999999
    ? (size / 1e6).toFixed(1) + ' Mo'
    : Math.ceil(size / 1000) + ' Ko';
const labels: Record<string, string> = {
  'eco-03': '03 · La course contre la montre',
  'eco-02': '02 · Les chiffres derrière la performance',
  'eco-01': '01 · Le règlement sous drapeau rouge',
  'lescar-2029': '02 · Orientations stratégiques · Lescar 2029',
  'ordre-du-jour': '03 · L’ordre du jour',
  reclassement: '01 · Reclassement ou licenciement ?',
  'situations-de-travail': '05 · Situations de travail',
  'duerp-2027': '06 · DUERP',
  'inspection-apres-vente': '07 · Inspection CSE',
  'chasse-aux-risques': '04 · Chasse aux risques',
  'accident-travail': '08 · Accident du travail',
  'mon-cse-2027': '09 · Mon CSE en action',
};
const title = (w: string) => labels[w.split('/').pop()!] || w;
const blank: Session = {
  id: '',
  code: '',
  workshopCode: '',
  company: '',
  site: '',
  provider: 'FORMOZ',
  title: 'Formation CSE · SSCT',
  count: '',
  from: '',
  until: '',
  downloads: true,
  open: false,
  workshops: [...availableWorkshops],
  grants: [],
};
function path(nodes: Item[], id: string): Item[] {
  const n = nodes.find((x) => x.id === id);
  return n ? [...path(nodes, n.parent), n] : [];
}
const visibleName = (n: Item) => n.displayName || n.name;
const dragType = 'application/x-tatwin-document';
const full = (nodes: Item[], id: string) =>
  path(nodes, id).map(visibleName).join(' / ');
async function request(url: string, body?: object) {
  const r = await fetch(
    url,
    body
      ? {
          method: 'POST',
          headers: {
            'X-Tatwin': '1',
            ...(body instanceof FormData
              ? {}
              : { 'Content-Type': 'application/json' }),
          },
          body: body instanceof FormData ? body : JSON.stringify(body),
        }
      : { cache: 'no-store' },
  );
  if (r.status === 401 && !body) return null;
  if (r.status === 413)
    throw Error(
      'Envoi trop volumineux. Rechargez la page et réessayez (50 Mo maximum par fichier).',
    );
  if (!r.ok)
    throw Error(
      (await r.json().catch(() => null))?.error ||
        'Échec de la requête (HTTP ' + r.status + '). Veuillez réessayer.',
    );
  return r.json();
}
async function zip(nodes: Item[], folder: string) {
  const Zip = (await import('jszip')).default,
    z = new Zip();
  const children = branch(nodes, folder);
  const files = nodes.filter((n) => n.blob && children.has(n.id));
  if (!files.length) throw Error('Aucun fichier dans ce dossier.');
  const depth = path(nodes, folder).length;
  for (const n of files) {
    const res = await fetch(link(n.id));
    if (!res.ok) throw Error('Accès au fichier impossible.');
    const name = path(nodes, n.id)
      .slice(depth)
      .map((x) => x.name.replace(/[<>:"|?*]/g, '_'))
      .join('/');
    z.file(z.file(name) ? n.id + '-' + name : name, await res.blob());
  }
  const a = document.createElement('a');
  a.download =
    (nodes.find((n) => n.id === folder)?.name || 'Ressources') + '.zip';
  a.href = URL.createObjectURL(await z.generateAsync({ type: 'blob' }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function Share({ session: s }: { session: Session }) {
  const [qr, set] = useState('');
  const url = window.location.origin + '/formation/' + s.id;
  useEffect(() => {
    import('qrcode')
      .then((q) => q.toDataURL(url, { width: 720, margin: 3 }))
      .then(set);
  }, [url]);
  return (
    <div className="share">
      {qr && (
        <a href={qr} download="formation.png">
          <Image
            unoptimized
            width="120"
            height="120"
            src={qr}
            alt="Télécharger le QR code"
          />
        </a>
      )}
      <div>
        <small>Code documents</small>
        <strong>{s.code}</strong>
        <small>Code ateliers</small>
        <strong>{s.workshopCode}</strong>
        <button
          onClick={() =>
            navigator.clipboard.writeText(url).then(
              () => alert('Lien copié'),
              () => prompt('Lien', url),
            )
          }
        >
          Copier le lien
        </button>
        {qr && (
          <a href={qr} download="formation.png">
            QR code ↓
          </a>
        )}
      </div>
    </div>
  );
}
function PeriodFields({
  draft,
  edit,
  workshops = false,
}: {
  draft: Session;
  edit: (s: Session) => void;
  workshops?: boolean;
}) {
  const key = workshops ? 'workshopFrom' : 'from';
  const end = workshops ? 'workshopUntil' : 'until';
  const enabled = workshops ? 'workshopsEnabled' : 'resourcesEnabled';
  const start = draft[key] || parisDay();
  const finish = draft[end] || lastDay(start);
  return (
    <div className="periodBox">
      {draft.separate && (
        <label>
          <input
            type="checkbox"
            checked={draft[enabled] !== false}
            onChange={(e) => edit({ ...draft, [enabled]: e.target.checked })}
          />
          {workshops ? 'Ateliers' : 'Ressources et calendrier'}
        </label>
      )}
      <div className="fields">
        <label>
          Du
          <input
            type="date"
            required
            value={start}
            onChange={(e) => {
              const next = e.target.value;
              if (!next) return;
              const duration = remainingDays(finish, start);
              const shifted =
                finish === lastDay(start)
                  ? lastDay(next)
                  : new Date(Date.parse(next) + (duration - 1) * 86400000)
                      .toISOString()
                      .slice(0, 10);
              edit({ ...draft, [key]: next, [end]: shifted });
            }}
          />
        </label>
        <label>
          Au inclus
          <input
            type="date"
            required
            min={start}
            value={finish}
            onChange={(e) => edit({ ...draft, [end]: e.target.value })}
          />
        </label>
      </div>
      <nav>
        {[1, 7, 14, 30, 60, 90].map((n) => (
          <button
            type="button"
            key={n}
            onClick={() =>
              edit({
                ...draft,
                [end]: new Date(Date.parse(start) + (n - 1) * 86400000)
                  .toISOString()
                  .slice(0, 10),
              })
            }
          >
            {n} j
          </button>
        ))}
        <button
          type="button"
          onClick={() => edit({ ...draft, [end]: lastDay(start) })}
        >
          1 mois
        </button>
        <strong>{remainingDays(finish, start)} j au total</strong>
      </nav>
    </div>
  );
}
function PeriodLabel({
  session,
  workshops = false,
}: {
  session: Session;
  workshops?: boolean;
}) {
  const { from, until, enabled } = period(session, workshops);
  const short = (v: string) => v.split('-').reverse().join('/');
  return (
    <p>
      {workshops ? 'Ateliers' : 'Ressources'} ·{' '}
      {!enabled
        ? 'Désactivé'
        : (from ? short(from) : 'Ouverture') +
          ' → ' +
          (until ? short(until) : 'Fin à définir')}
      {active(session, undefined, workshops) ? ' · Ouvert' : ''}
    </p>
  );
}
function Countdown({ session }: { session: Session }) {
  const [today, setToday] = useState(parisDay);
  useEffect(() => {
    const sync = () => setToday(parisDay());
    const timer = setInterval(sync, 30000);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pageshow', sync);
    };
  }, []);
  const days = remainingDays(session.until, today);
  const label = !period(session).enabled
    ? 'Ressources désactivées'
    : !session.open
      ? 'Session fermée'
      : session.from > today
        ? 'Accès à venir'
        : !session.until
          ? null
          : days === 0
            ? 'Accès terminé'
            : days === 1
              ? 'Dernier jour'
              : days + ' jours restants';
  return label ? (
    <span className="calendarDays" aria-live="polite">
      {label}
    </span>
  ) : null;
}
export default function Portal({
  admin = false,
  slug = '',
}: {
  admin?: boolean;
  slug?: string;
}) {
  const [editingPassword, changePassword] = useState(false),
    [changed, notify] = useState(false);
  const [data, set] = useState<
      | (State & { cloud?: boolean; choices?: { id: string; label: string }[] })
      | null
    >(),
    [error, msg] = useState(''),
    [busy, wait] = useState(''),
    [scope, choose] = useState(''),
    [picker, pick] = useState(false),
    [library, lib] = useState(false),
    [folder, go] = useState(''),
    [query, search] = useState(''),
    [draft, edit] = useState<Session | null>(null),
    [preview, see] = useState(''),
    [item, change] = useState<Item | null>(null),
    [pdf, show] = useState<Item | null>(null);
  const load = useCallback(
    async () =>
      set(
        await request(
          api + (admin ? '?admin' : '?session=' + encodeURIComponent(slug)),
        ),
      ),
    [admin, slug],
  );
  useEffect(() => {
    void Promise.resolve()
      .then(load)
      .catch((e) => msg(e.message));
  }, [load]);
  async function run(action: () => Promise<void>, label = 'En cours…') {
    wait(label);
    msg('');
    try {
      await action();
    } catch (e) {
      msg(e instanceof Error ? e.message : 'Erreur de connexion.');
    } finally {
      wait('');
    }
  }
  function update(payload: object) {
    return run(async () => {
      const next = await request(api, { rev: data?.rev, scope, ...payload });
      set(next);
      pick(false);
      if ('op' in payload && payload.op === 'session' && draft && !draft.id)
        switchView('', true, next.sessions[0].id);
      edit(null);
      change(null);
    });
  }
  const trainer = admin && !preview;
  const current = preview
    ? data?.sessions.find((s) => s.id === preview)
    : data?.sessions[0];
  const company = data?.sessions.find((s) => s.id === scope)?.company;
  const nodes = trainer
    ? space(data?.nodes || [], scope)
    : preview
      ? current && data
        ? view(data, current).nodes
        : []
      : data?.nodes || [];
  const common = shared(space(data?.nodes || []));
  const allowed = trainer || current?.downloads;
  function navigate(id = '') {
    go(id);
    search('');
    change(null);
  }
  function switchView(id = '', library = false, owner = '') {
    choose(owner);
    pick(false);
    navigate();
    see(id);
    lib(library);
    edit(null);
    msg('');
  }
  const [moving, setMoving] = useState<Item | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  function endMove() {
    setMoving(null);
    setTarget(null);
  }
  function destination(parent: string) {
    const available = moving && !busy && moving.parent !== parent;
    return {
      'data-move-target': target === parent && available ? 'true' : undefined,
      onDragOver(e: React.DragEvent) {
        if (!available || !e.dataTransfer.types.includes(dragType)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setTarget(parent);
      },
      onDragLeave() {
        setTarget(null);
      },
      onDrop(e: React.DragEvent) {
        if (
          !available ||
          !moving ||
          e.dataTransfer.getData(dragType) !== moving.id
        )
          return;
        e.preventDefault();
        e.stopPropagation();
        const id = moving.id;
        endMove();
        void update({ op: 'move', id, parent });
      },
    };
  }
  const [dragging, setDragging] = useState(false);
  function upload(
    files: File[] | Promise<DroppedFile[]>,
    id = '',
    parent = folder,
  ) {
    void run(async () => {
      const entries = Array.isArray(files)
        ? files.map((file) => ({
            file,
            path: file.webkitRelativePath || file.name,
          }))
        : await files;
      let rev = data!.rev;
      for (const { file, path } of entries) {
        if (!file.size) throw Error(file.name + ' est vide.');
        if (file.size > maxFileSize)
          throw Error(file.name + ' dépasse la limite de 50 Mo par fichier.');
        if (!allowedDocument.test(file.name))
          throw Error(file.name + ' : format non pris en charge.');
        const meta = {
          op: 'upload',
          scope,
          parent,
          id,
          rev: String(rev),
          path,
        };
        const upload = file.size > chunkSize ? crypto.randomUUID() : '';
        const size = String(file.size);
        let next;
        try {
          for (let start = 0; start < file.size; start += chunkSize) {
            const body = new FormData();
            for (const [key, value] of Object.entries(meta))
              body.append(key, value);
            if (upload) {
              body.append('upload', upload);
              body.append('index', String(start / chunkSize));
              body.append('size', size);
            }
            body.append(
              'file',
              file.slice(start, start + chunkSize),
              file.name,
            );
            wait(
              'Import · ' +
                file.name +
                ' · ' +
                (1 + start / chunkSize) +
                ' / ' +
                Math.ceil(file.size / chunkSize),
            );
            next = await request(api, body);
          }
          if (upload) {
            wait('Finalisation · ' + file.name);
            next = await request(api, { ...meta, upload, size });
          }
        } catch (error) {
          if (upload)
            await request(api, { op: 'discardParts', upload, size }).catch(
              () => null,
            );
          throw Error(
            file.name +
              ' — ' +
              (error instanceof Error ? error.message : 'Import interrompu.'),
          );
        }
        set(next);
        rev = next.rev;
      }
    }, 'Import…');
  }
  const [listMode, setListMode] = useState(false);
  const listed = trainer
    ? nodes
        .filter((n) =>
          query
            ? [n.name, visibleName(n)].some((text) =>
                text.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
              )
            : n.parent === folder,
        )
        .sort(
          (a, b) =>
            Number(!!a.blob) - Number(!!b.blob) ||
            visibleName(a).localeCompare(visibleName(b), 'fr'),
        )
    : nodes;
  const [returnCard, remember] = useState('');
  const directory = !trainer
    ? nodes.find((n) => !n.blob && n.id === folder)
    : undefined;
  const level = directory?.id || '';
  function enter(id: string, previous = '') {
    remember(previous);
    navigate(id);
  }
  const counts = new Map<string, number>();
  if (!trainer) {
    const parents = new Map(nodes.map((n) => [n.id, n.parent]));
    for (const n of nodes)
      if (n.blob) {
        let id = n.parent;
        while (id) {
          counts.set(id, (counts.get(id) || 0) + 1);
          id = parents.get(id) || '';
        }
      }
  }
  function total(id: string) {
    const count = counts.get(id) || 0;
    return count + ' document' + (count > 1 ? 's' : '');
  }
  const targetSession = data?.sessions.find((s) => s.id === scope);
  const cards = current && !trainer ? galleryFiles(nodes, current, level) : [];
  const percent = Math.ceil((usage(data?.nodes || []) * 100) / quota);
  const toggle = (values: string[], id: string) =>
    values.includes(id) ? values.filter((v) => v !== id) : [...values, id];
  return (
    <main className="portal" id="top">
      <section>
        {error && (
          <div role="alert">
            {error} <button onClick={() => msg('')}>Fermer</button>
          </div>
        )}
        {busy && <div role="status">{busy}</div>}
        {data === undefined && !error && <p>Ouverture de l’espace…</p>}
        {data === null && (
          <form
            className="gate"
            onSubmit={(e) => {
              e.preventDefault();
              const code = new FormData(e.currentTarget).get('code');
              void run(async () => {
                await request(api, { op: 'login', code, id: slug, admin });
                window.location.reload();
              });
            }}
          >
            <small>{admin ? 'Administration' : 'Accès participant'}</small>
            <h1>{admin ? 'Mon compte' : 'Mes ressources de formation'}</h1>
            <label>
              {admin
                ? 'Mot de passe formateur'
                : 'Code documents transmis par votre formateur'}
              <input
                type="password"
                name="code"
                autoComplete={admin ? 'current-password' : 'off'}
                required
              />
            </label>
            <button className="primary">Accéder à mon espace →</button>
          </form>
        )}
        {data && (
          <fieldset disabled={!!busy}>
            {admin && (
              <nav>
                <button
                  className={trainer && !library ? 'primary' : ''}
                  onClick={() => switchView()}
                >
                  Sessions
                </button>
                <button
                  className={trainer && library && !scope ? 'primary' : ''}
                  onClick={() => switchView('', true)}
                >
                  Bibliothèque
                </button>
                <button
                  aria-expanded={editingPassword}
                  onClick={() => {
                    changePassword(!editingPassword);
                    notify(false);
                  }}
                >
                  Changer mon mot de passe
                </button>
                <small>
                  {preview
                    ? 'Aperçu participant'
                    : data.cloud
                      ? 'Supabase'
                      : 'Version locale'}
                </small>
              </nav>
            )}
            {admin && changed && (
              <p role="status">
                Mot de passe modifié. Les autres sessions formateur ont été
                déconnectées.
              </p>
            )}
            {admin && editingPassword && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fields = Object.fromEntries(
                    new FormData(e.currentTarget),
                  );
                  void run(async () => {
                    await request(api, {
                      op: 'password',
                      rev: data.rev,
                      ...fields,
                    });
                    changePassword(false);
                    notify(true);
                    await load();
                  });
                }}
              >
                <h2>Mot de passe formateur</h2>
                <label>
                  Mot de passe actuel
                  <input
                    type="password"
                    required
                    name="current"
                    autoComplete="current-password"
                  />
                </label>
                <label>
                  Nouveau mot de passe (12 à 128 caractères)
                  <input
                    type="password"
                    required
                    name="next"
                    minLength={12}
                    maxLength={128}
                    autoComplete="new-password"
                  />
                </label>
                <label>
                  Confirmer le nouveau mot de passe
                  <input
                    type="password"
                    required
                    name="confirmation"
                    minLength={12}
                    maxLength={128}
                    autoComplete="new-password"
                  />
                </label>
                <nav>
                  <button className="primary">
                    Enregistrer le mot de passe
                  </button>
                  <button type="button" onClick={() => changePassword(false)}>
                    Annuler
                  </button>
                </nav>
              </form>
            )}
            {trainer && !library && !draft && (
              <>
                <div className="line">
                  <h1>Mes sessions</h1>
                  <button className="primary" onClick={() => edit(blank)}>
                    ＋ Nouvelle session
                  </button>
                </div>
                {!data.sessions.length && (
                  <p>Créez une première session pour partager vos documents.</p>
                )}
                <div className="cards">
                  {data.sessions.map((s) => (
                    <article key={s.id}>
                      <small>
                        {active(s) || active(s, undefined, true)
                          ? '● Accès ouvert'
                          : s.open
                            ? 'Hors période'
                            : 'Accès fermé'}{' '}
                        ·{' '}
                        {s.kind === 'inter'
                          ? 'Inter-entreprises'
                          : 'Intra-entreprise'}{' '}
                        {s.provider}
                      </small>
                      <h2>{s.company}</h2>
                      <p>
                        {[
                          s.site,
                          s.title,
                          s.count &&
                            s.count +
                              (s.kind === 'inter'
                                ? ' participants'
                                : ' salariés'),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <PeriodLabel session={s} />
                      <PeriodLabel session={s} workshops />
                      <Share session={s} />
                      <nav>
                        <button
                          className="primary"
                          onClick={() => switchView('', true, s.id)}
                        >
                          Documents
                        </button>
                        <button onClick={() => edit(s)}>Modifier</button>
                        <button onClick={() => switchView(s.id)}>Aperçu</button>
                        <button
                          onClick={() =>
                            update({
                              op: 'session',
                              id: s.id,
                              data: { ...s, open: !s.open },
                            })
                          }
                        >
                          {s.open ? 'Fermer' : 'Ouvrir'}
                        </button>
                        <button
                          onClick={() =>
                            edit({
                              ...s,
                              grants: [],
                              company: '',
                              site: '',
                              id: '',
                              code: '',
                              workshopCode: '',
                              open: false,
                              from: '',
                              until: '',
                              workshopFrom: '',
                              workshopUntil: '',
                            })
                          }
                        >
                          Dupliquer
                        </button>
                      </nav>
                    </article>
                  ))}
                </div>
              </>
            )}
            {trainer && draft && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void update({ op: 'session', id: draft.id, data: draft });
                }}
              >
                <h1>{draft.id ? 'Modifier la session' : 'Nouvelle session'}</h1>
                <label>
                  Type de formation
                  <select
                    value={draft.kind || 'intra'}
                    onChange={(e) =>
                      edit({
                        ...draft,
                        kind: e.target.value === 'inter' ? 'inter' : 'intra',
                        company: '',
                        site: '',
                        count: '',
                      })
                    }
                  >
                    <option value="intra">Intra-entreprise</option>
                    <option value="inter">Inter-entreprises</option>
                  </select>
                </label>
                <p>
                  {draft.kind === 'inter'
                    ? 'Un dossier commun à tous les participants de cette session. Aucun nom d’entreprise requis.'
                    : 'Un dossier réservé à cette session. Seul le nom de l’entreprise est obligatoire.'}
                </p>
                <label>
                  Code documents
                  <input
                    value={draft.code}
                    onChange={(e) =>
                      edit({ ...draft, code: e.target.value.toUpperCase() })
                    }
                    pattern="[A-Za-z0-9]{6,16}"
                    maxLength={16}
                    placeholder="Généré automatiquement si vide"
                    autoComplete="off"
                  />
                </label>
                <label>
                  Code ateliers
                  <input
                    value={draft.workshopCode || ''}
                    onChange={(e) =>
                      edit({
                        ...draft,
                        workshopCode: e.target.value.toUpperCase(),
                      })
                    }
                    pattern="[A-Za-z0-9]{6,16}"
                    maxLength={16}
                    placeholder="Généré automatiquement si vide"
                    autoComplete="off"
                  />
                </label>
                <p>
                  Deux codes distincts, chacun de 6 à 16 lettres ou chiffres. Le
                  code documents ouvre uniquement le dossier de cette session.
                  Le code ateliers donne accès aux activités sélectionnées.
                </p>
                <div className="fields">
                  {Object.entries({
                    company:
                      draft.kind === 'inter'
                        ? 'Nom du groupe (facultatif)'
                        : 'Entreprise *',
                    site: draft.kind === 'inter' ? 'Lieu' : 'Établissement',
                    title: 'Formation',
                    provider: 'Organisme',
                    count:
                      draft.kind === 'inter'
                        ? 'Nombre de participants'
                        : 'Effectif',
                  }).map(([k, label]) => (
                    <label key={k}>
                      {label}
                      <input
                        list={
                          k === 'company' && draft.kind !== 'inter'
                            ? 'companies'
                            : undefined
                        }
                        required={k === 'company' && draft.kind !== 'inter'}
                        type={['from', 'until'].includes(k) ? 'date' : 'text'}
                        value={String(draft[k as keyof Session])}
                        onChange={(e) =>
                          edit({ ...draft, [k]: e.target.value })
                        }
                      />
                    </label>
                  ))}
                </div>
                <datalist id="companies">
                  {[
                    ...new Set(
                      data.sessions
                        .filter((s) => s.kind !== 'inter')
                        .map((s) => s.company),
                    ),
                  ].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </datalist>
                <label>
                  <input
                    type="checkbox"
                    checked={draft.open}
                    onChange={() => edit({ ...draft, open: !draft.open })}
                  />{' '}
                  Activer les accès aux dates choisies (heure de Paris)
                </label>
                <label>
                  Périodes d’accès
                  <select
                    value={draft.separate ? 'split' : 'same'}
                    onChange={(e) => {
                      const separate = e.target.value === 'split';
                      edit({
                        ...draft,
                        separate,
                        ...(separate
                          ? {
                              workshopFrom: draft.from || parisDay(),
                              workshopUntil:
                                draft.until ||
                                lastDay(draft.from || parisDay()),
                              resourcesEnabled: true,
                              workshopsEnabled: true,
                            }
                          : {}),
                      });
                    }}
                  >
                    <option value="same">
                      Même période pour les deux espaces
                    </option>
                    <option value="split">
                      Périodes distinctes par espace
                    </option>
                  </select>
                </label>
                <PeriodFields draft={draft} edit={edit} />
                {draft.separate && (
                  <PeriodFields draft={draft} edit={edit} workshops />
                )}
                <label>
                  <input
                    type="checkbox"
                    checked={draft.downloads}
                    onChange={() =>
                      edit({ ...draft, downloads: !draft.downloads })
                    }
                  />{' '}
                  Autoriser les téléchargements (sinon, seuls les PDF sont
                  visibles en aperçu)
                </label>
                <h2>Ateliers de la session</h2>
                {courses.map((c) => {
                  const all =
                    c.paths.length > 0 &&
                    c.paths.every((w) => draft.workshops.includes(w));
                  return (
                    <fieldset
                      key={c.code}
                      style={{
                        border: '1px solid #dae2ee',
                        borderRadius: 16,
                        padding: 16,
                        marginBottom: 12,
                        minWidth: 0,
                      }}
                    >
                      <legend style={{ color: c.color, fontWeight: 700 }}>
                        {c.code} · {c.name}
                      </legend>
                      {!c.paths.length ? (
                        <small>À venir</small>
                      ) : (
                        <>
                          <label>
                            <input
                              type="checkbox"
                              checked={all}
                              onChange={() =>
                                edit({
                                  ...draft,
                                  workshops: all
                                    ? draft.workshops.filter(
                                        (w) => !c.paths.includes(w),
                                      )
                                    : [
                                        ...new Set([
                                          ...draft.workshops,
                                          ...c.paths,
                                        ]),
                                      ],
                                })
                              }
                            />{' '}
                            Toute la formation
                          </label>
                          <div className="fields">
                            {[...c.paths]
                              .sort((a, b) => title(a).localeCompare(title(b)))
                              .map((w) => (
                                <label key={w}>
                                  <input
                                    type="checkbox"
                                    checked={draft.workshops.includes(w)}
                                    onChange={() =>
                                      edit({
                                        ...draft,
                                        workshops: toggle(draft.workshops, w),
                                      })
                                    }
                                  />
                                  {title(w)}
                                </label>
                              ))}
                          </div>
                          {c.paths.includes(ecoPath) &&
                            c.paths.some((path) =>
                              draft.workshops.includes(path),
                            ) && (
                              <label>
                                <input
                                  type="checkbox"
                                  checked={!!draft.guidedEco}
                                  onChange={(e) =>
                                    edit({
                                      ...draft,
                                      guidedEco: e.target.checked,
                                    })
                                  }
                                />{' '}
                                Proposer les références du Code du travail dans
                                les ateliers ÉCO
                              </label>
                            )}
                        </>
                      )}
                    </fieldset>
                  );
                })}
                <p>
                  {draft.id
                    ? 'Gérez les fichiers depuis le bouton Documents de la session.'
                    : 'Le dossier de la session sera créé et ouvert à l’enregistrement.'}
                </p>
                <nav className="actions">
                  <button className="primary">Enregistrer</button>
                  <button type="button" onClick={() => edit(null)}>
                    Annuler
                  </button>
                  {draft.id && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          confirm(
                            'Invalider les deux codes et en générer deux nouveaux ? Les périodes affichées seront conservées.',
                          ) &&
                          update({
                            op: 'session',
                            data: draft,
                            id: draft.id,
                            reset: true,
                          })
                        }
                      >
                        Renouveler les deux codes
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          confirm(
                            'Supprimer cette session et conserver ses fichiers ?',
                          ) && update({ op: 'erase', id: draft.id })
                        }
                      >
                        Supprimer
                      </button>
                    </>
                  )}
                </nav>
              </form>
            )}
            {data.choices &&
              (data.choices.length ? (
                <select
                  aria-label="Session de formation"
                  style={{ maxWidth: '100%', width: 'auto' }}
                  value={current?.id}
                  onChange={(e) => {
                    const id = e.target.value;
                    enter('');
                    run(async () =>
                      set(
                        await request(
                          api + '?session=' + encodeURIComponent(id),
                        ),
                      ),
                    );
                  }}
                >
                  {data.choices.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              ) : (
                <p>Aucune session disponible.</p>
              ))}
            {!trainer && current && (
              <>
                <div className="resourceBar">
                  {directory && (
                    <button
                      onClick={() => enter(directory.parent, directory.id)}
                    >
                      ← Retour
                    </button>
                  )}
                  <h1 style={{ overflowWrap: 'anywhere' }}>
                    {directory
                      ? visibleName(directory)
                      : 'Mes ressources formation'}
                  </h1>
                  <Countdown session={current} />
                  <button onClick={() => setListMode(!listMode)}>
                    {listMode ? 'Vue galerie' : 'Vue liste'}
                  </button>
                  {allowed &&
                    (level ? counts.has(level) : nodes.some((n) => n.blob)) && (
                      <button
                        onClick={() =>
                          run(() => zip(nodes, level), 'Préparation du ZIP…')
                        }
                      >
                        Télécharger le dossier ↓
                      </button>
                    )}
                </div>
                {!cards.length ? (
                  <p role="status">Ce dossier est vide.</p>
                ) : listMode ? (
                  <div className="resourceList">
                    {cards.map((n) =>
                      n.id === 'calendar' ? (
                        <a key={n.id} href="/ressources/calendrier">
                          Mon calendrier CSE ↗
                        </a>
                      ) : !n.blob ? (
                        <button key={n.id} onClick={() => enter(n.id)}>
                          📁 {visibleName(n)} · {total(n.id)} →
                        </button>
                      ) : allowed ? (
                        <a key={n.id} href={link(n.id)} download>
                          {visibleName(n)} ↓
                        </a>
                      ) : (
                        <button key={n.id} onClick={() => show(n)}>
                          {visibleName(n)}
                        </button>
                      ),
                    )}
                  </div>
                ) : (
                  <Gallery
                    key={current.id + ':' + level}
                    initial={returnCard}
                    direct
                    name="Mes ressources"
                    items={cards.map((n) =>
                      n.id === 'calendar'
                        ? {
                            id: 'calendar',
                            title: 'Mon calendrier CSE',
                            label: 'Tatwin · Outil',
                            meta: 'Ouvrir ↗',
                            href: '/ressources/calendrier',
                          }
                        : !n.blob
                          ? {
                              id: n.id,
                              title: visibleName(n),
                              folder: true,
                              label: 'Dossier',
                              meta: total(n.id) + ' · Ouvrir →',
                              open: () => enter(n.id),
                            }
                          : {
                              id: n.id,
                              title: visibleName(n),
                              filename: n.name,
                              label: 'Tatwin · ' + n.name.split('.').pop(),
                              meta: format(n.size || 0) + (allowed ? ' ↓' : ''),
                              download: allowed ? link(n.id) : undefined,
                              open: allowed ? undefined : () => show(n),
                            },
                    )}
                  />
                )}
              </>
            )}
            {trainer && library && (
              <>
                <h2>
                  {company ? 'Documents · ' + company : 'Bibliothèque commune'}
                </h2>
                {trainer && (
                  <>
                    <div
                      className={
                        percent >= 90 ? 'high' : percent >= 75 ? 'warn' : ''
                      }
                    >
                      <progress max={quota} value={usage(data?.nodes || [])} />{' '}
                      {format(usage(data?.nodes || []))} sur 1 Go · {percent}%{' '}
                      {percent >= 75 && '· Espace bientôt saturé'}
                    </div>
                    <nav>
                      <button
                        onClick={() => {
                          const name = prompt('Nom du dossier');
                          if (name)
                            void update({ op: 'folder', parent: folder, name });
                        }}
                      >
                        ＋ Dossier
                      </button>
                      {['Fichiers', 'Dossier complet'].map((t, i) => (
                        <label className="upload" key={t}>
                          Importer · {t}
                          <input
                            type="file"
                            multiple
                            {...(i ? { webkitdirectory: '' } : {})}
                            onChange={(e) => {
                              upload(Array.from(e.target.files || []));
                              e.target.value = '';
                            }}
                          />
                        </label>
                      ))}
                    </nav>
                    {scope ? (
                      <>
                        <nav>
                          <button onClick={() => pick(!picker)}>
                            {picker
                              ? 'Fermer la sélection'
                              : 'Ajouter depuis la bibliothèque'}
                          </button>
                          <button onClick={() => switchView(scope)}>
                            Aperçu participant
                          </button>
                          {targetSession && (
                            <Order
                              key={scope + ':' + folder}
                              files={galleryFiles(
                                view(data, targetSession).nodes,
                                targetSession,
                                folder,
                              )}
                              save={(ids) =>
                                void update({
                                  op: 'galleryOrder',
                                  ids,
                                  parent: folder,
                                })
                              }
                            />
                          )}
                        </nav>
                        {picker && (
                          <article>
                            <h2>Bibliothèque commune</h2>
                            <p>
                              Une copie indépendante sera ajoutée au dossier
                              ouvert de {company}.
                            </p>
                            {!common.length && <p>Aucun élément disponible.</p>}
                            {common.map((n) => (
                              <div key={n.id} className="line row">
                                <span>{full(common, n.id)}</span>
                                <button
                                  onClick={() =>
                                    update({
                                      op: 'copy',
                                      source: n.id,
                                      parent: folder,
                                    })
                                  }
                                >
                                  Ajouter
                                </button>
                              </div>
                            ))}
                          </article>
                        )}
                        <p>
                          Seuls les participants de cette session voient ces
                          documents, sauf ceux réservés au formateur.
                        </p>
                      </>
                    ) : (
                      <p>
                        Bibliothèque privée du formateur. Ajoutez des copies
                        depuis les documents d’une session.
                      </p>
                    )}
                  </>
                )}
                <div className="line">
                  <nav>
                    <button {...destination('')} onClick={() => navigate()}>
                      {trainer && !scope ? 'Bibliothèque' : 'Dossier principal'}
                    </button>
                    {path(nodes, folder).map((n) => (
                      <button
                        key={n.id}
                        {...destination(n.id)}
                        onClick={() => navigate(n.id)}
                      >
                        › {n.name}
                      </button>
                    ))}
                  </nav>
                  <input
                    type="search"
                    placeholder="Rechercher un document"
                    aria-label="Rechercher un document"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                  {allowed && !query && listed.length > 0 && (
                    <button
                      onClick={() =>
                        run(() => zip(nodes, folder), 'Préparation du ZIP…')
                      }
                    >
                      Télécharger le dossier ↓
                    </button>
                  )}
                </div>
                <div
                  className={'dropZone' + (dragging ? ' hovering' : '')}
                  onDragOver={(e) => {
                    e.preventDefault();
                    const canDrop =
                      !busy && e.dataTransfer.types.includes('Files');
                    e.dataTransfer.dropEffect = canDrop ? 'copy' : 'none';
                    setDragging(canDrop);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    if (busy || !e.dataTransfer.types.includes('Files')) return;
                    search('');
                    upload(droppedFiles(e.dataTransfer));
                  }}
                >
                  <strong>
                    {dragging
                      ? 'Relâchez pour importer'
                      : 'Glissez ici vos fichiers ou dossiers'}
                  </strong>
                  <span>
                    Destination ·{' '}
                    {full(nodes, folder) || company || 'Bibliothèque commune'} ·
                    50 Mo maximum par fichier
                  </span>
                </div>
                {!listed.length && (
                  <p>
                    {query ? 'Aucun résultat.' : 'Aucun document disponible.'}
                  </p>
                )}
                {listed.map((n) => (
                  <article
                    key={n.id}
                    className="line row"
                    {...(!n.blob ? destination(n.id) : {})}
                  >
                    <div
                      draggable={!!n.blob && !busy && !item}
                      className={n.blob ? 'moveFile' : ''}
                      onDragStart={(e) => {
                        if (!n.blob || busy || item) {
                          e.preventDefault();
                          return;
                        }
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData(dragType, n.id);
                        setMoving(n);
                      }}
                      onDragEnd={endMove}
                    >
                      {!n.blob ? (
                        <button className="dir" onClick={() => navigate(n.id)}>
                          ▰　{n.name}　→
                        </button>
                      ) : (
                        <>
                          <small>
                            {n.name.split('.').pop()} · {format(n.size || 0)}
                          </small>
                          <b title="Glisser vers un dossier">
                            {visibleName(n)}
                          </b>
                        </>
                      )}
                      {query && <p>{full(nodes, n.parent)}</p>}
                      {trainer && path(nodes, n.id).some((p) => p.private) && (
                        <small>Privé · formateur</small>
                      )}
                    </div>
                    <nav>
                      {n.blob && /\.pdf$/i.test(n.name) && (
                        <button onClick={() => show(n)}>Aperçu</button>
                      )}
                      {n.blob && allowed && (
                        <a href={link(n.id)} download>
                          Télécharger ↓
                        </a>
                      )}
                      {trainer && (
                        <button onClick={() => change(n)}>Gérer</button>
                      )}
                    </nav>
                    {item?.id === n.id && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void update({ ...item, op: 'edit' });
                        }}
                      >
                        {n.blob ? (
                          <>
                            <label>
                              Nom affiché
                              <input
                                maxLength={200}
                                placeholder={n.name}
                                value={item.displayName ?? ''}
                                onChange={(e) =>
                                  change({
                                    ...item,
                                    displayName: e.target.value,
                                  })
                                }
                              />
                            </label>
                            <p>Nom au téléchargement · {n.name}</p>
                          </>
                        ) : (
                          <label>
                            Nom du dossier
                            <input
                              required
                              value={item.name}
                              onChange={(e) =>
                                change({ ...item, name: e.target.value })
                              }
                            />
                          </label>
                        )}
                        <label>
                          Emplacement
                          <select
                            value={item.parent}
                            onChange={(e) =>
                              change({ ...item, parent: e.target.value })
                            }
                          >
                            <option value="">Racine</option>
                            {nodes
                              .filter(
                                (x) =>
                                  !x.blob && !branch(nodes, n.id).has(x.id),
                              )
                              .map((x) => (
                                <option key={x.id} value={x.id}>
                                  {full(nodes, x.id)}
                                </option>
                              ))}
                          </select>
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            checked={!!item.private}
                            onChange={() =>
                              change({ ...item, private: !item.private })
                            }
                          />{' '}
                          Réserver au formateur
                        </label>
                        <nav>
                          <button className="primary">Enregistrer</button>
                          <button type="button" onClick={() => change(null)}>
                            Annuler
                          </button>
                          {n.blob && (
                            <label className="upload">
                              Remplacer
                              <input
                                type="file"
                                onChange={(e) => {
                                  if (
                                    e.target.files?.length &&
                                    confirm(
                                      'Remplacer ce fichier dans ce dossier ?',
                                    )
                                  ) {
                                    navigate(n.parent);
                                    upload([e.target.files[0]], n.id, n.parent);
                                  }
                                }}
                              />
                            </label>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              confirm(
                                'Supprimer définitivement cet élément et son contenu dans ce dossier ?',
                              ) && update({ op: 'delete', id: n.id })
                            }
                          >
                            Supprimer
                          </button>
                        </nav>
                      </form>
                    )}
                  </article>
                ))}
              </>
            )}
          </fieldset>
        )}
        {trainer && moving && (
          <aside className="moveTray">
            <strong>Déplacer « {visibleName(moving)} » vers</strong>
            <nav>
              {moving.parent && (
                <button {...destination('')}>
                  {scope ? 'Dossier principal' : 'Bibliothèque'}
                </button>
              )}
              {nodes
                .filter((n) => !n.blob && n.id !== moving.parent)
                .map((n) => (
                  <button key={n.id} {...destination(n.id)}>
                    {full(nodes, n.id)}
                  </button>
                ))}
              {!moving.parent && !nodes.some((n) => !n.blob) && (
                <span>Créez d’abord un dossier.</span>
              )}
            </nav>
          </aside>
        )}
        {pdf && (
          <dialog
            ref={(el) => {
              if (el && !el.open) el.showModal();
            }}
            onClose={() => show(null)}
          >
            <button onClick={() => show(null)}>✕ Fermer</button>
            <iframe
              title={visibleName(pdf)}
              src={link(pdf.id) + '&preview=1'}
            />
          </dialog>
        )}
      </section>
    </main>
  );
}
