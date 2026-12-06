// Static prerender, run after the client and SSR builds (see "build" in package.json).
// Renders every route with React's server renderer (no headless browser) and writes
// dist/<route>/index.html so crawlers that don't run JS get real content.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const { render, routes } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);

// Read the pristine client template once, before anything is written, so every
// route renders against the same clean base regardless of order.
const template = await readFile(path.join(distDir, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>') || !template.includes('</head>')) {
  throw new Error('dist/index.html template is missing <div id="root"></div> or </head>');
}

for (const route of routes) {
  const { head, body } = render(route);
  // Function replacers: render output may contain "$&"-style patterns.
  const html = template
    .replace('</head>', () => `${head}\n</head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);

  const file = route === '/' ? path.join(distDir, 'index.html') : path.join(distDir, route, 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
  console.log(`prerendered ${route} -> ${path.relative(root, file)}`);
}

await rm(ssrDir, { recursive: true, force: true });
