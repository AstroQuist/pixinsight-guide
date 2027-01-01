# Ændringer

## 1.9.0 · 1. januar 2027

Fire nye ting under Trin for trin:

- Mine billeder gemmer et forløb pr. billede med flueben og egne værdier til hvert trin. Kan gemmes som fil og hentes på en anden enhed.
- Find fejl går fra det, man ser i billedet, til årsag, løsning, trin og værktøj.
- Mit udstyr husker filtre og installerede moduler, så forløbene passer til dem.
- Tjekliste udskriver forløbet eller gemmer det som PDF med startværdier og egne noter.

## 1.8.0 · 1. januar 2027

Søgningen finder nu alt i appen: katalog, Tilføjelser, trin, vejledninger, nyheder, eksempler og guider. Menuen er kortet ned til fem punkter. Favoritter ligger som fane under Katalog, og Guider ligger som fane under Trin for trin. Gamle links virker stadig.

Et opslag viser, hvilke trin værktøjet bruges i, og om det er ændret i et nyere build. Kortene i Tilføjelser viser det vigtigste først. Tilføjelser hedder det samme overalt.

Koden er delt i moduler, stilarket er samlet om få faste værdier, og alt indhold kontrolleres før udgivelse. En sikkerhedsregel i siden tillader kun appens eget script.

## 1.7.1 · 1. januar 2027

Rettet: Før og efter viste ingen forskel i tre eksempler på iPhone og iPad. Flueben i Trin for trin sættes nu kun på trin, man har markeret som færdige, og følger trinet, selv om forløbet ændres.

Trin for trin viser et kort overblik, så vejledningen kan ses samtidig. Hele kortet kan stadig foldes ud. Appen starter hurtigere, og offline viser den gemte udgave efter to sekunder, når nettet er langsomt. Alle test køres nu også i Safaris motor.

## 1.7.0 · 1. januar 2027

Når man går videre fra Trin for trin til et opslag, en tilføjelse, før/efter eller Nyt, viser en knap vejen tilbage til det trin, man kom fra. Knappen bliver på skærmen, når man ruller. Værktøjer, der åbner i en ny fane, er mærket med ↗.

## 1.6.4 · 1. januar 2027

Objekttyperne står nu på engelsk: Galaxy, Emission Nebula, Planetary Nebula, Dark Nebula, Reflection Nebula og Supernova Remnant. Adresser og gemt fremdrift er uændrede.

## 1.6.3 · 1. januar 2027

Navne på astronomiske objekter står nu på engelsk, fx Veil Nebula, Iris Nebula og Sombrero Galaxy.

## 1.6.2 · 1. januar 2027

Et lineært billede hedder nu Linear i hele appen, så det passer til Non-Linear. Søgning på både lineær og linear virker.

## 1.6.1 · 1. januar 2027

Et strakt billede hedder nu Non-Linear i hele appen. Søgning på både strakt og non-linear virker.

## 1.6.0 · 1. januar 2027

Trin for trin har fået et overblik over hele processen. Det viser faserne, hvornår billedet er lineært og strakt, og hvornår stjerner, luminans og Hα behandles for sig. Hvert trin kan klikkes. Overblikket kan foldes sammen og følger det valgte motiv, kamera, filter og modulvalg.

## Katalog · 1. januar 2027

Tilføjet SHORGB-AIP 3.1, tre videovejledninger og søgbare værktøjer i Lighthouse, Astrocitas, HVB, VeraLux og RC Astro. Præciseret versionskrav og pakkepris. Tilføjet oplysninger om manglende signaturfelter i pakkelisterne fra MKScripts og HVB.

## 1.5.0 · 30. december 2026

Nyt menupunkt: Nyt i PixInsight. Det beskriver, hvad der er kommet i hvert build af 1.9.6, og hvordan det bruges, og viser, hvordan programmet opdateres.

Rettet: Trin for trin skrev, at nye modeller hentes med Check for Updates. De hentes på PixInsights downloadside.

## 1.4.0 · 30. december 2026

Trin for trin er skrevet forfra med særskilte forløb til galakser, emissionståger, planetariske tåger, mørke tåger, refleksionståger og supernovarester. Hvert forløb findes til farvekamera og monokamera og med eller uden betalte moduler. Gratis, betalte og indbyggede værktøjer er mærket. Udvalgte artikler og videoer ligger under hvert motiv. Forløbene bruger teknikkerne fra PixInsight 1.9.6 build 1727.

Nyt opslag: LocalContrastTransformation. Rådene til MLDenoise, MLStarExtraction og HDRMultiscaleTransform er opdateret. Tidligere gemt fremdrift i Trin for trin begynder forfra.

## 1.3.3 · 29. december 2026

"by AstroQuist" står nu også på delingsbilledet.

## 1.3.2 · 29. december 2026

"by AstroQuist" står nu under navnet i toppen.

## 1.3.1 · 29. december 2026

Rettet: Menuen lå bag banneret på tablets og i smalle vinduer. Fejlen kom med 1.2.0. Browsertesten prøver nu menuen i 14 bredder.

## 1.3.0 · 29. december 2026

Nyt logo: en galakse af pixels. Det bruges i toppen, som fane-ikon, som appikon på telefon og computer og på delingsbilledet.

## 1.2.1 · 29. december 2026

StarNet2 og DeepSNR: præciseret versionskrav, advarsel mod den udfasede TensorFlow-adresse og henvisning til de indbyggede MLStarExtraction og MLDenoise.

## 1.2.0 · 29. december 2026

Nyt: Hver fane og hvert opslag har sin egen adresse, så tilbageknap, genindlæsning og delte links virker. Søgningen forstår danske og engelske ord, æøå skrevet som ae, oe og aa samt små stavefejl, og den finder også tilføjelser. Opslag viser vej i PixInsight og relaterede værktøjer. Favoritter kan flyttes med et link eller en fil.

Design: Fast bundmenu og emneliste på mobil. Farver og ikoner viser typen, som også kan filtreres. Appen hedder nu PixGuide i toppen. Lavere banner, rettet appikon, fane-ikon og delingsbillede.

Rettet: Tastaturfokus bevares, når en favorit gemmes. Opslagsvinduet lukker ved tryk udenfor og har navn til skærmlæsere. Appen prøves i en rigtig browser før hver udgivelse.

## 1.1.0 · 29. december 2026

Favoritter følger nu det enkelte opslag og bliver ikke forskudt, når kataloget ændres. Eksisterende favoritter overføres automatisk. Appen er delt i kildefiler, som samles med build.mjs. Links og installationsadresser kontrolleres hver uge. Gamle offlinekopier i browserens cache ryddes automatisk.

## 1.0.0 · 29. december 2026

Første udgave til GitHub Pages. Dansk PixInsight-katalog med 27 opslag om tilføjelser, 38 videolinks og 26 installationsadresser. Automatisk kontrol af kode og katalogdata samt udgivelse fra main.
