// Samler kildefilerne i src/ til den færdige app i dist/.
import {readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {build, transform} from 'esbuild';

const text = name => readFileSync(new URL('src/' + name, import.meta.url), 'utf8');
const json = name => JSON.parse(text('data/' + name));
// Funktionen som erstatning forhindrer, at $-tegn i koden tolkes af replace.
const insert = (target, mark, value) => {
  if (target.split(mark).length !== 2) throw new Error(mark + ' skal findes præcis én gang');
  return target.replace(mark, () => value);
};

const katalog = json('katalog.json');
// Modulerne i src/js samles til ét script, så appen stadig er én fil uden afhængigheder.
const bundle = await build({entryPoints: [fileURLToPath(new URL('src/js/main.js', import.meta.url))], bundle: true, write: false, minify: true, format: 'iife', target: 'es2022', charset: 'utf8', loader: {'.webp': 'dataurl'}, legalComments: 'none'});
const script = '\n' + bundle.outputFiles[0].text.trim().replaceAll('</script', '<\\/script') + '\n';
const banner = 'data:image/webp;base64,' + readFileSync(new URL('src/filer/banner.webp', import.meta.url)).toString('base64');
const style = (await transform(insert(text('style.css'), '{{BANNER}}', banner), {loader: 'css', minify: true, charset: 'utf8'})).code;

let html = text('index.html');
for (const [mark, value] of [['{{LOGO}}', text('filer/logo.svg').trim()], ['{{STYLE}}', style], ['{{SCRIPTHASH}}', 'sha256-' + createHash('sha256').update(script).digest('base64')], ['{{SCRIPT}}', script]]) html = insert(html, mark, value);

const dist = new URL('dist/', import.meta.url);
rmSync(dist, {recursive: true, force: true});
mkdirSync(dist);
writeFileSync(new URL('index.html', dist), html);
// Cacheversionen følger indholdet, så den aldrig skal rettes i hånden.
const hash = createHash('sha256').update(html);
for (const name of ['app.webmanifest', '192.png', '512.png', 'maskable.png', 'apple-touch.png', 'favicon.svg', 'deling.png']) {
  const from = new URL('src/filer/' + name, import.meta.url);
  hash.update(readFileSync(from));
  copyFileSync(from, new URL(name, dist));
}
writeFileSync(new URL('sw.js', dist), insert(text('sw.js'), '{{VERSION}}', hash.digest('hex').slice(0, 12)));
console.log('dist/ er bygget:', katalog.length, 'opslag,', Math.round(html.length / 1024), 'KB');
