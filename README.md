# pixinsight-guide

Uafhængig dansk guide med katalog, favoritter, arbejdsgange, før/efter og tilføjelser. Version 1.0.0 er baseret på webappens version 6.

Planlagt adresse efter første udgivelse er https://astroquist.github.io/pixinsight-guide/

## Udgivelse

Vælg GitHub Actions under Settings → Pages → Build and deployment → Source. Hvis den første kørsel fejlede før aktivering, vælg Actions → Test og udgiv PixGuide → Run workflow → main. Åbn adressen på kørslen, når deploy er gennemført.

## Vedligeholdelse

Kør node test.mjs med Node 22 eller nyere. Start eventuelt python -m http.server 8000 --directory dist og åbn http://localhost:8000/. Test søgning, kopiering og filtre i browseren. Testen kontrollerer syntaks, filer, struktur og URL-format. Den besøger ikke eksterne links.

Ret tilføjelser i dist/index.html. Kontrollér udviklernes kilder, priser, signaturer og videoer. Ret kontroldato og opdatér cacheversionen i dist/sw.js ved ændringer. Send ændringer fra develop som pull request til main. Kontrollér testresultatet før sammenfletning. Kun main udgiver. Beskyt main i GitHub hvis godkendelse skal håndhæves. Brug Revert på en flettet pull request ved tilbageførsel.

GitHub Actions tester og udgiver. Den månedlige research i ChatGPT skal tilknyttes dette repository separat efter første vellykkede udgivelse. Undgå parallel vedligeholdelse af to versioner. Lokale favoritter fra det gamle domæne flyttes ikke automatisk.
