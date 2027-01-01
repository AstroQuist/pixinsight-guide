// Samler kildefilerne i src/ til den færdige app i dist/.
import {readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const text = name => readFileSync(new URL('src/' + name, import.meta.url), 'utf8');
const json = name => JSON.parse(text('data/' + name));
const literal = value => JSON.stringify(value).replaceAll('<', '\\u003c');
// Funktionen som erstatning forhindrer, at $-tegn i koden tolkes af replace.
const insert = (target, mark, value) => {
  if (target.split(mark).length !== 2) throw new Error(mark + ' skal findes præcis én gang');
  return target.replace(mark, () => value);
};

const katalog = json('katalog.json');
const data = [
  katalog.map(k => [k.type, k.emne, k.navn, k.beskrivelse, k.raad]),
  json('guider.json').map(g => [g.titel, g.trin.map(t => [t.titel, t.tekst])]),
  json('kilder.json').map(k => [k.navn, k.url]),
];

// Rækkefølgen er vigtig: filerne deler ét fælles script.
let script = 'const [data,guides,refs]=' + literal(data) + ';\n'
  + 'const favIds=' + literal(katalog.map(k => k.id)) + ',oldOrder=' + literal(json('favoritter-1.0.0.json')) + ',menus=' + literal(katalog.map(k => k.menu || '')) + ';\n' + [
  'js/1-grundlag.js',
  'js/1a-soegning.js',
  'js/1b-opslag.js',
  'data/objektguider.js',
  'data/forloeb.js',
  'js/2-trin-for-trin.js',
  'js/3-foer-efter-eksempler.js',
  'js/4-foer-efter.js',
  'data/tilfoejelser.js',
  'js/5-tilfoejelser.js',
  'data/nyheder.js',
  'js/5a-nyt.js',
  'js/6-visning.js',
].map(text).join('');
const banner = 'data:image/webp;base64,' + readFileSync(new URL('src/filer/banner.webp', import.meta.url)).toString('base64');
const rosette = readFileSync(new URL('src/filer/rosette.webp', import.meta.url)).toString('base64');
script = insert(script, '{{ROSETTE}}', 'data:image/webp;base64,' + rosette);

const html = insert(insert(insert(text('index.html'), '{{LOGO}}', text('filer/logo.svg').trim()), '{{STYLE}}', insert(text('style.css'), '{{BANNER}}', banner)), '{{SCRIPT}}', script);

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
