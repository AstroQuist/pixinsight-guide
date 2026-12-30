// Udvalgte vejledninger pr. motiv. kamera: farve, mono eller begge. dato: år-måned for udgivelsen, så vidt den er oplyst.
const guidesChecked='30. december 2026';
const objectGuides={
 galakse:[
  ['From Budget Galaxy Setup to Finished Image','https://www.youtube.com/watch?v=HfTJfY3Enqk','video','begge','2026-05','Hele vejen fra lineær master til færdig galakse. Henvender sig til din første galakse.'],
  ['LRGB: behandl en galakse fra stak til farve','https://deep-space-astronomy.ch/en/tuto-lrgb-pixinsight-traiter-galaxie-assemblage-couleur-2026/','artikel','mono','2026-09','Trin for trin med RGB, maske om galaksen og luminans til sidst.'],
  ['M104 Sombrerogalaksen · hele forløbet','https://cosgrovescosmos.com/image-processing/m104-process-2026','artikel','mono','2026-05','Meget detaljeret LRGB-forløb med støvbånd, lys kerne og halo. Bruger RC Astro og Photoshop.'],
  ['M51 med Hα og LRGB','https://www.youtube.com/watch?v=FXKmnJLW8hk','video','mono','2025-07','Fuldt HaLRGB-forløb i PixInsight.'],
  ['M31 fra bunden','https://www.youtube.com/watch?v=AXPzTjWtVvA','video','begge','','Næsten to timers gennemgang fra holdet bag Lighthouse.'],
  ['OSC Processing Workflow · Galaxies','https://www.youtube.com/watch?v=WuUSyD9Gtek','video','farve','2024-04','Ældre, men målrettet farvekamera. Brug de nyere værktøjer fra trinene her.'],
  ['Hα-udtræk til M31 og M33','https://www.youtube.com/watch?v=m1rGPlA389E','video','farve','2026-03','Kontinuumsubtraktion med Seestar-data.']],
 emission:[
  ['OSC Hubble Palette med dualbandfiltre','https://www.youtube.com/watch?v=t_hU3cHkKHI','video','farve','2025-09','SHO med farvekamera og to dualbandfiltre.'],
  ['HOO med farvekamera og dualband','https://televue.com/televueopticstalk/2026/08/26/tele-vue-np101is-imaging-over-central-maryland/','artikel','farve','2026-08','Hjertetågen forklaret trin for trin.'],
  ['PixInsight OSC Core Workflow','https://brettjoastro.co.uk/pdf/pixinsight-osc-core-workflow.pdf','artikel','farve','','Kort huskeseddel med startværdier. Bruger RC Astro.'],
  ['Sadr-regionen i SHO · hele forløbet','https://cosgrovescosmos.com/image-processing/sadr','artikel','mono','2026-08','SHO med RGB-stjerner, farvemasker og lokal kontrast. Bruger RC Astro og Photoshop.'],
  ['Smalbånd til SHO, HOO og HSO','https://www.youtube.com/watch?v=hBZ2E87eKQ4','video','begge','2026-04','Dave Stearn viser både mono og farvekamera med Bill Blanshans scripts.'],
  ['Tåge i 12 trin og 12 videoer','https://nightskypics.com/pixinsight-tutorial/','artikel','mono','2025-11','God til begyndere. Ét værktøj pr. video.']],
 planetarisk:[
  ['Sh2-188 Rejetågen · hele forløbet','https://cosgrovescosmos.com/image-processing/sh2-188','artikel','mono','2026-12','Helt ny gennemgang af en svag planetarisk tåge i SHO med RGB-stjerner. Bruger RC Astro og Photoshop.'],
  ['Lys kerne og svag halo · Blue Snowball','https://www.youtube.com/watch?v=1q4ARG7GuFo','video','mono','2025-10','HDRComposition, GHS og HDRMultiscaleTransform på en overbelyst kerne.'],
  ['Caldwell 55 med ydre OIII-halo','https://www.astroworldcreations.com/image-details/c55','artikel','mono','2026-11','Kernen erstattes med korte optagelser, så både kerne og halo ses.'],
  ['Saturntågen: strålespor og OIII','https://www.youtube.com/watch?v=vT3vDC1grpA','video','begge','','Retter strålespor med SpikelessAI, som er et betalt modul.'],
  ['Smalbånd til SHO, HOO og HSO','https://www.youtube.com/watch?v=hBZ2E87eKQ4','video','begge','2026-04','Generelt om smalbånd med både mono og farvekamera.'],
  ['Dualband med farvekamera','https://www.youtube.com/watch?v=-vxxwZj4FAo','video','farve','2025-01','Generelt dualbandforløb. Jeg fandt ingen ny guide, der kun handler om planetariske tåger og farvekamera.']],
 moerk:[
  ['Master Dark Nebulae med øvedata','https://www.youtube.com/watch?v=uuMITnhvSLQ','video','begge','2026-03','Fuldt PixInsight-forløb. Du kan hente data og følge med.'],
  ['NGC 7129 og støvet i Cepheus','https://cosgrovescosmos.com/image-processing/ngc7129','artikel','mono','2026-08','LRGB med mørkt støv, refleksionståge og lokale masker. Bruger RC Astro og Photoshop.'],
  ['Dark Nebula Workflow med gratis data','https://www.youtube.com/watch?v=xOvDq0rCwJI','video','begge','2024-12','Barnard-motiv med data til øvelse.'],
  ['MARS og MultiscaleGradientCorrection','https://www.youtube.com/watch?v=YcIWuOyH-n8','video','begge','2025-03','Gradienter i felter uden fri himmel.']],
 refleksion:[
  ['NGC 7129 Rosenknoptågen · hele forløbet','https://cosgrovescosmos.com/image-processing/ngc7129','artikel','mono','2026-08','Blå refleksionståge i støv med kolde og varme farvemasker. Bruger RC Astro og Photoshop.'],
  ['MARS og MultiscaleGradientCorrection','https://www.youtube.com/watch?v=YcIWuOyH-n8','video','begge','2025-03','Vist på IC 447 med LRGB og Hα.'],
  ['Iristågen med HDRMultiscaleTransform','https://www.youtube.com/watch?v=cRuMcRjeZG0','video','begge','2021-07','Ældre video om at få detaljer frem i den lyse, blå kerne.'],
  ['Ultimate Reflection Nebula Processing','https://telescope.live/tutorials/ultimate-reflection-nebula-processing-pixinsight','artikel','mono','','Masterclass med Warren Keller. Ligger hos Telescope Live og kan kræve abonnement.'],
  ['PixInsight OSC Core Workflow','https://brettjoastro.co.uk/pdf/pixinsight-osc-core-workflow.pdf','artikel','farve','','Grundforløb til farvekamera med råd om blødt støv. Bruger RC Astro.']],
 supernovarest:[
  ['Stjernehaloer i Slørtågen','https://www.youtube.com/watch?v=_xd-cyYeRdM','video','begge','','Retter en kraftig halo i Slørtågen.'],
  ['PixInsight OSC Core Workflow','https://brettjoastro.co.uk/pdf/pixinsight-osc-core-workflow.pdf','artikel','farve','','Har råd om skarphed på hårde filamenter. Bruger RC Astro.'],
  ['Smalbånd til SHO, HOO og HSO','https://www.youtube.com/watch?v=hBZ2E87eKQ4','video','begge','2026-04','Både mono og farvekamera.'],
  ['OSC Hubble Palette med dualbandfiltre','https://www.youtube.com/watch?v=t_hU3cHkKHI','video','farve','2025-09','SHO med farvekamera og to dualbandfiltre.'],
  ['Sådan fjerner du OIII-haloer','https://www.youtube.com/watch?v=42i8v1PYyio','video','mono','2026-01','Haloer om klare stjerner i smalbånd.']]
};
const newsGuides=[
 ['Officielt: PixInsight 1.9.6 build 1727','https://pixinsight.net/dev/index.php?articles/pixinsight-1-9-6-build-1727-released.38/'],
 ['Officielt: MLDenoise v58.1','https://pixinsight.net/dev/index.php?articles/mldenoise-v58-1.37/'],
 ['Officielt: MLStarExtraction v517','https://pixinsight.net/dev/index.php?articles/mlstarextraction-v517.39/'],
 ['Gennemgang af build 1727','https://scopetrader.com/pixinsight-1.9.6-build-1727/'],
 ['Video: MultiscaleAdaptiveStretch','https://www.youtube.com/watch?v=ljqHHCXpWh4']
];
