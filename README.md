# pixinsight-guide

Uafhængig dansk guide med katalog, favoritter, arbejdsgange, før/efter og tilføjelser. Version 1.9.0. Første version var baseret på webappens version 6.

Planlagt adresse efter første udgivelse er https://astroquist.github.io/pixinsight-guide/

## Udgivelse

Vælg GitHub Actions under Settings → Pages → Build and deployment → Source. Hvis den første kørsel fejlede før aktivering, vælg Actions → Test og udgiv PixGuide → Run workflow → main. Åbn adressen på kørslen, når deploy er gennemført.

## Vedligeholdelse

Ret altid i `src/`. Mappen `dist/` bygges automatisk og ligger ikke i Git.

| Hvad | Hvor |
| --- | --- |
| Katalogets opslag | `src/data/katalog.json` |
| Guider og kilder | `src/data/guider.json`, `src/data/kilder.json` |
| Tilføjelser, videoer og installationsadresser | `src/data/tilfoejelser.js` |
| Vejledninger pr. motiv | `src/data/objektguider.js` (ret også `guidesChecked`) |
| Nyheder i PixInsight | `src/data/nyheder.js` (nyt build øverst, ret også `newsChecked`) |
| Forløbenes trin | `src/data/forloeb.js` |
| Find fejl | `src/data/fejl.js` |
| Eksempler i Før og efter | `src/data/eksempler.js` |
| Kode, udseende og side | `src/js/` (moduler, der starter i `main.js`), `src/style.css`, `src/index.html` |
| Logo, ikoner og eksempelbillede | `src/filer/` (`logo.svg` i toppen, `favicon.svg` er en forenklet udgave til små størrelser) |

Modulerne samles af esbuild til én fil uden afhængigheder. Siden tillader kun sit eget script, så alt andet script bliver afvist. Byg og test med Node 22 eller nyere:

    npm ci
    node build.mjs
    node test.mjs
    node test-browser.mjs
    python -m http.server 8000 --directory dist

Åbn http://localhost:8000/ og prøv søgning, kopiering og filtre. Cacheversionen sættes automatisk ud fra indholdet.

`test-browser.mjs` åbner appen i Chrome og prøver navigation, søgning, favoritter, opslag og tilgængelighed på computer og mobil. Med `BROWSER=webkit` kører den i Safaris motor. Begge dele kører i GitHub, og appen udgives kun, hvis de består. Sæt `CHROME` til stien, hvis Chrome ikke findes automatisk, og `BILLEDER` til en mappe for at gemme skærmbilleder.

## Adresser

Adressen efter `#` styrer visningen og må ikke ændres, for den bruges i delte links: `#katalog`, `#favoritter`, `#guider`, `#trin`, `#visuel`, `#tilfoejelser`, `#nyt`, `#billeder`, `#fejl`, `#udstyr`. Et bestemt build har adressen `#nyt/<build>`. Et opslag har adressen `#vaerktoej/<id>`, en tilføjelse `#tilfoejelser/<key>` og et eksempel `#visuel/<værktøj>`. Et forløb har adressen `#trin/<motiv>-<filter>`, fx `#trin/planetarisk-hoo`. En fejl har adressen `#fejl/<id>`. Et bestemt trin kan stå til sidst: `#trin/galakse-osc/straek`.

## Menustier og søgeord

Feltet `menu` i `katalog.json` er valgfrit og må kun udfyldes, når stien er bekræftet af en kilde. Uden feltet viser appen en generel henvisning efter type. Relaterede værktøjer findes automatisk ud fra teksterne og emnet. Synonymer til søgningen står øverst i `src/js/soegning.js`.

Hvert opslag i kataloget har et fast `id`, som brugernes favoritter peger på. Et nyt opslag får et nyt `id` og kan stå hvor som helst. Et eksisterende `id` må ikke ændres eller genbruges, heller ikke hvis navnet ændres. `src/data/favoritter-1.0.0.json` oversætter favoritter fra første version og må ikke rettes.

`node linktjek.mjs` besøger alle links og installationsadresser. GitHub kører det hver mandag og ved ændringer af links. Kørslen fejler ved døde links, og rapporten står på kørslens side under Actions. Nogle websteder afviser automatiske besøg; de står som "kunne ikke afgøres" og skal åbnes i en browser. GitHub kan slå planlagte kørsler fra efter 60 dage uden aktivitet i repositoryet.

Kontrollér udviklernes kilder, priser, signaturer og videoer ved ændringer, og ret kontroldatoen. Send ændringer som pull request til main. Kontrollér testresultatet før sammenfletning. Kun main udgiver. Beskyt main i GitHub hvis godkendelse skal håndhæves. Brug Revert på en flettet pull request ved tilbageførsel.

GitHub Actions tester og udgiver. Indholdet holdes ajour efter [VEDLIGEHOLDELSE.md](VEDLIGEHOLDELSE.md). Kun ét værktøj må vedligeholde det ad gangen. Lokale favoritter fra det gamle domæne flyttes ikke automatisk.
