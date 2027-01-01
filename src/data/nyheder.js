// Nyheder i PixInsight, nyeste build først. Tilføj et nyt build øverst, og ret newsChecked.
// punkt: [område, titel, hvad er det, sådan bruger du det (trin), pas på, katalog-id]
export const newsChecked='30. december 2026';
export const newsAreas={billede:'Billedbehandling',stak:'Stakning og gradient',himmel:'Koordinater og måling',flade:'Arbejdsflade og filer'};
export const newsUpdate=[
 'Se din version under <b>Help → About PixInsight</b>. Tallet efter "build" viser, hvor ny den er.',
 'Gem dine projekter og procesikoner, og luk PixInsight.',
 'Hent installationsfilen på <b>pixinsight.com/dist</b> med din licens. Selve programmet kan ikke opdateres med Check for Updates.',
 '<b>Windows:</b> Kør filen. Den gamle version fjernes automatisk. <b>Mac:</b> Slet først mappen PixInsight under Programmer. <b>Linux:</b> Pak ud i en ny mappe, og kør installationen som root.',
 'Hent modellerne til MLDenoise og MLStarExtraction samme sted, og vælg dem i de to processer. De følger ikke med programmet.',
 'Kør til sidst <b>Resources → Updates → Check for Updates</b>, så moduler og scripts fra andre også passer til versionen.'];
export const news=[
{build:'1727',dato:'26. december 2026',kort:'Lokal kontrast på en ny måde, bedre forhåndsvisning og nye modeller til støj og stjerner.',
 kilder:[['Officiel nyhed','https://pixinsight.net/dev/index.php?articles/pixinsight-1-9-6-build-1727-released.38/'],['ScopeTrader','https://scopetrader.com/pixinsight-1.9.6-build-1727/'],['MLDenoise v58.1','https://pixinsight.net/dev/index.php?articles/mldenoise-v58-1.37/'],['MLStarExtraction v517','https://pixinsight.net/dev/index.php?articles/mlstarextraction-v517.39/']],
 punkter:[
 ['billede','LocalContrastTransformation','Ny proces, der øger eller dæmper lokal kontrast på flere skalaer uden ringe om stjernerne. Lyse og mørke strukturer kan styres hver for sig.',['Åbn processen, og slå realtidsvisningen til.','Er billedet Linear, så slå indstillingen Linear til. Ellers lad den være slået fra.','Begynd med en lav Amount, og vælg de skalaer, der passer til strukturen.','Hæv støjgrænsen, hvis baggrunden bliver grynet.'],'Brug den på det stjerneløse billede, og sammenlign med en kopi.','localcontrasttransformation'],
 ['billede','MLStarExtraction v517','Ny model til at fjerne stjerner. I udviklerens egen test efterlod den 93 % færre stjerner end den gamle og bevarede flere små galaksedetaljer.',['Hent modellen på PixInsights downloadside. Den kræver modulet MachineLearning 1.1.0 eller nyere.','Beskær sorte kanter, og ret gradient og farver først.','Kør den på dit Linear billede før strækket.','Se stjernebilledet igennem for dele af motivet.'],'Den er cirka 2,5 gange langsommere. Meget klare stjerner foran tåger kan efterlade bløde pletter, og fjerne galakser kan blive taget for stjerner.','mlstarextraction'],
 ['billede','MLDenoise v58.1','Ny model til støjreduktion. Udvikleren måler svagere farvepletter og mere præcise farver i svage tåger end med den gamle model.',['Hent modellen på PixInsights downloadside, og vælg den i MLDenoise.','Beskær ugyldige kanter, og fjern varme pixels under kalibreringen.','Kør den helst på dit Linear billede.'],'Er en struktur svagere end støjen, kan omkring halvdelen eller mere af det, der vises, være opfundet. Tro kun på det, du også kan ane i originalen.','mldenoise'],
 ['billede','HDRMultiscaleTransform på Linear billeder','Processen kan nu dæmpe en lys kerne, før billedet strækkes, og forhåndsvisningen svarer til hele billedet.',['Slå Linear til.','Justér lagantallet, mens du ser på kernen i realtidsvisningen.','Stræk derefter billedet som normalt.'],'Kernen skal stadig være det lyseste sted.','hdrmultiscaletransform'],
 ['billede','MultiscaleLinearTransform er regnet om','Nye algoritmer giver færre mørke ringe om stjerner. Støjgrænserne beregnes mere præcist, og der er nye valg under Adaptive Processing.',['Åbn dine gemte ikoner, og prøv dem på en kopi.','Ret grænserne, hvis resultatet er ændret.','Slå kun Adaptive Processing til, når du har brug for det. Det er slået fra som standard.'],'Gamle ikoner kan give et andet resultat end før.','multiscalelineartransform'],
 ['flade','Bedre realtidsvisning','Vinduet kan nu dele billedet i før og efter. Du kan zoome med musehjulet og se 1:1 med ét tryk.',['Åbn Real-Time Preview fra en proces, der understøtter det.','Slå delt visning til, og træk i skillelinjen.','Hold Shift nede, og træk for at flytte billedet.'],'Valget Quality er fjernet.',''],
 ['flade','Libraries','Et bibliotek samler kopier af procesikoner, billeder og dokumenter i én fil. Godt til dine faste opsætninger.',['Opret et bibliotek på arbejdsfladen.','Træk dine procesikoner ind, og skriv en beskrivelse.','Gem det, og føj det til menuen Favorite Libraries.'],'Billeder i et bibliotek er kopier. Behold altid dine originaler som almindelige filer.',''],
 ['flade','Rettelser, der er værd at kende','Opdateringer kan ikke længere gå tabt efter et nedbrud. Programmet fryser heller ikke, når en installationsadresse ikke svarer. Det stopper efter 30 sekunder.',[],'MLDenoise og MLStarExtraction går ikke længere ned på billeder med alfakanal.','']]},
{build:'1725',dato:'18. december 2026',kort:'Gradienter i dualbandbilleder, et udvidet Blink og polyedre til dine processer.',
 kilder:[['Officiel nyhed','https://pixinsight.net/dev/index.php?articles/pixinsight-1-9-6-build-1725-released.36/'],['ScopeTrader','https://scopetrader.com/pixinsight-1.9.6-build-1725-arrives/']],
 punkter:[
 ['stak','MGC til dualband og farvekamera','MultiscaleGradientCorrection kan nu rette farvebilleder taget gennem et filter med Hα og OIII. De to linjer adskilles under beregningen, så de ikke forstyrrer hinanden.',['Find himmelkoordinaterne med ImageSolver, og kør SPFC.','Åbn MGC, og slå Dual narrowband til.','Kontrollér gradientmodellen, før du beholder resultatet.'],'Dit område skal være dækket af MARS, eller du skal have dit eget referencebillede. WBPP 3.4.0 har samme valg.','multiscalegradientcorrection'],
 ['stak','Blink finder dårlige billeder','Billederne kan sorteres efter 16 målinger. Nye visninger viser forskelle, satellitspor, slørede stjerner og periodisk støj.',['Indlæs dine billeder, og sortér dem efter FWHM eller en anden måling.','Brug Suggest Rejections til at markere afvigere.','Se de markerede igennem, før du flytter dem.'],'Intet bliver kasseret automatisk.','blink'],
 ['himmel','SupernovaAnalysis','Nyt script til at måle en supernovas lysstyrke. Det kan trække værtsgalaksens lys fra og lave en rapport til AAVSO.',['Mål billedserien med AperturePhotometry.','Åbn SupernovaAnalysis, og vælg sammenligningsstjerner.'],'',''],
 ['flade','Procespolyedre','En figur på arbejdsfladen, hvor hver side kan holde en proces eller et billede.',['Opret en med New Process Polyhedron på arbejdsfladen.','Træk procesikoner over på siderne.','Dobbeltklik på en side for at køre den.'],'',''],
 ['flade','Beskrivelser i Markdown','Procesikoner kan få formaterede noter, så du kan huske, hvorfor en indstilling virkede.',['Åbn beskrivelsen på et ikon, og skriv din note.'],'','']]},
{build:'1723',dato:'8. december 2026',kort:'Stjernefjernelse indbygget, Gaia DR4 og hurtigere beregning med flere grafikkort.',
 kilder:[['Officiel nyhed','https://pixinsight.net/dev/index.php?articles/pixinsight-1-9-6-build-1723-released.35/'],['ScopeTrader','https://scopetrader.com/gaia-dr4-comes-to-pixinsight/']],
 punkter:[
 ['billede','MLStarExtraction','PixInsights egen stjernefjernelse kom til i dette build.',[],'Brug den nyere model v517.','mlstarextraction'],
 ['himmel','Gaia DR4','Farvekalibrering, SPFC og stjernekort bruger de nye Gaia-data, når de er installeret.',['Hent Gaia DR4-filerne på PixInsights downloadside.','Vælg filerne i indstillingerne for processen Gaia.'],'Filerne er store. Dine nuværende data virker fortsat.','spectrophotometriccolorcalibration'],
 ['stak','Blink er skrevet forfra','Grafer, automatisk stræk, stabilisering og eksport til video.',[],'','blink'],
 ['stak','WBPP 3.3.0','Kan rette gradienter i de referencebilleder, som bruges til lokal normalisering.',[],'Ret ikke den samme gradient igen bagefter, medmindre den stadig kan ses.','weightedbatchpreprocessing'],
 ['stak','GraXpert-værktøjet er fjernet','PixInsights indbyggede værktøj til GraXpert findes ikke længere.',[],'Brug GradientCorrection, DBE eller MGC i stedet.','gradientcorrection']]},
{build:'1718',dato:'14. november 2026',kort:'Bedre mosaikker, stjernekort og genkendelse af meget brede felter.',
 kilder:[['Officiel nyhed','https://pixinsight.net/dev/index.php?articles/pixinsight-1-9-6-lockhart-build-1718-released.30/'],['Versionshistorik','https://astroguide.starlust.de/html/PixInsightVersionHistory.html']],
 punkter:[
 ['stak','Mosaikker','Billeder med forskellig opløsning kan sættes sammen, og overgangene er blevet bedre. Gradienter kan rettes undervejs.',[],'',''],
 ['himmel','Brede felter og nattehimmel','BlindSolver og ImageSolver kan nu genkende billeder med kort brændvidde, også fra telefoner.',[],'','blindsolver'],
 ['himmel','AnnotateImage 2.4.0','Ny betjening med omrids af tåger, Mælkevejen og variable stjerner. Navne kan søges uden internet.',[],'','annotateimage'],
 ['himmel','SkyChartGenerator','Nyt script, der laver stjernekort som SVG eller PDF.',[],'','']]},
{build:'1713',dato:'30. oktober 2026',kort:'Den store 1.9.6: billeder løses uden at kende positionen, ny støjreduktion og nyt filvindue.',
 kilder:[['Officiel nyhed','https://pixinsight.net/dev/index.php?articles/pixinsight-1-9-6-lockhart-released.28/'],['Deep Space Astronomy','https://deep-space-astronomy.ch/en/pixinsight-1-9-6-lockhart-plate-solving-blind-denoising/'],['Video: What’s New in 1.9.6','https://www.youtube.com/watch?v=kUqxxDjx178']],
 punkter:[
 ['himmel','Blind solving','ImageSolver kan finde billedets position ud fra stjernerne alene. Du behøver ikke kende objekt eller brændvidde.',['Hent en indeksfil på PixInsights downloadside. Den almindelige hedder g17, og g19 er til meget små felter.','Vælg filen én gang i indstillingerne for Gaia.','Kør ImageSolver, BlindSolver eller WBPP som normalt.'],'','blindsolver'],
 ['billede','MultiscaleTGVDenoise','Ny støjreduktion uden maskinlæring. Den arbejder på op til otte skalaer og beskytter svage stjerner.',['Brug den som alternativ til MLDenoise, hvis du vil undgå opfundne detaljer.'],'','multiscaletgvdenoise'],
 ['stak','ImageAnalysis','Afløser SubframeSelector til at måle og sortere optagelser.',['Indlæs dine billeder, og mål dem.','Sæt grænser direkte i graferne for fx FWHM og signal.'],'','imageanalysis'],
 ['stak','ImageIntegration 1.8.0','Ny metode, Biweight, som dæmper afvigende pixels. Billeder med unormalt høj vægt kan ikke længere dominere stakken.',[],'','imageintegration'],
 ['flade','File Explorer og filvindue','Faneblade, delt visning, søgning og forhåndsvisning. Det nye filvindue bruges overalt.',[],'','file-explorer'],
 ['flade','Vinduer samlet i ét','PixInsight samler nu alle vinduer i ét hovedvindue. Vil du have dem adskilt igen, kan det ændres i Preferences.',[],'',''],
 ['flade','Beskæring bevarer koordinater','Crop, DynamicCrop og rotation beholder nu himmelkoordinaterne, så du ikke skal løse billedet igen.',[],'','dynamiccrop']]}
];
