// Forløb pr. motiv og kamera. Værktøjer er id'er fra kataloget, så knapper og links altid passer.
export const motifs=[
 {id:'galakse',navn:'Galaxy',filtre:['osc','lrgb','halrgb']},
 {id:'emission',navn:'Emission Nebula',filtre:['dual','osc','sho','hoo']},
 {id:'planetarisk',navn:'Planetary Nebula',filtre:['dual','osc','hoo','sho']},
 {id:'moerk',navn:'Dark Nebula',filtre:['osc','lrgb']},
 {id:'refleksion',navn:'Reflection Nebula',filtre:['osc','lrgb']},
 {id:'supernovarest',navn:'Supernova Remnant',filtre:['dual','hoo','sho']}];
export const captures={
 osc:{kamera:'farve',navn:'Bredbånd (RGB)'},
 dual:{kamera:'farve',navn:'Dualband (Hα og OIII)'},
 lrgb:{kamera:'mono',navn:'LRGB'},
 halrgb:{kamera:'mono',navn:'LRGB og Hα'},
 hoo:{kamera:'mono',navn:'HOO (Hα, OIII)'},
 sho:{kamera:'mono',navn:'SHO (SII, Hα, OIII)'}};
export const cameras={farve:'Farvekamera',mono:'Monokamera'},startsAt={raa:'Rå optagelser',stak:'Linear stak',strakt:'Non-Linear'},toolsets={ind:'Kun gratis',rc:'Også betalte',mit:'Mine moduler'};
// Alternativer: [navn, art, mål]. Mål er et katalog-id, en tilføjelse som pack:key eller en adresse.
const paid='betalt',free='gratis',built='indbygget';
const RC={bxt:['BlurXTerminator',paid,'pack:rc'],nxt:['NoiseXTerminator',paid,'pack:rc'],sxt:['StarXTerminator',paid,'pack:rc']};

// Overblikkets faser i rækkefølge. Sporene er billeder, der behandles for sig og samles igen senere.
export const phases={stak:'Stakning',klar:'Klargøring',bag:'Baggrund og farver',skarp:'Skarphed og støj',foer:'Før strækket',straek:'Stræk',kontrast:'Kontrast og farver',slut:'Saml og gem'};
export const tracks={L:['Luminans','Luminansen (L) behandles for sig'],Ha:['Hα','Hα behandles for sig'],stjerner:['Stjerner','Stjernerne ligger i deres eget billede']};
// Hvert trin har et fast id. Flueben og noter gemmes med id'et, så det må aldrig ændres eller genbruges.
export function stepsFor(motiv,filter,start,vaerktoej,ejer=[]){
 const out=[],mono=captures[filter].kamera==='mono',smal=['dual','hoo','sho'].includes(filter),lum=filter==='lrgb'||filter==='halrgb',har=m=>vaerktoej==='rc'||vaerktoej==='mit'&&ejer.includes(m),bxt=har('bxt'),nxt=har('nxt'),sxt=har('sxt');
 const add=(id,titel,tool,tekst,forslag,kontrol,alt=[])=>out.push({id,titel,tool,tekst,forslag,kontrol,alt,fase,ud:[],ind:[]});
 const spor=(retning,navn)=>out[out.length-1][retning].push(navn);
 let fase='stak';
 const stoev=motiv==='moerk'||motiv==='refleksion',lysKerne=['galakse','planetarisk'].includes(motiv)||motiv==='refleksion',filament=motiv==='supernovarest';
 const maal={galakse:'galaksen',emission:'tågen',planetarisk:'din Planetary Nebula',moerk:'støvet',refleksion:'din Reflection Nebula',supernovarest:'filamenterne'}[motiv];

 if(start==='raa'){
  add('sorter','Sortér optagelserne','imageanalysis','Fjern billeder med skyer, slørede stjerner og fejl i følgningen. Se dem først igennem med Blink, og brug derefter målingerne.','Sortér efter stjernestørrelse (FWHM), stjernernes form og signal. '+(mono?'Vurdér hvert filter for sig.':'Vurdér hver nat for sig.'),'Enkelte satellitspor må gerne blive. De fjernes normalt under stakningen.',[['Blink',built,'blink'],['SubframeSelector (ældre)',built,'subframeselector']]);
  add('stak','Kalibrér og stak','weightedbatchpreprocessing',mono?'WBPP laver én master pr. filter. Brug samme referencebillede til alle filtre.':'WBPP kalibrerer, omsætter farverne og stakker. Kontrollér, at kameraets Bayer-mønster er fundet rigtigt.','Slå Autocrop til. '+(motiv==='planetarisk'?'Små motiver har glæde af 2× drizzle, hvis du har mange billeder med dither.':'Drizzle er kun nødvendigt ved undersamplede billeder med dither.'),'Se rejection-kortene igennem. De må ikke vise en tydelig kopi af motivet.',[['FastBatchPreprocessing',built,'fastbatchpreprocessing']]);
  if(motiv==='planetarisk')add('stak-korte','Stak korte optagelser for sig','imageintegration','En lys kerne i en Planetary Nebula brænder let ud. Hvis du også har korte optagelser, så lav en særskilt master af dem.','Fx 10–60 sekunder til kernen og de lange til haloen.','Kontrollér i den lange master, om kernen er mættet. Er den ikke det, kan du springe over.');
 }
 if(start!=='strakt'){
  fase='klar';
  add('beskaer','Beskær kanterne','dynamiccrop','Fjern sorte og ujævne kanter. Både støjreduktion og stjernefjernelse kan lave fejl ved områder uden data.',mono?'Brug præcis samme beskæring på alle mastere.':'Skær kun det nødvendige væk.','Slå Auto STF til, og se efter mørke kiler langs kanterne.');
  add('koordinater','Find himmelkoordinaterne','imagesolver','Farvekalibrering og MGC skal vide, hvor billedet peger hen. Har WBPP allerede løst billedet, kan du springe over.','PixInsight 1.9.6 kan løse billedet uden at kende positionen (blind solving).','Kør AnnotateImage. Navnene skal passe med objekterne.',[['BlindSolver',built,'blindsolver']]);
  if(lum)add('saml-rgb','Saml R, G og B','channelcombination','Lav ét farvebillede af R, G og B. Hold luminansen'+(filter==='halrgb'?' og Hα':'')+' for sig selv.','RGB, med R, G og B i hver sin kanal.','Stjernerne må ikke have farvede kanter.');
  if(lum){spor('ud','L');if(filter==='halrgb')spor('ud','Ha')}
  if(motiv==='planetarisk'&&mono)add('hdr-saml','Kombinér korte og lange optagelser','hdrcomposition','Har du både korte og lange mastere, så saml dem, mens de er Linear. Så får du detaljer i både kerne og halo.','Gør det for hvert filter. Spring over, hvis kernen ikke er mættet.','Der må ikke være en synlig kant om kernen.');

  fase='bag';
  if(stoev||filament||motiv==='emission')add('gradient','Fjern gradienter uden at fjerne signal','multiscalegradientcorrection',(stoev?'Støvet fylder ofte hele billedet, så der er ingen tom himmel at måle på.':'Når tågen fylder billedet, er der ofte ingen tom himmel at måle på.')+' MGC sammenligner med en himmelreference i stedet. Kør SPFC først.',(filter==='dual'?'Vælg Dual narrowband. ':'')+'Kræver MARS-data, og at dit område er dækket.'+(mono&&smal?' Behandl hvert filter for sig.':''),'Kig på gradientmodellen. Ligner den '+maal+', så fortryd. Har WBPP allerede rettet gradienten, skal du ikke gøre det igen.',[['SPFC (køres først)',built,'spectrophotometricfluxcalibration'],['DBE med få punkter',built,'dynamicbackgroundextraction'],['GradientCorrection',built,'gradientcorrection']]);
  else add('gradient','Fjern gradienter','dynamicbackgroundextraction','Sæt cirka et dusin punkter på tom himmel. Hold dem væk fra '+(motiv==='galakse'?'galaksens svage yderarme og halo':'tågens svage ydre halo')+' og fra klare stjerner.'+(mono?' Genbrug de samme punkter på alle mastere.':''),'Vælg Subtraction. Start med Tolerance 1, og gå mod 2, hvis punkter bliver afvist.','Kig på baggrundsmodellen. Den skal være jævn og uden spor af motivet.',[['GradientCorrection',built,'gradientcorrection'],['MGC med MARS-data',built,'multiscalegradientcorrection']]);

  if(!smal)add('farvekalibrering','Kalibrér farverne','spectrophotometriccolorcalibration','SPCC bruger stjernernes kendte farver. Vælg '+(mono?'dine rigtige filtre og sensoren':'dit kamera og eventuelle filter')+'.',motiv==='galakse'?'Average Spiral Galaxy som hvidreference.':'Average Spiral Galaxy er et godt udgangspunkt. Vælg selv et baggrundsudsnit'+(stoev?' i det mørkeste område uden støv.':'.'),'Stjernerne skal gå fra blå over hvid til orange. '+(stoev?'Støvet må gerne være brunligt.':'Baggrunden skal være neutral.'));
  if(filter==='dual'){
   add('del-kanaler','Del i Hα og OIII','channelextraction','Dualbandfilteret lægger Hα i rød og OIII i grøn og blå. Træk kanalerne ud, og lav OIII af grøn og blå.','PixelMath: Hα = R. OIII = (G+B)/2. Er blå meget støjende, så prøv G alene.','Sammenlign Hα og OIII. De skal vise forskellige strukturer. Du får ikke SII uden et ekstra filter.',[['NB Extract',free,'https://www.lighthousesuite.org/'],['DBXtract',free,'pack:db'],['PixelMath',built,'pixelmath']]);
  }
  if(smal)add('saml-palet','Saml farvepaletten','channelcombination',filter==='sho'?'Læg SII i rød, Hα i grøn og OIII i blå. Det er udgangspunktet for Hubble-paletten.':'Læg Hα i rød og OIII i både grøn og blå.','Gem de enkelte kanaler, så du altid kan sammenligne.','SHO ser ofte meget grøn ud her. Det retter du i et senere trin. Brug ikke almindelig SPCC på den kunstige palet.'.replace(filter==='sho'?'':'SHO ser ofte meget grøn ud her. Det retter du i et senere trin. ',''));

  fase='skarp';
  const skarp=filament?'Hold skarpheden på 0,50–0,60. Hårde filamenter bliver let overbehandlet.':motiv==='galakse'?'Sharpen Nonstellar 0,70–0,90. Hold øje med ringe om kernen.':stoev?'Blødt støv kan tåle 0,90.':'Start ved 0,50–0,90, og sammenlign med originalen.';
  if(bxt)add('skarphed','Ret stjernerne og gør billedet skarpere','blurxterminator','Kør først Correct Only på dit Linear billede. Kør derefter igen med skarphed. '+(lum?'Behandl både L og RGB.':''),skarp+' Automatic PSF slået til.','Zoom til 1:1. Falske tråde eller ringe betyder, at værdien er for høj.',[['Deconvolution',built,'deconvolution']]);
  else if(motiv!=='moerk')add('skarphed','Gør billedet skarpere (kan springes over)','deconvolution','Mål stjernerne med DynamicPSF, og brug målingen i Deconvolution på '+(lum?'din Linear luminans':'dit Linear billede')+'. Det kræver et godt signal og en maske.','Få iterationer, fx 10–20, og beskyt baggrund og klare stjerner.','Spring over, hvis der kommer mørke ringe om stjernerne. Den betalte BlurXTerminator er langt nemmere.',[['DynamicPSF',built,'dynamicpsf'],RC.bxt]);

  add('stoej','Dæmp støjen, mens billedet er Linear',nxt?'noisexterminator':'mldenoise',(nxt?'NoiseXTerminator virker både før og efter strækket.':'MLDenoise er indbygget og har fået en ny model i december 2026. Den virker bedst på Linear billeder.')+(lum?' Behandl både L og RGB.':''),nxt?'Start med omkring 0,90 på fin støj og lavt på grov støj.':'Beskær kanterne først, og brug den nyeste model (v58.1). Den hentes på PixInsights downloadside.','Svage strukturer kan være opfundet af modellen. Tro kun på detaljer, der også ses i det ubehandlede billede.',nxt?[['MLDenoise',built,'mldenoise'],['DeepSNR',free,'pack:deep']]:[RC.nxt,['DeepSNR',free,'pack:deep'],['MultiscaleTGVDenoise',built,'multiscaletgvdenoise']]);

  fase='foer';
  add('skil-stjerner','Skil stjerner og motiv ad',sxt?'starxterminator':'mlstarextraction',(sxt?'Lav både et stjerneløst billede og et stjernebillede.':'MLStarExtraction er indbygget og lavet til Linear billeder. Kør den efter gradient og farver, men før strækket.')+(motiv==='galakse'?' Små galakser og lyse Hα-områder kan blive taget for stjerner.':''),(sxt?'Slå Unscreen fra, når billedet er Linear. ':'Gem stjernebilledet. ')+(smal?'De flotteste stjernefarver får du fra en kort RGB-serie. Har du en, så brug dens stjerner.':''),'Se stjernebilledet igennem. Ligger der dele af '+maal+' i det, så behandl uden stjernefjernelse.',sxt?[['MLStarExtraction',built,'mlstarextraction'],['StarNet2',free,'pack:sn']]:[RC.sxt,['StarNet2',free,'pack:sn']]);
  spor('ud','stjerner');

  if(smal)add('balance','Afbalancér farverne i smalbånd','linearfit','Hα er næsten altid stærkest. Det nemmeste valg er det gratis modul NarrowbandNormalization, som løfter OIII'+(filter==='sho'?' og SII':'')+' direkte på farvebilledet. Vil du kun bruge indbyggede værktøjer, så tilpas de enkelte kanaler med LinearFit, og saml dem igen.',filter==='sho'?'I NarrowbandNormalization: palet SHO, OIII- og SII-boost omkring 1,2 og SCNR omkring 0,9.':'I NarrowbandNormalization: palet HOO, og løft OIII gradvist.','Sammenlign med OIII-kanalen alene. Du må ikke løfte ren støj.',[['NarrowbandNormalization',free,'pack:nbn'],['PixelMath',built,'pixelmath'],['Foraxx-palet',free,'pack:foraxx']]);
  if(filter==='halrgb')add('ren-ha','Find den rene Hα','pixelmath','Hα-filteret fanger også almindeligt stjernelys. Træk det røde signal fra, så kun de lyserøde stjernedannende områder bliver tilbage.','Scripts gør det nemmest. I PixelMath: Ha - k*(R - med(R)), hvor k justeres, til galaksekernen forsvinder.','Kernen skal være næsten væk. Ellers bliver hele galaksen rødlig.',[['Automatic Continuum Subtraction',free,'pack:seti'],['Continuum Subtraction',free,'pack:toolbox']]);

  if(lysKerne)add('kerne','Dæmp den lyse kerne før strækket','hdrmultiscaletransform','Nyt i build 1727: HDRMultiscaleTransform har valget Linear og kan bruges, før billedet strækkes. Så brænder kernen ikke ud.',motiv==='planetarisk'?'Slå Linear til, og prøv 5–7 lag på det stjerneløse billede.':'Slå Linear til, og start med 7 lag.','Kernen skal have detaljer, men stadig være det lyseste. En grå, flad kerne er for meget.',[['HDRComposition af korte og lange',built,'hdrcomposition']]);

  fase='straek';
  const straek={galakse:'Hæv Dynamic Range Compression, hvis kernen er lys. Target Background omkring 0,10–0,20.',emission:'Dynamic Range Compression 0 og Target Background 0,10–0,20.',planetarisk:'Stræk forsigtigt. Den ydre halo løftes for sig i næste trin.',moerk:'Hold baggrunden lysere end normalt, så støvet får plads under den. Prøv Target Background 0,15–0,25.',refleksion:'Target Background 0,12–0,20. Hold farvemætningen lav nu, og øg den senere.',supernovarest:'Dynamic Range Compression 0. Target Background omkring 0,10–0,15 giver filamenterne kontrast.'}[motiv];
  add('straek','Stræk '+(lum?'L og RGB hver for sig':'det stjerneløse billede'),'multiscaleadaptivestretch','MultiscaleAdaptiveStretch er PixInsights nyere strækværktøj og et godt førstevalg. Slå skærmstrækket (STF) fra først.',straek,'Histogrammet må ikke være klippet i skyggerne. Gem en kopi, før du går videre.',[['GeneralizedHyperbolicStretch',free,'pack:ghs'],['Statistical Stretch',free,'pack:seti'],['HistogramTransformation',built,'histogramtransformation']]);
  if(motiv==='planetarisk')add('halo-loeft','Løft den svage ydre halo','rangeselection','Lav en maske, der beskytter den lyse kerne. Løft derefter kun de svage ydre dele'+(smal?', især i OIII':'')+' med CurvesTransformation.','Blød masken godt op, så overgangen ikke kan ses.','Sammenlign med din Linear master. Haloen skal kunne anes der også.',[['CurvesTransformation',built,'curvestransformation'],['GeneralizedHyperbolicStretch',free,'pack:ghs']]);
 }else{
  fase='klar';
  add('kopi','Begynd med en kopi','duplicate-image','Åbn en kopi af dit Non-Linear billede. Trinene til Linear billeder er sprunget over, fordi de ikke passer til et Non-Linear billede.','Vil du have det bedste resultat, så find din Linear stak frem og vælg den ovenfor.','Nulstil STF, så du ser billedet, som det er.');
  add('stoej-efter','Dæmp støj, hvis det er nødvendigt',nxt?'noisexterminator':'mldenoise','Støjværktøjerne kan også bruges på Non-Linear billeder, selv om de virker bedst på Linear billeder. Spring over, hvis billedet allerede er støjdæmpet.','Brug lav styrke.','Sammenlign svage detaljer med originalen ved 1:1. Støv og tåge må ikke komme til at se voksagtige ud.',nxt?[['MLDenoise',built,'mldenoise']]:[RC.nxt,['MultiscaleLinearTransform',built,'multiscalelineartransform']]);
 }

 fase='kontrast';
 const kontrast={
  galakse:['Fremhæv støvbånd og spiralarme','Beskyt baggrunden med en maske.','LHE: Kernel Radius 36–50, Contrast Limit 2,0 og Amount omkring 0,16–0,20.','Kernen må ikke få en mørk ring.'],
  emission:['Giv tågen struktur','Arbejd på det stjerneløse billede. Brug gerne en farvemaske, så kun de lyse gasområder påvirkes.','LHE: først Kernel Radius 64 med Amount op til 0,4 gennem en maske, derefter 216 med cirka 0,3.','Se efter grynet struktur i de svage områder. Så er styrken for høj.'],
  planetarisk:['Fremhæv skaller og tråde','Arbejd kun på selve tågen med en maske.','LHE: Kernel Radius 64, Contrast Limit 2,0 og Amount 0,2–0,4. Mindre radius til små tåger.','Skallerne skal være tydelige uden lyse rande.'],
  moerk:['Få støvet til at træde frem','Brug en stor skala. Det er formen på støvet, der skal frem, ikke små detaljer.','LHE: Kernel Radius omkring 230, Contrast Limit 2,0 og Amount 0,25.','De mørkeste dele må ikke blive helt sorte. Der er stadig støv i dem.'],
  refleksion:['Giv støv og blå tåge dybde','Brug en stor skala til støvet og en mindre til det blå område om stjernen.','LHE: Kernel Radius omkring 230 og Amount 0,25 til støvet.','Overgangen mellem den blå tåge og støvet skal være blød.'],
  supernovarest:['Gør filamenterne tydelige','Arbejd på det stjerneløse billede med en maske om filamenterne.','LHE: Kernel Radius 48–64, Contrast Limit 2,0 og Amount omkring 0,2.','Filamenterne må ikke få mørke kanter.']}[motiv];
 add('kontrast',kontrast[0],'localcontrasttransformation','LocalContrastTransformation er helt nyt i build 1727 og giver lokal kontrast uden ringe om stjerner. '+kontrast[1],'Start svagt, og brug realtidsvisningen. Har du en ældre version, så brug '+kontrast[2],kontrast[3],[['LocalHistogramEqualization (LHE)',built,'localhistogramequalization'],['HDRMultiscaleTransform',built,'hdrmultiscaletransform']]);

 const farve={galakse:'Øg mætningen lidt. Kernen er gullig, armene blålige og stjernedannende områder lyserøde.',emission:smal?'Brug en varm og en kold farvemaske, og justér hver farve for sig med CurvesTransformation.':'Hα er rød. Øg mætningen i små trin, og undgå at alt bliver ensfarvet rødt.',planetarisk:'OIII er blågrøn og Hα rød. Bevar forskellen mellem den indre og ydre del.',moerk:'Støvet er brunt og gråligt. Løft mætningen forsigtigt gennem en maske for de varme farver.',refleksion:'Brug en maske for de kolde farver til det blå og en for de varme til støvet.',supernovarest:'Hold de røde og blågrønne filamenter adskilt med hver sin farvemaske.'}[motiv];
 add('farver','Finjustér farverne','curvestransformation',farve,'Brug S-kurven til mætning. Små ryk på 0,02–0,05 ad gangen.',filter==='sho'?'Fjern kun grøn med måde. En del af den er ægte Hα.':'Baggrunden skal stadig være næsten neutral.',[['ColourMask',free,'pack:mask'],['ColorSaturation',built,'colorsaturation'],['SCNR',built,'scnr']]);
 if(motiv==='moerk'||motiv==='galakse')add('moerke-baand','Forstærk de mørke bånd','darkstructureenhance','Et lille script, der gør mørke støvbånd lidt mørkere. Brug det med måde.','Start med Amount omkring 0,2–0,3.','Støvbåndene skal have dybde og må ikke se malede ud.');

 if(start!=='strakt'){
  if(lum)add('luminans','Læg luminansen på farverne','lrgbcombination','L giver detaljerne, og RGB giver farverne. Begge skal være Non-Linear og stjerneløse.','Vælg kun L, og brug den på RGB-billedet. L og RGB skal have nogenlunde samme lysstyrke.','Bliver farverne blege, er L strakt for hårdt i forhold til RGB.');
  if(lum)spor('ind','L');
  if(filter==='halrgb')add('ha-til-galakse','Tilføj Hα til galaksen','pixelmath','Bland den rene Hα ind i farvebilledet, så stjernedannende områder lyser op.','Læg den kun til den røde kanal, fx R + 0,3*Ha, på dit Non-Linear billede. Start med et lille bidrag.','Kernen og stjernerne må ikke blive røde.',[['NBColourMapper',free,'pack:nbcm'],['Combine Ha with RGB',free,'pack:toolbox'],['NBRGBCombination',free,'nbrgbcombination']]);
  if(filter==='halrgb')spor('ind','Ha');
  fase='slut';
  add('stjerner-paa','Stræk stjernerne og læg dem på igen','pixelmath','Stræk stjernebilledet for sig, og mindre end motivet. Læg det derefter oven på det færdige stjerneløse billede.','PixelMath: ~(~stjerneloes*~stjerner), med navnene på dine to billeder. Slå Rescale result fra.',motiv==='moerk'?'Tætte stjernefelter kan overdøve støvet. Prøv svagere stjerner.':'Stjernerne skal have farve og må ikke dominere.',[['Star Stretch',free,'pack:seti'],['ImageBlend',free,'https://cosmicphotons.com/scripts/'],['ArcsinhStretch',built,'arcsinhstretch']]);
  spor('ind','stjerner');
  if(motiv==='planetarisk'||filament)add('stjernehaloer','Fjern haloer om klare stjerner (ved behov)','starhaloreducer','OIII-filtre giver ofte ringe om klare stjerner. Ret kun de stjerner, der forstyrrer.','Arbejd på en kopi af stjernebilledet, eller ret haloen i din Linear OIII-kanal med HalolessAI.','Der må ikke være mørke huller efter haloen.',[['HalolessAI',paid,'https://www.lighthousesuite.org/'],['Halo-B-Gon',free,'pack:seti']]);
 }
 fase='slut';
 add('gem','Gem master og delingskopi','save-as-xisf','Gem en XISF-master og et projekt, så du kan vende tilbage. Lav derefter en kopi til deling.','16-bit TIFF til videre redigering og JPEG i sRGB til deling.','Åbn kopien uden for PixInsight, og se efter farver og for mørke skygger.',[['TIFF, PNG og JPEG',built,'save-as-tiff-png-jpeg'],['Save Project',built,'save-project']]);
 return out;
}
