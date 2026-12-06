// Build-time prerender entry. Bundled by `vite build --ssr` and consumed by
// scripts/prerender.mjs. Never shipped to the browser.
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { HelmetProvider } from 'react-helmet-async';
import { AppLayout } from './App';
import { JUICE_PRODUCTS } from './data/mockData';

// Derive prerender routes from data so every live product page ships as
// static HTML — non-JS crawlers (GPTBot, ClaudeBot, PerplexityBot, CCBot)
// and the host get real content, never an empty SPA shell.
// Coming-soon items have no detail page, so they are excluded.
export const routes: string[] = [
  '/',
  '/products',
  ...JUICE_PRODUCTS.filter((p) => !p.isComingSoon).map((p) => `/products/${p.id}`),
  '/story',
  '/contact',
];

// React 19 hoists <title>/<meta>/<link>/<script> rendered by <Helmet> out of the
// tree, so renderToString emits them first, followed by the app markup (which
// always starts with the layout's root <div>). Split on that boundary.
export function render(url: string): { head: string; body: string } {
  const html = renderToString(
    <HelmetProvider>
      <StaticRouter location={url}>
        <AppLayout />
      </StaticRouter>
    </HelmetProvider>,
  );
  const split = html.indexOf('<div');
  if (split === -1) throw new Error(`Prerender of ${url} produced no app markup`);
  return { head: html.slice(0, split), body: html.slice(split) };
}
