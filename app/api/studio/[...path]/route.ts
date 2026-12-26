import type { NextRequest } from 'next/server';
import { studioAdmin, forbidden, privateHeaders } from '@/lib/studio/access';
import { equal } from '@/lib/portal/auth';
import { handleEditor, handleMCP } from '@/lib/studio/engine.mjs';
import { catalog, manage } from '@/lib/studio/catalog.mjs';
import { validId } from '@/lib/studio/storage.mjs';

async function serve(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const path = '/' + (await params).path.join('/');
  const send = (body: unknown, status = 200) =>
    Response.json(body, { headers: privateHeaders, status });
  if (path === '/mcp') {
    const secret = process.env.STUDIO_MCP_SECRET;
    if (
      req.method !== 'POST' ||
      !secret ||
      secret.length < 32 ||
      !equal(req.headers.get('authorization') || '', 'Bearer ' + secret)
    )
      return forbidden();
    return handleMCP(req);
  }
  if (!(await studioAdmin())) return forbidden();
  if (
    req.method !== 'GET' &&
    (req.headers.get('origin') !==
      req.nextUrl.protocol + '//' + req.headers.get('host') ||
      req.headers.get('x-tatwin') !== '1')
  )
    return forbidden();
  try {
    if (path === '/films') {
      if (req.method === 'GET') return send(await catalog());
      if (req.method !== 'POST')
        return send({ error: 'Méthode non autorisée' }, 405);
      const result = await manage(await req.json());
      return result
        ? send(result)
        : send(
            {
              error:
                'Film modifié ailleurs. Actualise la galerie avant de réessayer.',
            },
            409,
          );
    }
    const key = req.nextUrl.searchParams.get('film') ?? 'main';
    if (key !== 'main' && !validId(key))
      return send({ error: 'Identifiant incorrect' }, 400);
    if (
      path !== '/project' &&
      !/^\/bd(?:\/(?:films|images)\/[a-f0-9-]{36})?$/.test(path)
    )
      return send({ error: 'Introuvable' }, 404);
    const response = await handleEditor(req, path, key);
    for (const [k, v] of Object.entries(privateHeaders))
      response.headers.set(k, v);
    return response;
  } catch {
    return send(
      {
        error:
          'Impossible de traiter cette demande. Vérifie le film et son stockage.',
      },
      400,
    );
  }
}
export { serve as GET, serve as PUT, serve as POST };
