import { readFile, writeFile, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = path.join(root, 'dist');
const index = await readFile(path.join(dist, 'index.html'), 'utf8');
const jsTag = index.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/);
const cssTag = index.match(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/);
if (!jsTag || !cssTag) throw new Error('Standalone build requires a Vite script and stylesheet.');

const cssPath = path.resolve(dist, cssTag[1]);
let css = await readFile(cssPath, 'utf8');
const fontUrls = [...css.matchAll(/url\((['"]?)([^)'"]+\.(woff2?|ttf))\1\)/g)];
for (const [original, , url, extension] of fontUrls) {
  const bytes = await readFile(path.resolve(path.dirname(cssPath), url));
  css = css.replace(original, () => 'url(data:font/' + extension + ';base64,' + bytes.toString('base64') + ')');
}
const js = await readFile(path.resolve(dist, jsTag[1]), 'utf8');
const page = index
  .replace(cssTag[0], () => '<style>' + css + '</style>')
  .replace(jsTag[0], () => '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>');
const file = path.join(root, 'CoCoOp.html');
const temporary = file + '.' + process.pid + '.tmp';
await writeFile(temporary, page);
await rename(temporary, file);
console.log('CoCoOp.html built from ' + jsTag[1] + ' and ' + cssTag[1]);
