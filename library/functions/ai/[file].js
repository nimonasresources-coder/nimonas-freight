// Serves the Book AI script and stylesheet (same origin, so the site's CSP allows them).
import { AI_JS, AI_CSS } from '../../src/ai/assets.gen.mjs';

export function onRequestGet({ params, request }) {
  const cache = new URL(request.url).searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'public, max-age=300';
  if (params.file === 'book-ai.js') return new Response(AI_JS, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': cache } });
  if (params.file === 'book-ai.css') return new Response(AI_CSS, { headers: { 'content-type': 'text/css; charset=utf-8', 'cache-control': cache } });
  return new Response('Not found', { status: 404 });
}
