// Besøger alle links i kilderne. Afslutter med fejl, hvis et link er dødt.
import {readFileSync, appendFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';

const src = name => readFileSync(new URL('src/' + name, import.meta.url), 'utf8');

export function collect() {
  const links = new Map();
  const add = (url, sted, type) => {
    const key = type === 'repo' ? 'repo ' + url : url;
    if (!links.has(key)) links.set(key, {url, type, steder: []});
    links.get(key).steder.push(sted);
  };
  for (const k of JSON.parse(src('data/kilder.json'))) add(k.url, 'Kilder', 'side');
  const guides = vm.runInNewContext(src('data/objektguider.js') + src('data/nyheder.js') + '\n;({objectGuides,news})', {}, {timeout: 2000});
  for (const [motiv, liste] of Object.entries(guides.objectGuides)) for (const g of liste) add(g[1], 'Trin · ' + motiv, g[1].includes('youtube.com/watch') ? 'video' : 'side');
  for (const b of guides.news) for (const [navn, url] of b.kilder) add(url, 'Nyt · build ' + b.build + ' · ' + navn, url.includes('youtube.com/watch') ? 'video' : 'side');
  const packs = vm.runInNewContext(src('data/tilfoejelser.js') + '\npacks', {}, {timeout: 2000});
  for (const p of packs) {
    add(p.site, p.title, 'side');
    add(p.repo, p.title, 'repo');
    for (const [, url] of p.refs) add(url, p.title, 'side');
    for (const [, url] of p.videos) add(url, p.title, 'video');
  }
  return [...links.values()];
}

// PixInsight henter updates.xri i installationsadressen. YouTube svarer altid 200 på selve siden, så videoer slås op via oEmbed.
export function target({url, type}) {
  if (type === 'repo') return url.endsWith('.xri') ? url : url.replace(/\/*$/, '/') + 'updates.xri';
  if (type === 'video') return 'https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(url);
  return url;
}

export async function check(link, {fetcher = fetch, wait = 3000} = {}) {
  const til = target(link);
  let svar;
  for (let forsoeg = 0; forsoeg < 3; forsoeg++) {
    if (forsoeg) await new Promise(r => setTimeout(r, wait * forsoeg));
    try {
      const res = await fetcher(til, {redirect: 'follow', signal: AbortSignal.timeout(20000),
        headers: {'user-agent': 'Mozilla/5.0 (compatible; PixGuide-linktjek)', accept: '*/*'}});
      const indhold = link.type === 'repo' && res.ok ? await res.text() : (await res.body?.cancel(), '');
      if (res.ok) {
        if (link.type === 'repo' && !/<xri[\s>]/i.test(indhold)) return {...link, status: 'dødt', detalje: 'updates.xri er ikke en PixInsight-pakkeliste'};
        const flyttet = res.redirected && res.url && normal(res.url) !== normal(til);
        return {...link, status: flyttet ? 'flyttet' : 'ok', detalje: flyttet ? 'til ' + res.url : ''};
      }
      if (res.status === 404 || res.status === 410 || (link.type === 'video' && res.status === 400))
        return {...link, status: 'dødt', detalje: 'HTTP ' + res.status};
      svar = {...link, status: 'usikkert', detalje: 'HTTP ' + res.status};
      if (res.status < 500 && res.status !== 429) return svar;
    } catch (fejl) {
      const kode = fejl.cause?.code || fejl.name;
      svar = {...link, status: kode === 'ENOTFOUND' ? 'dødt' : 'usikkert', detalje: kode};
    }
  }
  return svar;
}

const normal = url => url.replace(/^http:/, 'https:').replace('://www.', '://').replace(/[?#].*$/, '').replace(/\/+$/, '');

async function main() {
  const links = collect(), svar = [];
  const koe = [...links];
  await Promise.all(Array.from({length: 6}, async () => {
    for (let l; (l = koe.shift());) svar.push(await check(l));
  }));
  const af = status => svar.filter(s => s.status === status);
  const afsnit = (titel, liste) => liste.length ? '\n## ' + titel + '\n\n' + liste.map(s =>
    '- ' + s.steder.join(', ') + ' (' + s.type + '): ' + s.url + ' – ' + s.detalje).join('\n') + '\n' : '';
  const rapport = '# Linktjek\n\n' + svar.length + ' links: ' + af('ok').length + ' virker, ' + af('dødt').length + ' døde, '
    + af('flyttet').length + ' flyttede, ' + af('usikkert').length + ' kunne ikke afgøres.\n'
    + afsnit('Døde – skal rettes', af('dødt')) + afsnit('Flyttede – bør opdateres', af('flyttet'))
    + afsnit('Kunne ikke afgøres – åbn dem selv', af('usikkert'));
  console.log(rapport);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, rapport);
  if (af('dødt').length) process.exitCode = 1;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await main();
