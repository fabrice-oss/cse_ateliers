'use client';
import Gallery from '../gallery';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useCallback } from 'react';
import {
  active,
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
import { availableWorkshops } from '../../lib/workshop-access';
import './portal.css';
const api = '/api/portail';
const link = (id: string) => api + '?file=' + id;
const format = (size: number) =>
  size > 999999
    ? (size / 1e6).toFixed(1) + ' Mo'
    : Math.ceil(size / 1000) + ' Ko';
const labels: Record<string, string> = {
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
const full = (nodes: Item[], id: string) =>
  path(nodes, id)
    .map((x) => x.name)
    .join(' / ');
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
  if (!r.ok)
    throw Error(
      (await r.json().catch(() => null))?.error || 'Opération impossible.',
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
  const label = !session.open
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
  const [data, set] = useState<(State & { cloud?: boolean }) | null>(),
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
  function upload(files: File[], id = '', parent = folder) {
    void run(async () => {
      let rev = data!.rev;
      for (const file of files) {
        const body = new FormData();
        for (const [key, value] of Object.entries({
          op: 'upload',
          scope,
          parent,
          id,
          rev: String(rev),
          path: file.webkitRelativePath || file.name,
          file,
        }))
          body.append(key, value);
        wait('Import · ' + file.name);
        const next = await request(api, body);
        set(next);
        rev = next.rev;
      }
    }, 'Import…');
  }
  const [listMode, setListMode] = useState(false);
  const listed = nodes
    .filter((n) =>
      query
        ? n.name.toLocaleLowerCase().includes(query.toLocaleLowerCase())
        : n.parent === folder,
    )
    .sort(
      (a, b) =>
        Number(!!a.blob) - Number(!!b.blob) ||
        a.name.localeCompare(b.name, 'fr'),
    );
  const percent = Math.ceil((usage(data?.nodes || []) * 100) / quota);
  const toggle = (values: string[], id: string) =>
    values.includes(id) ? values.filter((v) => v !== id) : [...values, id];
  return (
    <main className="portal" id="top">
      <header>
        <Link prefetch={false} href="/">
          ← Accueil
        </Link>
        {data ? (
          <button
            onClick={() =>
              run(async () => {
                await request(api, { op: 'logout' });
                window.location.assign(admin ? '/formateur' : '/ressources');
              })
            }
          >
            Déconnexion
          </button>
        ) : (
          <span>
            <b>Ateliers formations CSE</b> par Fabrice Avrila
          </span>
        )}
      </header>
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
                await load();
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
                        {active(s)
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
                      <p>
                        {s.from || 'Sans date de début'} →{' '}
                        {s.until || 'Un mois à partir de l’ouverture'}
                      </p>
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
                    from: 'Accès à partir du',
                  }).map(([k, label]) => (
                    <label key={k}>
                      {label}
                      <input
                        readOnly={k === 'from' && !!draft.id && !!draft.until}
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
                <p>
                  Dernier jour d’accès inclus ·{' '}
                  {lastDay(draft.from || parisDay())
                    .split('-')
                    .reverse()
                    .join('/')}
                  {!draft.from && ' si ouverture aujourd’hui'}
                </p>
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
                  Ouvrir les deux espaces pendant un mois (heure de Paris)
                </label>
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
                <div className="fields">
                  {Array.from(availableWorkshops)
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
                            'Invalider les deux codes et en générer deux nouveaux ? Si la période est expirée, une nouvelle période de un mois commencera aujourd’hui.',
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
            {!trainer && current && (
              <>
                <article className="company">
                  <small>
                    {current.provider} · {current.site || 'Espace de formation'}
                  </small>
                  <h1>{current.company}</h1>
                  <p>
                    {current.title}
                    {current.until &&
                      ' · Disponible jusqu’au ' +
                        current.until.split('-').reverse().join('/')}
                  </p>
                </article>
                <a className="calendarLink" href="/ressources/calendrier">
                  <div>
                    <div className="calendarMeta">
                      <small>Outil de programmation</small>
                      <Countdown session={current} />
                    </div>
                    <h2>Mon calendrier CSE</h2>
                    <p>
                      Pour bien démarrer votre mandat après la formation, vous
                      disposez d’un mois pour planifier vos réunions, vos
                      inspections et vos actions de prévention. Exportez votre
                      calendrier en PDF pour le conserver.
                    </p>
                  </div>
                  <strong>Ouvrir mon calendrier →</strong>
                </a>
                <nav>
                  {[...current.workshops]
                    .sort((a, b) => title(a).localeCompare(title(b)))
                    .map((w) => (
                      <a key={w} href={w}>
                        {title(w)} ↗
                      </a>
                    ))}
                </nav>
              </>
            )}
            {(library || !trainer) && (
              <>
                <h2>
                  {trainer
                    ? company
                      ? 'Documents · ' + company
                      : 'Bibliothèque commune'
                    : 'Mes ressources de formation'}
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
                    <button onClick={() => navigate()}>
                      {trainer && !scope ? 'Bibliothèque' : 'Dossier principal'}
                    </button>
                    {path(nodes, folder).map((n) => (
                      <button key={n.id} onClick={() => navigate(n.id)}>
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
                {!listed.length && (
                  <p>
                    {query ? 'Aucun résultat.' : 'Aucun document disponible.'}
                  </p>
                )}
                {!trainer && listed.length > 0 && (
                  <button onClick={() => setListMode(!listMode)}>
                    {listMode ? 'Vue galerie' : 'Vue liste'}
                  </button>
                )}
                {!trainer && !listMode && (
                  <Gallery
                    name="Mes ressources"
                    items={listed.map((n) => ({
                      id: n.id,
                      title: n.name,
                      label: n.blob
                        ? 'Tatwin · ' + n.name.split('.').pop()
                        : 'Tatwin · Dossier',
                      meta: n.blob ? format(n.size || 0) : 'Dossier',
                      description: query ? full(nodes, n.parent) : undefined,
                      open: !n.blob
                        ? () => navigate(n.id)
                        : /\.pdf$/i.test(n.name)
                          ? () => show(n)
                          : undefined,
                      action: n.blob ? 'Aperçu' : 'Ouvrir le dossier',
                      download: n.blob && allowed ? link(n.id) : undefined,
                    }))}
                  />
                )}
                {(trainer || listMode) &&
                  listed.map((n) => (
                    <article key={n.id} className="line row">
                      <div>
                        {!n.blob ? (
                          <button
                            className="dir"
                            onClick={() => navigate(n.id)}
                          >
                            ▰　{n.name}　→
                          </button>
                        ) : (
                          <>
                            <small>
                              {n.name.split('.').pop()} · {format(n.size || 0)}
                            </small>
                            <b>{n.name}</b>
                          </>
                        )}
                        {query && <p>{full(nodes, n.parent)}</p>}
                        {trainer &&
                          path(nodes, n.id).some((p) => p.private) && (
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
                          <label>
                            Nom
                            <input
                              required
                              value={item.name}
                              onChange={(e) =>
                                change({ ...item, name: e.target.value })
                              }
                            />
                          </label>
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
                                      upload(
                                        [e.target.files[0]],
                                        n.id,
                                        n.parent,
                                      );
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
        {pdf && (
          <dialog
            ref={(el) => {
              if (el && !el.open) el.showModal();
            }}
            onClose={() => show(null)}
          >
            <button onClick={() => show(null)}>✕ Fermer</button>
            <iframe title={pdf.name} src={link(pdf.id) + '&preview=1'} />
          </dialog>
        )}
      </section>
    </main>
  );
}
