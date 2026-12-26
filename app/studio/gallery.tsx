'use client';
import { useState, useEffect, useRef } from 'react';
import styles from './studio.module.css';

type Mode = 'bd' | 'classic';
type Film = {
  mode: Mode;
  id: string;
  cover?: string;
  name: string;
  count: number;
  duration: number;
  etag: string;
  archived: boolean;
};
type Action = 'create' | 'copy' | 'rename' | 'archive' | 'restore';
type Edit = { action: Action; mode: Mode; film?: Film };
const verbs = {
  create: 'Créer',
  rename: 'Renommer',
  copy: 'Dupliquer',
  archive: 'Placer dans la corbeille',
  restore: 'Restaurer',
};
const modeNames = { bd: 'BD animée', classic: 'Montage classique' };
const href = (f: Pick<Film, 'mode' | 'id'>) =>
  '/studio/' +
  (f.mode === 'bd' ? 'bd' : 'classique') +
  '?film=' +
  encodeURIComponent(f.id);
const cover = (key: string) =>
  key.length === 36
    ? '/api/studio/bd/images/' + key
    : '/studio/assets/' + key + '.webp';
const clock = (n: number) =>
  Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
function Icon({
  name,
}: {
  name:
    'plus' | 'bd' | 'classic' | 'back' | 'trash' | 'play' | 'dots' | 'close';
}) {
  const shapes = {
    plus: <path d="M5 12h14M12 5v14" />,
    back: <path d="M19 12H5m6-6-6 6 6 6" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    trash: <path d="M4 6h16m-14 0 1 15h10l1-15M9 6V3h6v3m-5 4v6m4-6v6" />,
    play: <path d="M7 4 20 12 7 20Z" fill="currentColor" />,
    dots: <path strokeWidth="3.6" d="M5 12h.01M12 12h.01M19 12h.01" />,
    bd: (
      <>
        <path d="M5 4h14q2 0 2 2v9q0 2-2 2h-8l-6 4v-4q-2 0-2-2V6q0-2 2-2z" />
        <path d="M8 9h8m-8 4h5" />
      </>
    ),
    classic: (
      <path d="M3 10h18v9q0 2-2 2H5q-2 0-2-2V10l-1-4 18-4 1 4-18 4Zm4-5 3 3m3-4 3 3" />
    ),
  };
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shapes[name]}
    </svg>
  );
}
export default function Gallery({
  initial,
  local,
}: {
  initial: Film[];
  local: boolean;
}) {
  const [films, setFilms] = useState(initial),
    [trash, setTrash] = useState(false),
    [edit, setEdit] = useState<Edit>(),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  function show(next: Edit) {
    setError('');
    setEdit(next);
    modal.current?.showModal();
  }
  useEffect(() => {
    if (new URLSearchParams(location.search).get('nouveau') === 'classic') {
      queueMicrotask(() => show({ action: 'create', mode: 'classic' }));
      history.replaceState(null, '', '/studio');
    }
    async function refresh() {
      try {
        const r = await fetch('/api/studio/films', { cache: 'no-store' });
        if (r.status === 403) {
          location.replace('/formateur');
          return;
        }
        if (r.ok) setFilms(await r.json());
      } catch {}
    }
    const timer = setInterval(() => {
      if (!document.hidden) void refresh();
    }, 15000);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  async function submit(form: HTMLFormElement) {
    if (!edit || busy) return;
    const { action, mode, film } = edit;
    const title = new FormData(form).get('title');
    setBusy(true);
    setError('');
    try {
      const r = await fetch('/api/studio/films', {
        method: 'POST',
        headers: { 'X-Tatwin': '1', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          id: film?.id,
          action,
          etag: film?.etag,
          title,
        }),
      });
      const data = await r.json();
      if (!r.ok) {
        setError(data.error);
        return;
      }
      if (action === 'create' || action === 'copy') {
        location.assign(href(data));
        return;
      }
      const result = await fetch('/api/studio/films', { cache: 'no-store' });
      if (!result.ok) {
        location.reload();
        return;
      }
      setFilms(await result.json());
      modal.current?.close();
    } catch {
      setError(
        'Connexion interrompue. Actualise la galerie pour vérifier le résultat.',
      );
    } finally {
      setBusy(false);
    }
  }
  const visible = films.filter((f) => f.archived === trash);
  return (
    <main className={styles.studio}>
      <div className={styles.title}>
        <h1>TATWIN Studio</h1>
        {local && <span>Aperçu local</span>}
      </div>
      <div className={styles.modes}>
        {(['bd', 'classic'] as const).map((mode) => (
          <button
            key={mode}
            className={styles[mode]}
            onClick={() => show({ mode, action: 'create' })}
          >
            <span className={styles.icon}>
              <Icon name={mode} />
            </span>
            <strong>{modeNames[mode]}</strong>
            <span className={styles.sub}>
              {mode === 'bd'
                ? 'Illustrations, bulles et effets de caméra'
                : 'Personnages, décors et mouvements'}
            </span>
            <span className={styles.cta}>
              <Icon name="plus" />{' '}
              {mode === 'bd' ? 'Nouvelle BD' : 'Nouveau montage'}
            </span>
            <span aria-hidden className={styles.art}>
              {(mode === 'bd'
                ? ['bd3', 'bd5']
                : ['warehouse', 'intersection']
              ).map((img) => (
                <i
                  key={img}
                  style={{ backgroundImage: 'url(' + cover(img) + ')' }}
                />
              ))}
            </span>
          </button>
        ))}
      </div>
      <div className={styles.heading}>
        <h2>
          {trash ? 'Corbeille' : 'Mes films'} <span>{visible.length}</span>
        </h2>
        <button onClick={() => setTrash(!trash)}>
          <Icon name={trash ? 'back' : 'trash'} />
          {trash ? 'Mes films' : 'Corbeille'}
        </button>
      </div>
      <div className={styles.grid}>
        {visible.map((f) => (
          <article key={f.id}>
            <a href={trash ? undefined : href(f)} className={styles.open}>
              <span
                className={styles.frame}
                style={
                  f.cover
                    ? { backgroundImage: 'url(' + cover(f.cover) + ')' }
                    : {}
                }
              >
                {!f.cover && <Icon name={f.mode} />}
                <b>{clock(f.duration)}</b>
                <span>
                  <Icon name="play" />
                </span>
              </span>
              <strong>{f.name}</strong>
              <small>
                {modeNames[f.mode]} · {f.count} scène{f.count === 1 ? '' : 's'}
              </small>
            </a>
            <button
              className={styles.more}
              aria-label={'Options pour ' + f.name}
              onClick={() =>
                show({
                  film: f,
                  mode: f.mode,
                  action: trash ? 'restore' : 'rename',
                })
              }
            >
              <Icon name="dots" />
            </button>
          </article>
        ))}
      </div>
      {!visible.length && (
        <p className={styles.empty}>
          {trash
            ? 'La corbeille est vide.'
            : 'Choisis un mode pour créer ton premier film.'}
        </p>
      )}
      <dialog
        className={styles.modal}
        ref={modal}
        onClose={() => setEdit(undefined)}
      >
        {edit && (
          <form
            key={edit.action}
            onSubmit={(e) => {
              e.preventDefault();
              void submit(e.currentTarget);
            }}
          >
            <button
              type="button"
              aria-label="Fermer"
              onClick={() => modal.current?.close()}
            >
              <Icon name="close" />
            </button>
            <h2>
              {edit.action === 'create'
                ? edit.mode === 'bd'
                  ? 'Nouvelle BD animée'
                  : 'Nouveau montage'
                : edit.action === 'archive'
                  ? 'Mettre à la corbeille ?'
                  : edit.action === 'restore'
                    ? 'Restaurer le film ?'
                    : 'Mon film'}
            </h2>
            {edit.action === 'archive' || edit.action === 'restore' ? (
              <p>
                « {edit.film?.name} »{' '}
                {edit.action === 'archive'
                  ? 'pourra être restauré depuis la corbeille.'
                  : 'retrouvera sa place dans la galerie.'}
              </p>
            ) : (
              <label>
                Titre du film
                <input
                  name="title"
                  maxLength={90}
                  required
                  pattern=".*\S.*"
                  autoFocus
                  placeholder="Mon film pédagogique"
                  defaultValue={
                    edit.action === 'copy'
                      ? edit.film!.name.slice(0, 82) + ' · Copie'
                      : edit.film?.name
                  }
                />
              </label>
            )}
            {error && <p role="alert">{error}</p>}
            <button disabled={busy} className={styles.submit}>
              {verbs[edit.action]}
            </button>
            {edit.action === 'rename' && (
              <div>
                <button
                  type="button"
                  onClick={() => show({ ...edit, action: 'copy' })}
                >
                  Dupliquer
                </button>
                <button
                  type="button"
                  onClick={() => show({ ...edit, action: 'archive' })}
                >
                  Mettre à la corbeille
                </button>
              </div>
            )}
          </form>
        )}
      </dialog>
    </main>
  );
}
