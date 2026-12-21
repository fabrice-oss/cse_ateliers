import {
  chunkKeys,
  chunkSize,
  maxFileSize,
  allowedDocument,
} from '../../../lib/portal/upload';
import { NextRequest, NextResponse } from 'next/server';
import { randomUUID, randomBytes } from 'node:crypto';
import {
  active,
  galleryFiles,
  space,
  shared,
  copyTree,
  parisDay,
  interLabel,
  lastDay,
  validDay,
  view,
  branch,
  quota,
  usage,
  type State,
  type Session,
} from '../../../lib/portal/model';
import {
  read,
  save,
  put,
  remove,
  content,
  cloud,
} from '../../../lib/portal/store';
import {
  auth,
  sign,
  verifyPassword,
  hashPassword,
  equal,
  workshopCode,
  workshopToken,
} from '../../../lib/portal/auth';
import { availableWorkshops } from '../../../lib/workshop-access';
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
};
const fail = (error: string, status = 400) =>
  NextResponse.json({ error }, { headers, status });
const json = (state: State, choices?: { id: string; label: string }[]) =>
  NextResponse.json(
    {
      choices,
      rev: state.rev,
      nodes: state.nodes,
      sessions: state.sessions.map((s) =>
        s.code ? { ...s, workshopCode: workshopCode(s) } : s,
      ),
      cloud,
    },
    { headers },
  );
const cookie = 'tatwin-docs';
function login(token: string, name = cookie) {
  const response = NextResponse.json({ ok: true }, { headers });
  response.cookies.set(name, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: token ? 28800 : 0,
  });
  return response;
}
export async function GET(req: NextRequest) {
  try {
    const state = await read(),
      user = auth(state, req.cookies.get(cookie)?.value);
    const p = req.nextUrl.searchParams;
    if (!user) return fail('Connectez-vous à votre espace.', 401);
    const admin = user === 'admin';
    const data = admin ? state : view(state, user);
    if (!p.has('file')) {
      if (admin && p.has('session') && !p.has('admin')) {
        const selected = p.get('session');
        const sessions = [...state.sessions].sort(
          (a, b) =>
            Number(active(b)) - Number(active(a)) ||
            b.from.localeCompare(a.from),
        );
        const session = selected
          ? sessions.find((s) => s.id === selected)
          : sessions[0];
        if (selected && !session) return fail('Session introuvable.', 404);
        return json(
          session
            ? view(state, session)
            : { rev: state.rev, nodes: [], sessions: [] },
          sessions.map((s) => ({
            id: s.id,
            label: [s.company, s.title, s.from.split('-').reverse().join('/')]
              .filter(Boolean)
              .join(' · '),
          })),
        );
      }
      if (
        admin !== p.has('admin') ||
        (!admin && p.get('session') && p.get('session') !== user.id)
      )
        return fail('Code requis.', 401);
      return json(data);
    }
    const n = data.nodes.find((n) => n.id === p.get('file'));
    const blob = state.nodes.find((x) => x.id === n?.id)?.blob;
    if (!n || !blob) return fail('Document inaccessible.', 403);
    const inline = p.has('preview') && /\.pdf$/i.test(n.name);
    if (!admin && !user.downloads && !inline)
      return fail('Téléchargement désactivé.', 403);
    return new Response(await content(blob), {
      headers: {
        ...headers,
        'Content-Type': inline ? 'application/pdf' : 'application/octet-stream',
        'Content-Disposition':
          (inline ? 'inline' : 'attachment') +
          "; filename*=UTF-8''" +
          encodeURIComponent(n.name).replace(/'/g, '%27'),
        'Content-Security-Policy': "frame-ancestors 'self'",
      },
    });
  } catch {
    return fail('Stockage indisponible.', 503);
  }
}
const attempts = new Map<string, { until: number; n: number }>();
const clean = (s: unknown) =>
  typeof s === 'string' ? s.trim().slice(0, 200) : '';
const valid = (name: string) =>
  !!name && !/[\\/\x00-\x1f]/.test(name) && !/^\.{1,2}$/.test(name);
const code = () => randomBytes(4).toString('hex').toUpperCase();
export async function POST(req: NextRequest) {
  if (
    req.headers.get('x-tatwin') !== '1' ||
    req.headers.get('sec-fetch-site') === 'cross-site'
  )
    return fail('Accès refusé.', 403);
  try {
    const form = req.headers.get('content-type')?.startsWith('multipart/')
      ? await req.formData()
      : null;
    const input = form ? Object.fromEntries(form) : await req.json();
    const { op, id } = input;
    if (op === 'leaveWorkshops') return login('', 'tatwin-ateliers');
    if (op === 'logout') {
      const r = login('');
      r.cookies.delete('tatwin-ateliers');
      return r;
    }
    const state = await read();
    if (op === 'login' || op === 'workshops') {
      const ip = req.headers.get('x-real-ip') || 'local';
      for (const [k, v] of attempts)
        if (v.until < Date.now()) attempts.delete(k);
      const limit = attempts.get(ip) || { until: Date.now() + 60000, n: 0 };
      attempts.set(ip, limit);
      if (++limit.n > 12) return fail('Patientez une minute.', 429);
      const value = clean(input.code);
      if (op === 'workshops') {
        const match = state.sessions.find(
          (s) =>
            active(s, undefined, true) &&
            equal(value.toUpperCase(), workshopCode(s)),
        );
        if (!match) return fail('Code incorrect ou session fermée.', 401);
        attempts.delete(ip);
        const response = login(workshopToken(match), 'tatwin-ateliers');
        const docs = auth(state, req.cookies.get(cookie)?.value);
        if (docs && docs !== 'admin' && docs.id !== match.id)
          response.cookies.delete(cookie);
        return response;
      }
      const s = state.sessions.find(
        (s) =>
          active(s) &&
          (!id || s.id === id) &&
          equal(value.toUpperCase(), s.code),
      );
      if (input.admin ? await verifyPassword(state, input.code) : s) {
        attempts.delete(ip);
        const response = login(
          input.admin
            ? sign('admin', state.admin_hash || '')
            : sign(s!.id, s!.code),
        );
        if (req.cookies.get('tatwin-ateliers')?.value.split('.')[0] !== s?.id)
          response.cookies.delete('tatwin-ateliers');
        return response;
      }
      return fail('Code incorrect ou accès fermé.', 401);
    }
    if (auth(state, req.cookies.get(cookie)?.value) !== 'admin')
      return fail('Connexion formateur requise.', 401);
    if (op === 'discardParts') {
      const keys = chunkKeys(String(input.upload), Number(input.size));
      if (!keys.length) return fail('Import incorrect.');
      await Promise.allSettled(keys.map(remove));
      return NextResponse.json({ ok: true }, { headers });
    }
    if (Number(input.rev) !== state.rev)
      return fail('La bibliothèque a changé. Rechargez la page.', 409);
    if (op === 'password') {
      if (!(await verifyPassword(state, input.current)))
        return fail('Mot de passe actuel incorrect.', 403);
      const next = input.next;
      if (
        typeof next !== 'string' ||
        next.trim().length < 12 ||
        next.length > 128 ||
        next !== input.confirmation ||
        next === input.current
      )
        return fail(
          'Choisissez un nouveau mot de passe de 12 à 128 caractères et confirmez-le.',
        );
      state.admin_hash = await hashPassword(next);
      if (!(await save(state)))
        return fail('Rechargez la page avant de continuer.', 409);
      return login(sign('admin', state.admin_hash));
    }
    const owner = clean(input.scope);
    if (owner && !state.sessions.some((s) => s.id === owner))
      return fail('Session introuvable.');
    const pool = space(state.nodes, owner);
    const node = pool.find((n) => n.id === id);
    const session = state.sessions.find((s) => s.id === id);
    const old: string[] = [];
    let added = '';
    if (op === 'session') {
      const d = input.data as Session;
      const kind = d.kind === 'inter' ? 'inter' : 'intra';
      if (kind === 'intra' && !clean(d.company))
        return fail('Indiquez le nom de l’entreprise.');
      const key = session?.id || randomUUID();
      const today = parisDay();
      const separate = !!d.separate;
      const resourcesEnabled = !separate || d.resourcesEnabled !== false;
      const workshopsEnabled = !separate || d.workshopsEnabled !== false;
      if (d.open && !resourcesEnabled && !workshopsEnabled)
        return fail('Activez au moins un espace ou fermez la session.');
      const begin = clean(d.from) || today;
      const until = clean(d.until) || lastDay(begin);
      const workshopFrom = separate ? clean(d.workshopFrom) || begin : begin;
      const workshopUntil = separate
        ? clean(d.workshopUntil) || lastDay(workshopFrom)
        : until;
      for (const [start, end] of [
        [begin, until],
        [workshopFrom, workshopUntil],
      ]) {
        if (!validDay(start) || !validDay(end) || end < start)
          return fail(
            'Vérifiez les dates. La fin doit être égale ou postérieure au début.',
          );
      }
      const selected = input.reset
        ? code()
        : clean(d.workshopCode).toUpperCase() || code();
      const participant = input.reset
        ? code()
        : clean(d.code).toUpperCase() || code();
      const used = state.sessions
        .filter((x) => x.id !== id)
        .flatMap((x) => [x.code, workshopCode(x)]);
      if (
        selected === participant ||
        [selected, participant].some(
          (c) => !/^[A-Z0-9]{6,16}$/.test(c) || used.includes(c),
        ) ||
        selected === session?.code ||
        participant === (session && workshopCode(session))
      )
        return fail(
          'Utilisez deux codes distincts et disponibles de 6 à 16 lettres ou chiffres.',
        );
      const s: Session = {
        workshopCode: selected,
        kind,
        id: key,
        code: participant,
        company:
          kind === 'inter' &&
          (!clean(d.company) ||
            clean(d.company) === interLabel(session?.from || '') ||
            clean(d.company) === 'Inter-entreprises · ' + key.slice(0, 6))
            ? interLabel(begin)
            : clean(d.company),
        site: clean(d.site),
        provider: clean(d.provider),
        count: clean(d.count),
        title: clean(d.title),
        from: begin,
        separate,
        resourcesEnabled,
        workshopsEnabled,
        workshopFrom,
        workshopUntil,
        until,
        open: !!d.open,
        downloads: !!d.downloads,
        grants: [],
        guidedEco: d.guidedEco === true,
        workshops: [...availableWorkshops].filter((w) =>
          d.workshops.includes(w),
        ),
      };
      if (session) Object.assign(session, s);
      else state.sessions.unshift(s);
    } else if (op === 'erase' && session) {
      const archived = space(state.nodes, session.id);
      if (archived.length) {
        const archive = randomUUID();
        state.nodes.push({
          id: archive,
          name: 'Archive · ' + session.company + ' · ' + archive.slice(0, 6),
          parent: '',
          private: true,
        });
        for (const n of archived) {
          delete n.owner;
          if (!n.parent) n.parent = archive;
        }
      }
      state.sessions = state.sessions.filter((s) => s !== session);
    } else if (op === 'galleryOrder') {
      const target = state.sessions.find((s) => s.id === owner);
      if (!target) return fail('Session introuvable.');
      const visible = view(state, target).nodes;
      const parent = clean(input.parent);
      if (parent && !visible.some((n) => n.id === parent && !n.blob))
        return fail('Dossier introuvable.');
      const validIds = new Set(
        galleryFiles(visible, target, parent).map((n) => n.id),
      );
      const ids = input.ids;
      if (
        !Array.isArray(ids) ||
        ids.length !== validIds.size ||
        !ids.every((id) => validIds.delete(id))
      )
        return fail('Les cartes ont changé. Rechargez la page.', 409);
      const moved = new Set(ids);
      target.galleryOrder = [
        ...ids,
        ...(target.galleryOrder || []).filter((id) => !moved.has(id)),
      ];
    } else if (op === 'copy') {
      const parent = clean(input.parent);
      if (parent && !pool.some((n) => n.id === parent && !n.blob))
        return fail('Dossier introuvable.');
      if (!copyTree(state.nodes, input.source, owner, parent, randomUUID))
        return fail('Élément privé, introuvable ou déjà présent.');
    } else if (op === 'delete' && node) {
      const ids = branch(pool, node.id);
      for (const n of state.nodes)
        if (ids.has(n.id) && n.blob) old.push(n.blob);
      state.nodes = state.nodes.filter((n) => !ids.has(n.id));
      for (const s of state.sessions)
        s.grants = s.grants.filter((id) => !ids.has(id));
    } else if (op === 'move' && node?.blob) {
      const parent = clean(input.parent);
      if (
        typeof input.parent !== 'string' ||
        (parent && !pool.some((n) => n.id === parent && !n.blob))
      )
        return fail('Dossier introuvable.');
      if (
        pool.some(
          (n) =>
            n.id !== node.id && n.parent === parent && n.name === node.name,
        )
      )
        return fail('Un fichier du même nom existe déjà dans ce dossier.');
      const visible = shared(pool);
      if (
        !visible.includes(node) &&
        (!parent || visible.some((n) => n.id === parent))
      )
        node.private = true;
      node.parent = parent;
    } else if (op === 'edit' || op === 'folder' || op === 'upload') {
      let parent = clean(input.parent);
      if (parent && !pool.some((n) => n.id === parent && !n.blob))
        return fail('Dossier introuvable.');
      if (id && (!node || branch(pool, id).has(parent)))
        return fail('Déplacement impossible.');
      const file = input.file;
      const split = op === 'upload' && !!input.upload;
      const fileSize = split ? Number(input.size) : file?.size;
      if (op === 'upload') {
        if (!Number.isSafeInteger(fileSize) || !fileSize || fileSize < 0)
          return fail('Fichier vide ou taille incorrecte.');
        if (fileSize > maxFileSize)
          return fail('Ce fichier dépasse la limite de 50 Mo.');
        if (usage(state.nodes.filter((n) => n.id !== id)) + fileSize > quota)
          return fail('Espace insuffisant dans la bibliothèque (1 Go).');
        if (!split && !(file instanceof File)) return fail('Fichier manquant.');
      }
      const parts =
        op === 'upload'
          ? String(input.path || file?.name || '').split('/')
          : [op === 'edit' && node?.blob ? node.name : input.name];
      const name = clean(parts.pop());
      if (
        !valid(name) ||
        parts.length > 30 ||
        parts.some((p) => !valid(clean(p)))
      )
        return fail('Nom incorrect.');
      for (const part of parts) {
        let dir = space(state.nodes, owner).find(
          (n) => n.parent === parent && n.name === clean(part),
        );
        if (dir?.blob) return fail('Nom déjà pris.');
        if (!dir) {
          dir = { owner, id: randomUUID(), name: clean(part), parent };
          state.nodes.push(dir);
        }
        parent = dir.id;
      }
      if (
        space(state.nodes, owner).some(
          (n) => n.parent === parent && n.name === name && n.id !== id,
        )
      )
        return fail('Ce nom existe déjà. Utilisez Remplacer.');
      if (op === 'upload') {
        if ((node && !node.blob) || !allowedDocument.test(name))
          return fail('Format non pris en charge.');
        let bytes: ArrayBuffer;
        if (split) {
          const keys = chunkKeys(String(input.upload), fileSize);
          if (!keys.length) return fail('Import incorrect.');
          if (input.index !== undefined) {
            const index = Number(input.index);
            if (
              !Number.isInteger(index) ||
              !keys[index] ||
              !(file instanceof File) ||
              file.size !== Math.min(chunkSize, fileSize - index * chunkSize)
            )
              return fail('Envoi incomplet.');
            if (
              index === 0 &&
              /\.pdf$/i.test(name) &&
              (await file.slice(0, 5).text()) !== '%PDF-'
            )
              return fail('PDF invalide.');
            await put(keys[index], await file.arrayBuffer());
            return NextResponse.json({ ok: true }, { headers });
          }
          bytes = new ArrayBuffer(fileSize);
          const output = new Uint8Array(bytes);
          try {
            for (const [i, key] of keys.entries()) {
              const part = await new Response(await content(key)).arrayBuffer();
              if (
                part.byteLength !==
                Math.min(chunkSize, fileSize - i * chunkSize)
              )
                return fail('Import incomplet. Relancez l’import.');
              output.set(new Uint8Array(part), i * chunkSize);
            }
          } finally {
            await Promise.allSettled(keys.map(remove));
          }
        } else bytes = await file.arrayBuffer();
        if (
          /\.pdf$/i.test(name) &&
          Buffer.from(bytes).toString('ascii', 0, 5) !== '%PDF-'
        )
          return fail('PDF invalide.');
        added = randomUUID();
        await put(added, bytes);
        if (node?.blob) old.push(node.blob);
        const data = { name, parent, blob: added, size: fileSize };
        if (node) Object.assign(node, data);
        else state.nodes.push({ ...data, owner, id: randomUUID() });
      } else if (op === 'edit' && node) {
        if (node.blob && 'displayName' in input) {
          const label = clean(input.displayName);
          if (label) node.displayName = label;
          else delete node.displayName;
        }
        Object.assign(node, { name, parent, private: !!input.private });
      } else if (op === 'folder')
        state.nodes.push({ name, parent, owner, id: randomUUID() });
      else return fail('Sélection invalide.');
    } else return fail('Commande inconnue.');
    if (!(await save(state))) {
      if (added) await remove(added);
      return fail('Rechargez la page avant de continuer.', 409);
    }
    await Promise.all(
      [...new Set(old)]
        .filter((id) => !state.nodes.some((n) => n.blob === id))
        .map((id) => remove(id)),
    );
    return json(state);
  } catch {
    return fail(
      'Opération impossible. Rechargez la page pour vérifier le stockage.',
      503,
    );
  }
}
