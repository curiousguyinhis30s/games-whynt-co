import fs from 'node:fs';
import path from 'node:path';

const root = '/home/antigravity/games-whynt-co';
const outDist = path.join(root, 'dist', 'whynt-games-standalone.html');

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

const scripts = [
  'art.js',
  'api.js',
  'storage.js',
  'audio.js',
  'online.js',
  'games-canvas.js',
  'games-worlds.js',
  'games-board.js',
  'app.js'
];
const inlinedJs = scripts
  .map((f) => `/* === ${f} === */\n` + fs.readFileSync(path.join(root, f), 'utf8'))
  .join('\n\n');

html = html.replace(
  /<link rel="stylesheet" href="styles\.css(?:\?[^"]*)?" \/>/,
  `<style>\n${css}\n</style>`
);

html = html.replace(
  /\s*<script src="art\.js(?:\?[^"]*)?"><\/script>\s*<script src="api\.js(?:\?[^"]*)?"><\/script>\s*<script src="storage\.js(?:\?[^"]*)?"><\/script>\s*<script src="audio\.js(?:\?[^"]*)?"><\/script>\s*<script src="online\.js(?:\?[^"]*)?"><\/script>\s*<script src="games-canvas\.js(?:\?[^"]*)?"><\/script>\s*<script src="games-worlds\.js(?:\?[^"]*)?"><\/script>\s*<script src="games-board\.js(?:\?[^"]*)?"><\/script>\s*<script src="app\.js(?:\?[^"]*)?"><\/script>/,
  `\n  <script>\n${inlinedJs}\n  </script>`
);

fs.mkdirSync(path.dirname(outDist), { recursive: true });
fs.writeFileSync(outDist, html, 'utf8');
console.log(`Built standalone bundle: ${outDist} (${(html.length / 1024).toFixed(1)} KB)`);
