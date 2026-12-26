import { readFile } from 'node:fs/promises';
import { studioAdmin, forbidden, privateHeaders } from '@/lib/studio/access';
const files: Record<string, string> = {
  bd: 'bd.html',
  classique: 'index.html',
  'studio.css': 'studio.css',
  'bd.css': 'bd.css',
  'guide.css': 'guide.css',
  'light.css': 'light.css',
  'guide.js': 'guide.js',
  'studio.js': 'studio.js',
  'bd.js': 'bd.js',
  'render.js': 'render.js',
  'export.js': 'export.js',
  'mp4-muxer.mjs': 'mp4-muxer.mjs',
  'malik.aac': 'malik.aac',
  'nav.js': 'nav.js',
};
const types: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  mjs: 'text/javascript',
  css: 'text/css',
  aac: 'audio/aac',
  webp: 'image/webp',
};
export async function GET(
  req: Request,
  { params }: { params: Promise<{ file: string[] }> },
) {
  if (!(await studioAdmin())) return forbidden();
  const name = (await params).file.join('/');
  const file = Object.hasOwn(files, name)
    ? files[name]
    : /^assets\/[a-z0-9-]+\.webp$/.test(name)
      ? name
      : null;
  if (!file) return new Response(null, { status: 404 });
  try {
    const bytes = await readFile(process.cwd() + '/lib/studio/ui/' + file);
    return new Response(new Uint8Array(bytes), {
      headers: {
        ...privateHeaders,
        'Content-Type': types[file.split('.').pop()!],
        'Content-Security-Policy':
          "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; base-uri 'none'; frame-ancestors 'none'; object-src 'none'",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
