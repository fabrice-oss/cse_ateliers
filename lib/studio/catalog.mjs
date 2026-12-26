import { filmKey, commit, readFilm, listFilms, record } from './storage.mjs';
import { sample } from './engine.mjs';
export async function catalog() {
  return (await listFilms(true)).map(
    ({ key, modified, etag, film, archived }) => {
      const mode = key.startsWith('classic/') ? 'classic' : 'bd',
        first = film.scenes[0];
      return {
        mode,
        id: key.split('/').pop(),
        name: film.name,
        modified,
        etag,
        archived: !!archived,
        cover: mode === 'bd' ? first?.image : first?.bg,
        count: film.scenes.length,
        duration: film.scenes.reduce((total, s) => total + s.duration, 0),
      };
    },
  );
}
export async function manage({ action, mode, id, etag, title }) {
  if (!['classic', 'bd'].includes(mode)) throw Error('Mode incorrect.');
  const create = action === 'create';
  const old = create ? null : await readFilm(filmKey(mode, id), true);
  if (!create && (!old || old.etag !== etag)) return null;
  if (!['create', 'copy', 'rename', 'archive', 'restore'].includes(action))
    throw Error('Action inconnue.');
  if (!create && !!old.archived !== (action === 'restore'))
    throw Error('Le film a changé.');
  const fresh = create || action === 'copy';
  const nextId = fresh ? crypto.randomUUID() : id;
  const key = filmKey(mode, nextId);
  const film = structuredClone(
    old?.film ??
      (mode === 'bd'
        ? { scenes: [], sound: false }
        : { scenes: [sample().scenes[0]] }),
  );
  if (['create', 'copy', 'rename'].includes(action)) {
    if (typeof title !== 'string' || !title.trim() || title.length > 90)
      throw Error('Titre requis, 90 caractères au maximum.');
    film.name = title.trim();
  }
  const row = record(key, film, fresh ? null : old);
  if (action === 'archive') row.archived = true;
  if (!(await commit(row, fresh ? null : etag))) return null;
  return { id: nextId, mode };
}
