// Åbner den byggede app og bruger den som en besøgende. Kør node build.mjs først.
// BROWSER=webkit kører de samme test i Safaris motor.
import {createServer} from 'node:http';
import {readFileSync, mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {chromium, webkit} from 'playwright-core';

const mime = {html: 'text/html', js: 'text/javascript', png: 'image/png', svg: 'image/svg+xml', webmanifest: 'application/manifest+json'};
const server = createServer((req, res) => {
  const name = new URL(req.url, 'http://x').pathname.slice(1) || 'index.html';
  try {
    if (!/^[\w.-]+$/.test(name)) throw 0;
    const body = readFileSync(new URL('dist/' + name, import.meta.url));
    res.writeHead(200, {'content-type': mime[name.split('.').pop()] || 'application/octet-stream'}).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = 'http://127.0.0.1:' + server.address().port + '/';
const axe = readFileSync(new URL('node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const safari = process.env.BROWSER === 'webkit';
const browser = safari ? await webkit.launch() : await chromium.launch(process.env.CHROME ? {executablePath: process.env.CHROME} : {channel: 'chrome'});
const shots = process.env.BILLEDER;
if (shots) mkdirSync(shots, {recursive: true});

const errors = [];
async function open(size = {width: 1280, height: 900}, hash = '', before) {
  const context = await browser.newContext({viewport: size, ...(safari ? {} : {permissions: ['clipboard-read', 'clipboard-write']})});
  if (before) await context.addInitScript(before);
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(url + hash);
  return page;
}
const mobile = {width: 390, height: 844};
const names = page => page.$$eval('section .name', e => e.map(x => x.textContent));
const nav = (page, hash) => page.click(`:is(#nav,#tabs) [data-view=${hash}]`);
const dialogOpen = page => page.$eval('dialog', d => d.open);
const at = (page, hash) => page.waitForFunction(h => location.hash === h, hash);
const tests = {};

tests['tilbageknap, genindlæsning og delte links'] = async () => {
  const page = await open();
  await nav(page, 'trin'); await at(page, '#trin'); await nav(page, 'guider'); await at(page, '#guider');
  await nav(page, 'tilfoejelser'); await at(page, '#tilfoejelser');
  await page.goBack(); await page.waitForSelector('#nav .on[data-view=trin]');
  await page.reload(); assert.equal(await page.textContent('#tabs [aria-current]'), 'Guider');
  await page.goBack(); await page.goBack(); await page.waitForSelector('#nav .on[data-view=katalog]');
  for (const [hash, on] of [['#visuel', 'visuel'], ['#tilfoejelser', 'tilfoejelser'], ['#trin', 'trin'], ['#favoritter', 'katalog'], ['#guider', 'trin']]) {
    const direct = await open(undefined, hash);
    assert.equal(await direct.$eval('#nav .on', b => b.dataset.view), on, hash);
    await direct.context().close();
  }
  const step = await open(undefined, '#trin/galakse-osc/straek');
  assert.match(await step.textContent('.work h2'), /Stræk/); await at(step, '#trin/galakse-osc');
  const wrong = await open(undefined, '#findes-ikke'); assert.match(await wrong.textContent('#note'), /passer ikke/);
  const item = await open(undefined, '#vaerktoej/pixelmath');
  assert.equal(await item.textContent('#itemName'), 'PixelMath');
  await item.click('#close'); await at(item, '#katalog');
  const example = await open(undefined, '#visuel/scnr');
  assert.match(await example.textContent('#explain h2'), /grønstik/);
  const pack = await open(undefined, '#tilfoejelser/ez');
  assert.equal(await pack.$$eval('.pack', e => e.length), 1);
  await open(undefined, '#findes/%E0ikke');
};

tests['opslagsvindue: åbn, relaterede, luk og bevar plads'] = async () => {
  const page = await open();
  await page.locator('[data-i="100"]').scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  await page.locator('[data-i="100"]').click();
  await page.waitForSelector('dialog[open]');
  assert((await page.$$('#itemRelated button')).length > 0);
  await page.click('#itemRelated button'); await page.waitForTimeout(100);
  await page.click('#itemRelated button'); await page.waitForTimeout(100);
  await page.click('#close'); await page.waitForFunction(() => !document.querySelector('dialog').open && !location.hash.includes('vaerktoej'));
  assert(Math.abs(await page.evaluate(() => scrollY) - y) < 5, 'listen er rullet');
  for (const close of [() => page.mouse.click(5, 450), () => page.keyboard.press('Escape'), () => page.goBack()]) {
    await page.locator('[data-i="100"]').click(); await page.waitForSelector('dialog[open]');
    await close(); await page.waitForFunction(() => !document.querySelector('dialog').open && !location.hash.includes('vaerktoej'));
  }
  assert.equal(await page.evaluate(() => document.activeElement.dataset.i), '100');
  await page.locator('[data-i="100"]').click(); await page.waitForSelector('dialog[open]');
  await page.click('#shareItem');
  if (!safari) assert.match(await page.evaluate(() => navigator.clipboard.readText()), /#vaerktoej\//);
};

tests['søgning'] = async () => {
  const page = await open();
  const find = async q => { await page.fill('.search input', q); return names(page); };
  assert.equal((await find('dbe'))[0], 'DynamicBackgroundExtraction · DBE');
  assert.equal((await find('PixelMath'))[0], 'PixelMath');
  assert.deepEqual(await find('straek'), await find('stræk'));
  for (const q of ['sharpen', 'narrowband', 'støj', 'smalbånd']) assert((await find(q)).length > 3, q);
  assert.equal(await page.$eval('section .kind b', e => e.textContent), 'Proces');
  assert((await find('gradeint')).length > 3);
  assert.match(await page.textContent('#note'), /gradient/);
  assert((await find('DBE stjerner')).length > 0);
  await find('EZ'); assert.match(await page.textContent('.hits'), /EZ Processing Suite/);
  await page.click('.hits button'); await at(page, '#tilfoejelser/ez');
  await page.goBack(); await page.waitForSelector('.hits');
  assert.equal(await page.inputValue('.search input'), 'EZ');
  assert.equal((await find('xqzwvk')).length, 0);
  // Hele appen: vejledninger, trin, nyheder, eksempler og guider
  const headings = async q => { await find(q); return page.$$eval('.hits > h2', e => e.map(x => x.firstChild.data.trim())); };
  assert((await headings('sombrero')).includes('Vejledninger')); assert((await headings('veil nebula')).includes('Vejledninger'));
  for (const g of ['Trin for trin', 'Nyt i PixInsight']) assert((await headings('støj')).includes(g), g);
  assert((await headings('grønstik')).includes('Før og efter')); assert((await headings('seestar')).includes('Guider'));
  await find('luminansen på farverne'); await page.click('.hits button'); await page.waitForSelector('.work');
  assert.match(await page.textContent('.work h2'), /luminansen/); await page.goBack(); await page.waitForSelector('.hits');
  await find('');
  await page.click('[data-type=Script]');
  assert((await page.$$eval('section .kind b', e => new Set(e.map(x => x.textContent)).size)) === 1);
};

tests['favoritter: gamle numre, fokus og flytning'] = async () => {
  const page = await open(undefined, '#favoritter', () => { if (!localStorage.pixguideFavoritter) localStorage.pixguide = '[5,48,150]'; });
  assert.deepEqual(await names(page), ['Readout', 'DynamicBackgroundExtraction · DBE', 'Workspaces']);
  await page.focus('[data-f="48"]'); await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => PixGuide.favIds[document.activeElement.dataset.f]), 'workspaces');
  await nav(page, 'katalog'); await page.locator('[data-f="65"]').focus(); await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.f), '65');
  await nav(page, 'favoritter'); await page.click('#favLink');
  const link = safari ? url + '#hent/readout,dynamicbackgroundextraction,workspaces' : await page.evaluate(() => navigator.clipboard.readText());
  const [file] = await Promise.all([page.waitForEvent('download'), page.click('#favSave')]);
  const other = await open(mobile, link.slice(url.length));
  await other.click('#favYes'); await at(other, '#favoritter');
  assert.equal((await names(other)).length, 3);
  const third = await open(undefined, '#favoritter');
  assert(!await third.isVisible('.search')); assert(await third.isVisible('.empty .main'));
  await third.setInputFiles('#favTools input', await file.path()); await third.waitForSelector('section .name');
  assert.equal((await names(third)).length, 3);
  await third.setInputFiles('#favTools input', {name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"favoritter":["<img>"]}')});
  await third.waitForFunction(() => /ingen favoritter/.test(document.querySelector('#favTools span').textContent));
};

tests['forløb pr. motiv og før/efter'] = async () => {
  const page = await open(undefined, '#trin/planetarisk-hoo');
  assert.equal(await page.inputValue('[data-pick=motiv]'), 'planetarisk');
  assert.equal(await page.inputValue('[data-pick=kamera]'), 'mono');
  await page.click('#forward'); assert.match(await page.textContent('.work small'), /Trin 2/);
  await page.click('.tool'); await page.waitForSelector('dialog[open]'); await page.click('#close');
  await page.waitForFunction(() => location.hash === '#trin/planetarisk-hoo');
  assert.match(await page.textContent('.work small'), /Trin 2/);
  await page.selectOption('[data-pick=kamera]', 'farve');
  assert.equal(await page.evaluate(() => location.hash), '#trin/planetarisk-dual');
  await page.selectOption('[data-pick=motiv]', 'moerk');
  assert.equal(await page.evaluate(() => location.hash), '#trin/moerk-osc');
  assert((await page.$$('.guides a')).length >= 3);
  await page.selectOption('[data-pick=vaerktoej]', 'rc');
  // Begge overblik viser alle trin og kan klikkes
  for (const map of ['#miniMap', '#flowMap']) {
    assert.equal((await page.$$(map + ' [data-step]')).length, await page.$eval('progress', p => p.max), map);
    await page.click(map + ' [data-step]:last-child >> nth=-1');
    assert.match(await page.textContent('.work h2'), /Gem master/);
    await page.click('#mapToggle');
  }
  assert(await page.$('#miniMap'));
  await page.click('.rail button:has-text("skarpere")');
  assert.match(await page.textContent('.work article'), /Betalt modul/);
  await page.reload(); assert.match(await page.textContent('.work article'), /Betalt modul/);
  await page.click('.rail button:has-text("Stræk det")');
  await page.click('.alts button:has-text("Generalized")'); await at(page, '#tilfoejelser/ghs');
  await page.goBack(); await page.waitForSelector('.flow');
  await nav(page, 'visuel'); await page.click('#later'); await page.waitForTimeout(500);
  assert.match(await page.evaluate(() => location.hash), /^#visuel\//);
  assert(await page.$eval('#after', c => { const d = c.getContext('2d').getImageData(400, 300, 40, 40).data; return d.some((v, i) => i % 4 < 3 && v > 20); }), 'billedet er ikke tegnet');
};

tests['tilbage til trinet'] = async () => {
  for (const size of [{width: 1280, height: 900}, mobile]) {
    const page = await open(size, '#trin/galakse-osc');
    await page.evaluate(() => { PixGuide.trail.kort = true; PixGuide.workflow(); });
    await page.click('#flowMap button:has-text("Stræk det")');
    const trin = await page.textContent('.work small'), y = await page.evaluate(() => scrollY);
    const igen = async () => {
      await page.waitForFunction(() => location.hash === '#trin/galakse-osc');
      await page.waitForTimeout(100);
      assert.equal(await page.textContent('.work small'), trin);
      assert(await page.$eval('#backTrin', b => b.hidden));
      assert(await page.evaluate(() => !document.querySelector('dialog').open));
    };
    // Tilføjelse, også efter rul, genindlæsning og endnu et skridt
    await page.click('.alts button:has-text("Generalized")'); await at(page, '#tilfoejelser/ghs');
    assert.match(await page.textContent('#backTrin'), /Tilbage til trin \d+: Stræk det/);
    await page.evaluate(() => scrollTo(0, 400)); await page.waitForTimeout(100);
    assert(await page.$eval('#backTrin', b => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom < innerHeight && document.elementFromPoint(r.left + 20, r.top + 20) === b; }), 'knappen skal blive på skærmen');
    assert(await page.evaluate(() => { const h = document.querySelector('header'), b = document.querySelector('#backTrin').getBoundingClientRect(); return getComputedStyle(h).position !== 'sticky' || h.getBoundingClientRect().bottom <= b.top; }), 'knappen må ikke dække menuen');
    await page.click('#backTrin'); await igen();
    assert(Math.abs(await page.evaluate(() => scrollY) - y) < 300, 'samme sted på siden');
    // Opslag og videre derfra
    await page.click('.tool'); await page.waitForSelector('dialog[open]');
    await page.click('#itemRelated button'); await page.waitForTimeout(150);
    await page.click('#itemBack'); await igen();
    await page.click('.alts button:has-text("Generalized")'); await at(page, '#tilfoejelser/ghs');
    await page.reload(); await page.click('#backTrin'); await igen();
    assert.equal(await page.evaluate(() => { PixGuide.go('tilfoejelser/ghs'); return history.state?.trin?.n; }), 1, 'vejen tilbage skal gemmes straks');
    await page.click('#backTrin'); await igen();
    await page.click('#seeNews'); await at(page, '#nyt'); await page.click('#backTrin'); await igen();
    // Et valg i menuen er ikke et sidespring
    await nav(page, 'katalog'); await page.waitForTimeout(100); assert(await page.$eval('#backTrin', b => b.hidden));
  }
};

tests['flueben følger trinene'] = async () => {
  const page = await open(undefined, '#trin/galakse-osc');
  const state = () => page.evaluate(() => [document.querySelectorAll('#miniMap .done').length, document.querySelector('.work small').textContent.split(' · ')[0]]);
  await page.click('#miniMap [data-step="11"]'); assert.deepEqual(await state(), [0, 'Trin 12 af 14'], 'et klik må ikke give flueben');
  await page.click('#miniMap [data-step="0"]'); await page.click('#forward'); await page.click('#skip'); await page.click('#forward');
  assert.deepEqual(await state(), [2, 'Trin 4 af 14']);
  await page.reload(); assert.deepEqual(await state(), [2, 'Trin 4 af 14']);
  await page.click('#miniMap [data-step="0"]'); await page.click('#undo'); assert.deepEqual(await state(), [1, 'Trin 1 af 14']);
  // Vejledningen skal kunne ses uden at rulle
  const small = await open({width: 1280, height: 800}, '#trin/galakse-osc');
  assert(await small.$eval('.work h2', e => e.getBoundingClientRect().bottom < 700), 'trinets overskrift er under skærmkanten');
  // Gemt fremdrift fra 1.7.0
  const old = await open(undefined, '#trin/galakse-osc', () => { if (!localStorage.pixguideTrin) localStorage.pixguideTrin = '{"motiv":"galakse","filter":"osc","start":"stak","vaerktoej":"ind","naaet":{"galakse-osc-stak-ind":3}}'; });
  assert.equal(await old.textContent('.work small'), 'Trin 4 af 14'); assert.equal((await old.$$('#miniMap .done')).length, 3);
  // Alle trin færdige
  for (let i = 3; i < 14; i++) await old.click('#forward');
  assert.match(await old.textContent('.work h2'), /færdigt/);
};

tests['før og efter viser en forskel'] = async () => {
  const page = await open(undefined, '#visuel', () => { delete CanvasRenderingContext2D.prototype.filter; });
  await page.waitForFunction(() => document.querySelector('#after').getContext('2d').getImageData(400, 300, 1, 1).data[3]);
  for (let n = 0; n < 12; n++) {
    await page.selectOption('.vhead select', String(n)); await page.waitForTimeout(150);
    const diff = await page.evaluate(() => {
      const px = id => document.querySelector(id).getContext('2d').getImageData(200, 200, 400, 400).data, a = px('#before'), b = px('#after');
      let most = 0; for (let i = 0; i < a.length; i++) most = Math.max(most, Math.abs(a[i] - b[i])); return most;
    });
    assert(diff > 8, 'eksempel ' + (n + 1) + ' viser ingen effekt: ' + diff);
  }
};

tests['mine billeder'] = async () => {
  const page = await open(undefined, '#trin/galakse-osc');
  await page.click('#forward'); await page.fill('#keepName', 'M31 <b>&"'); await page.click('#keep button');
  assert.equal(await page.textContent('.working b'), 'M31 <b>&"', 'navnet skal vises som tekst');
  assert.equal((await page.$$('#miniMap .done')).length, 1, 'flueben følger med');
  await page.fill('#note-text', 'Amount 0,18\n<img src=x>'); await page.click('#forward');
  await page.selectOption('[data-pick=motiv]', 'emission');
  assert.equal((await page.$$('#miniMap .done')).length, 2, 'samme trin beholder fluebenet, når motivet skiftes');
  await page.reload(); assert.equal(await page.textContent('.working b'), 'M31 <b>&"');
  await page.click('.working [data-view=billeder]'); await at(page, '#billeder');
  assert.match(await page.textContent('.projects'), /Emission Nebula.*2 af \d+ trin færdige · 1 note/s);
  // Nyt billede begynder forfra, og det første er uændret
  await page.fill('#projectName', 'Nummer to'); await page.click('#newProject button'); await page.waitForSelector('.working >> text=Nummer to');
  assert.equal((await page.$$('#miniMap .done')).length, 0);
  await nav(page, 'billeder'); await page.waitForSelector('.projects'); assert.equal((await page.$$('.projects article')).length, 2);
  assert(await page.evaluate(() => PixGuide.store.liste.every(p => /^[a-z0-9]{6,20}$/.test(p.id)) && PixGuide.store.liste[0].id !== PixGuide.store.liste[1].id));
  await page.click('.projects article:has-text("Nummer to") [data-do=rename]'); await page.fill('.rename', 'Omdøbt'); await page.keyboard.press('Enter');
  assert.match(await page.textContent('.projects'), /Omdøbt/);
  const [file] = await Promise.all([page.waitForEvent('download'), page.click('#projectsSave')]);
  const other = await open(mobile, '#billeder');
  await other.setInputFiles('#projectsLoad', await file.path()); await other.waitForSelector('.projects article');
  assert.equal((await other.$$('.projects article')).length, 2); assert.equal((await other.$$('.projects img')).length, 0);
  await other.setInputFiles('#projectsLoad', await file.path()); await other.waitForFunction(() => /allerede/.test(document.querySelector('#favTools [role=status]').textContent));
  await other.setInputFiles('#projectsLoad', {name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"billeder":[{"navn":"<img>","motiv":"x"}]}')});
  await other.waitForFunction(() => /ingen billeder/.test(document.querySelector('#favTools [role=status]').textContent));
  const del = '.projects article:has-text("Omdøbt") [data-do=delete]';
  await page.click(del); assert.equal((await page.$$('.projects article')).length, 2, 'ét tryk må ikke slette');
  await page.click(del); assert.equal((await page.$$('.projects article')).length, 1);
  // Et link til et andet forløb ændrer ikke billedet
  await page.click('.projects [data-do=open]'); await page.waitForSelector('.working b');
  await page.evaluate(() => PixGuide.go('trin/moerk-osc/straek')); await page.waitForSelector('#keep');
  assert.equal(await page.evaluate(() => PixGuide.store.liste[0].motiv), 'emission');
};

tests['tjekliste til udskrift'] = async () => {
  const page = await open(undefined, '#trin/galakse-osc', () => { window.print = () => { window.udskrevet = true; }; });
  await page.fill('#keepName', 'M33'); await page.click('#keep button');
  await page.fill('#note-text', 'min værdi'); await page.click('#forward'); await page.click('#printList');
  assert(await page.evaluate(() => window.udskrevet));
  await page.emulateMedia({media: 'print'});
  assert(await page.isVisible('#print table')); assert(!await page.isVisible('#nav')); assert(!await page.isVisible('.flow'));
  assert.equal((await page.$$('#print tbody tr')).length, 14);
  assert.match(await page.textContent('#print'), /M33.*☑.*min værdi.*☐/s);
  if (shots && !safari) await page.pdf({path: `${shots}/tjekliste.pdf`});
};

tests['mit udstyr'] = async () => {
  const page = await open(undefined, '#udstyr');
  await page.check('[value=hoo]'); await page.check('[value=bxt]'); await page.check('[value=ghs]');
  await page.click('.gearEnd .main'); await page.waitForSelector('.work');
  assert.equal(await page.inputValue('[data-pick=vaerktoej]'), 'mit');
  await page.selectOption('[data-pick=motiv]', 'planetarisk'); assert.equal(await page.inputValue('[data-pick=filter]'), 'hoo', 'egne filtre vælges først');
  assert((await page.$$('[data-pick=filter] optgroup')).length === 2);
  await page.click('.rail button:has-text("skarpere")'); assert.match(await page.textContent('.tool'), /BlurXTerminator/);
  await page.click('.rail button:has-text("Stræk det")'); assert.match(await page.textContent('.alts button'), /Generalized.*Har du/);
  await page.reload(); assert.equal(await page.inputValue('[data-pick=vaerktoej]'), 'mit');
  await nav(page, 'udstyr'); await page.uncheck('[value=bxt]'); await nav(page, 'trin');
  assert.equal(await page.inputValue('[data-pick=vaerktoej]'), 'ind');
};

tests['find fejl'] = async () => {
  const page = await open();
  await page.click('#whatswrong'); await at(page, '#fejl');
  await page.click('[data-group=farver]'); const few = (await page.$$('.fault')).length; assert(few > 1 && few < 8);
  await page.click('.fault:has-text("SHO-billedet") summary'); await page.click('.fault[open] .links button'); await page.waitForSelector('.work');
  assert.match(await page.textContent('.work h2'), /smalbånd/); await page.goBack(); await at(page, '#fejl');
  const direct = await open(mobile, '#fejl/haloer'); assert.match(await direct.textContent('.fault[open] h2'), /haloer/);
  await nav(page, 'katalog'); await page.fill('.search input', 'grønne stjerner'); assert.match(await page.textContent('.hits'), /Grønne stjerner/);
};

tests['nyheder'] = async () => {
  const page = await open(undefined, '#nyt');
  assert.match(await page.textContent('.nbuild[open] h2'), /Nyeste/);
  await page.click('.nitem [data-tool=localcontrasttransformation]'); await page.waitForSelector('dialog[open]');
  await page.click('#close'); await page.waitForFunction(() => location.hash === '#nyt');
  await page.click('[data-area=himmel]');
  assert.deepEqual(await page.$$eval('.nitem small', e => [...new Set(e.map(x => x.textContent))]), ['Koordinater og måling']);
  const old = await open(undefined, '#nyt/1713');
  assert.equal(await old.$eval('.nbuild[open]', d => d.dataset.build), '1713');
};

tests['kun kendte menustier og henvisninger'] = async () => {
  const page = await open();
  const bad = await page.evaluate(() => {
    const {data, examples, motifs, objectGuides, startsAt, toolsets, stepsFor, phases, tracks, favIds, badge, packs, packLinks, related} = PixGuide;
    const bad = [], has = n => data.some(d => d[2].startsWith(n));
    examples.forEach(e => has(e[0]) || bad.push(e[0]));
    for (const m of motifs) {
      if (!objectGuides[m.id]) bad.push('ingen guider: ' + m.id);
      for (const k of ['farve', 'mono']) if (objectGuides[m.id].filter(g => g[3] === k || g[3] === 'begge').length < 3) bad.push('for få guider: ' + m.id + ' ' + k);
      for (const f of m.filtre) for (const start of Object.keys(startsAt)) for (const v of Object.keys(toolsets)) {
        const steps = stepsFor(m.id, f, start, v), where = [m.id, f, start, v].join('-');
        if (steps.length < 5) bad.push(where + ' er for kort');
        if (new Set(steps.map(t => t.id)).size !== steps.length || steps.some(t => !/^[a-z-]+$/.test(t.id))) bad.push(where + ': trin-id mangler eller bruges to gange');
        const order = steps.map(t => Object.keys(phases).indexOf(t.fase));
        if (order.some((o, i) => o < 0 || i && o < order[i - 1])) bad.push(where + ': trinene følger ikke faserne');
        for (const spor of Object.keys(tracks)) {
          const ud = steps.findIndex(t => t.ud.includes(spor)), ind = steps.findIndex(t => t.ind.includes(spor));
          if ((ud < 0) !== (ind < 0) || ud > ind) bad.push(where + ': sporet ' + spor + ' bliver ikke samlet igen');
        }
        for (const t of steps) {
          if (!favIds.includes(t.tool)) bad.push(where + ': ' + t.tool);
          if (v === 'ind' && /xterminator/.test(t.tool)) bad.push(where + ' bruger betalt modul');
          if (/undefined|null/.test([t.titel, t.tekst, t.forslag, t.kontrol].join())) bad.push(where + ': tom tekst i ' + t.titel);
          for (const [navn, art, til] of t.alt) {
            if (!badge[art]) bad.push(navn + ' mangler art');
            if (til.startsWith('pack:') ? !packs.some(p => p.key === til.slice(5)) : !til.startsWith('https://') && !favIds.includes(til)) bad.push(where + ': ' + navn);
          }
        }
      }
    }
    Object.entries(packLinks).forEach(([k, v]) => { if (!packs.some(p => p.key === v)) bad.push(k); });
    data.forEach((d, i) => { if (!related(i).length) bad.push('ingen relaterede: ' + d[2]); });
    return bad;
  });
  assert.deepEqual(bad, []);
};

for (const [size, label] of [[{width: 1280, height: 900}, 'computer'], [mobile, 'mobil'], [{width: 320, height: 640}, 'lille mobil']])
  tests['tilgængelighed og bredde · ' + label] = async () => {
    const page = await open(size);
    await page.evaluate(axe);
    for (const n of ['katalog', 'favoritter', 'trin', 'guider', 'billeder', 'fejl', 'udstyr', 'visuel', 'tilfoejelser', 'nyt', 'opslag', 'fundet']) {
      if (n === 'opslag') { await nav(page, 'katalog'); await page.fill('.search input', 'dbe'); await page.click('section .read'); }
      else if (n === 'fundet') { await page.keyboard.press('Escape'); await page.waitForTimeout(200); await page.fill('.search input', 'støj'); }
      else { if (n === 'favoritter') { if (!await page.$('.topic[open]')) await page.click('.topic summary'); await page.click('.topic[open] .mark'); } if (n === 'guider') await nav(page, 'trin'); if (n === 'billeder') { await nav(page, 'trin'); await page.fill('#keepName', 'Et langt navn på et billede af Veil Nebula i smalbånd'); await page.click('#keep button'); } await nav(page, n); }
      await page.waitForTimeout(450);
      const found = await page.evaluate(async () => (await axe.run()).violations.map(v => v.id + ': ' + v.nodes[0].html.slice(0, 120)));
      assert.deepEqual(found, [], 'visning ' + n);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'for bred: visning ' + n);
      if (shots) await page.screenshot({path: `${shots}/${label.replace(' ', '-')}-${n}.png`});
    }
  };

tests['menuen kan bruges i alle bredder'] = async () => {
  for (const width of [320, 390, 520, 610, 690, 691, 768, 800, 850, 851, 940, 1024, 1110, 1280]) {
    const page = await open({width, height: 800});
    const hidden = await page.$$eval('nav button', all => all.filter(b => {
      const r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return r.left < 0 || r.right > innerWidth || r.bottom > innerHeight || !b.contains(hit) || b.scrollWidth > b.clientWidth + 1;
    }).map(b => b.textContent));
    assert.deepEqual(hidden, [], width + ' px');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'for bred: ' + width + ' px');
    if (shots) await page.screenshot({path: `${shots}/bredde-${width}.png`});
    await page.context().close();
  }
};

let failed = 0;
for (const [name, run] of Object.entries(tests)) {
  errors.length = 0;
  try { await run(); assert.deepEqual(errors, [], 'fejl i browseren'); console.log('✓', name); }
  catch (e) { failed++; console.error('✗', name + '\n ', e.message.split('\n').slice(0, 14).join('\n  ')); }
  for (const c of browser.contexts()) await c.close();
}
await browser.close(); server.close();
if (failed) process.exitCode = 1;
