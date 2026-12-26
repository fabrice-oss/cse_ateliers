// Adaptateur pour le point d’entrée MCP existant. À installer uniquement
// dans le service privé, après la migration et la validation des films.
export async function relayStudio(req, env) {
  if (new URL(req.url).pathname !== '/mcp' || req.method !== 'POST')
    return new Response(null, { status: 404 });
  if (!env.STUDIO_MCP_SECRET || env.STUDIO_MCP_SECRET.length < 32)
    return new Response(null, { status: 503 });
  const upstream = await fetch(
    'https://ateliers-cse.tatwin.fr/api/studio/mcp',
    {
      redirect: 'error',
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: 'Bearer ' + env.STUDIO_MCP_SECRET,
      },
      body: await req.arrayBuffer(),
    },
  );
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      'cache-control': 'no-store',
      'content-type': 'application/json',
    },
  });
}
