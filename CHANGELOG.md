# Ändringar

Versionen står i appen (Settings, längst ner) och i `APP_V` i `src/js/01-core.js`. `npm run build` sätter samma version i `sw.js`.

## Releaseflöde
1. Ändra i `src/` (aldrig direkt i `index.html`, den byggs).
2. Höj `APP_V` och skriv vad som ändrats här.
3. `npm run release` bygger och kör kontroll, enhetstester och röktester. Allt ska vara grönt.
4. Commit `vX: …` och push. GitHub Actions kör samma tester igen.

## v3.38
- **Tangentbordet på iPhone:** raden gled upp och sedan ner igen. iOS uppger en förskjutning (`visualViewport.offsetTop`) som redan är inräknad i radernas läge, så appen räknade den två gånger, och i v3.37 kunde den hoppa mellan två lägen. Förskjutningen används inte längre på iPhone: radens plats i dokumentet räknas mot sidans scroll och den inbyggda höjden. Det blir en enda mjuk glidning som aldrig vänder.

## v3.37
- **Raden man skriver i stannar alltid på samma höjd på iPhone**, tydligt ovanför Safaris list, i samma stund som man trycker och innan man skrivit något. Höjden är inbyggd per iPhone-storlek. Det telefonen uppger får bara lyfta raden högre, aldrig sänka den. Flyttar iOS sidan själv glider raden tillbaka, och har man dragit bort den kommer den tillbaka när man skriver. Fungerar även när telefonen utger sig för att vara en Mac.

## v3.36
- **Tangentbordet i hemskärmsappen:** raden hamnade bakom tangentbordet. iOS uppger där en höjd som är en statusrad (59) för låg, och räknar från iOS 26 inte in listen med pilar och bock (58). Appen gled därför upp rätt och sedan ner igen när telefonen sa till. Nu rättas höjden (`kbFix`), även den som redan sparats, och gäller också rutor längst ner.

## v3.35
- **Tangentbordet:** raden glider till sin plats direkt i trycket, även allra första gången, och ligger still innan man skrivit något. Appen har tangentbordets höjd för varje iPhone-storlek från början. Den riktiga höjden sparas sedan, för bokstäver och siffror var för sig, och några pixlars skillnad glider in mjukt.
- **Rutor längst ner** glider upp samtidigt som tangentbordet i stället för att hoppa upp efteråt.
- **iOS 27.3** (beta) börjar följa `interactive-widget`. Den är nu `resizes-visual`, annars hade sidan krympt och glidningen slutat fungera.

## v3.34
- **Blinket i svepet är borta:** Steps gula lyste igenom hela raden i en bildruta innan den klipptes till sin plats. Dessutom slogs radens suddfilter av när svepet började, och i Safari försvann då ett vitt sken bakom texten på rader med checkar. To-do-raderna har inget suddfilter längre, det syntes ändå inte.
- **Delete är smalare:** en femtedel av raden i stället för en fjärdedel. Steps är lika bred som förut.
- **Ikonerna** ligger i mitten av sina ytor, med de rundade kanterna inräknade.

## v3.33
- **Svepet är en enda ruta:** raden, Steps och Delete ligger i samma ruta som to-don och delar dess kontur. Knapparna har inga egna hörn, kanter eller toningar.
- **Rena färger:** Delete har appens ursprungliga röda och Steps är orangegul. Ersätter toningarna i v3.32.

## v3.32
- **Steps och Delete har sina riktiga färger igen:** gult och rött som i v3.30, med mörka ikoner. Ytorna ser genomskinliga ut utan att vara det: Deletes röda skymtar genom det gula, ljuset faller in uppifrån och kanten är en tunn ljus linje. Ersätter glaset i v3.31.

## v3.31
- **Svepet är omritat:** raden, Steps och Delete ritas i samma bildruta och möts exakt i varje läge. Förut läckte Steps färg fram som en hårfin linje längs radens överkant, och knapparna kunde släpa efter raden.
- **Samma glas:** Steps och Delete är lika genomskinliga som to-do-rutan, med samma ljuskant, i orange och rött. Ikonerna har samma färg, ljusare.
- **Ta bort:** det röda glider över Steps och följer raden ut till vänster i en enda rörelse.
- **Ringen** på en to-do med checkar är lika tunn som den vanliga ringen (2 px, förut 2,6).

## v3.30
- **Steps i svepet** bockade av raden på telefonen i stället för att lägga till checkar. Raden gled tillbaka in under fingret innan trycket hann räknas. Nu ligger svepet stilla tills man trycker klart.
- **Färg och ikoner:** Steps är gul med Deletes röda genomskinande, alltså orange. Båda har ikon i stället för text. När man tar bort glider samma soptunna in i mitten.
- **Tangentbordet:** raden man skriver i glider alltid mjukt till precis ovanför tangentbordet, på alla sidor, och följer med när texten blir flera rader eller när checkar läggs till. Sidan går tillbaka när man är klar.

## v3.29
- **Skriv direkt på plats:** ingen ruta kommer upp när man lägger till eller ändrar text. Ett tryck på pluset låter en tom rad växa fram ur knappen, redo att skriva i. Raden sparas med Done eller ett tryck utanför. En tom rad glider tillbaka in i pluset, och tömmer man en gammal text kommer den tillbaka. Texten står stilla när den blir skrivbar.
- **Gäller:** to-dos, imorgon, checkar, ditt why, dagligt mål, lön och lönedag, fakturor, fasta kostnader, intäkter, affärsmålets steg, övningar och personbästa.
- **Ekonomin:** knappen "Fixed costs" heter "New fixed cost" och en gammal kostnad ändras direkt i listan. Man skriver där man trycker: dagen, namnet eller beloppet. Krysset tar bort, med Ångra.
- **Lönedagen:** frågan är en rad i Finances i stället för en ruta. Krysset döljer den till nästa månad.
- **Gym:** en ny övning är ett kort som växer fram. Prickarna gör namnet skrivbart och fäller ut set och Ta bort. Ett personbästa skrivs på sin pelare och ett nytt reser sig nerifrån.
- **Fixat:** siffrorna under gymposen tonades in på nytt varje gång sidan ritades om.

## v3.28
- **Checkar i to-dos:** håll in en to-do och välj "Add steps". Ringen till vänster delas i lika många bitar som checkar, och klara checkar är gröna bitar. Tryck på raden så glider bitarna ner och blir checkarnas cirklar, tryck igen så går exakt samma rörelse baklänges. Det går att vända mitt i utan hopp. Rörelsen tar en sekund och har två tydliga steg: biten glider ner till sin check och ritar sedan klart sin egen cirkel. Mellanrummen i ringen är små och lika stora oavsett antal. Den översta biten hör till den översta checken, så att bitarna aldrig korsar varandra.
- **Svep:** svep en to-do åt vänster så finns Steps bredvid Delete. Ett tryck glider raden tillbaka medan den fälls ut, redo att skriva. Kanterna mellan raden och knapparna passar exakt, utan skarv bakom glaset.
- **Pluset** under To-do ligger nu direkt under det som är kvar att göra och ovanför de avklarade. En ny to-do hamnar precis ovanför pluset (förut överst).
- **Klart:** den sista checken gör hela to-don klar, och ett tryck på ringen gör allt klart på en gång. To-don räknas som en i dagens ring. Öppnar man den igen är checkarna som de var innan.
- **Notisen "+0.3% today"** efter morgonfrågorna är borta. Ringen visar det redan.
- **Ändra eller ta bort en check:** håll in den. Checkarna följer med i arkivet, backup och import.

## v3.27
- **Citaten är borta** ur hela appen, även citatet i guiden. I bilden på Edge står ditt why i stället, stort, centrerat och i samma stil som citaten hade, med frågan "Why are you doing this?" under. Tryck på det för att ändra.
- **Varför-frågan:** "Same as last time" är ersatt av dina tre senaste olika svar, som droppar av flytande glas där bilden syns igenom och bryts mot kanten. De är bara så breda som texten och har samma typsnitt som ditt why, så att de inte liknar skrivfältet. De rinner ner ur skrivfältet, och den man väljer glider upp och blir svaret. Done tar förklaringens plats när man skriver, så att inget hoppar.

## v3.26
- **Habits:** söndagarnas datum låg på fel plats överst (solen i When delade klassnamnet `.sun` med söndagarna). Solen heter nu `.qsun`.
- **Morgonfrågorna:** dagens viktigaste sak → solen → två saker till om man vill (tomt = Skip) → varför. Förklaringen är nu att det blir lättare att göra det när man vet varför.
- **Regnbågsringen:** frågorna öppnas med en regnbågsring som växer från ingenting till ramen i en enda rörelse. När allt är besvarat går samma sak baklänges till en liten ring, checken ritas i grönt på det frostade glaset och allt flyger till dagens ring. Ringen är fylld med samma frostade glas hela vägen, utan glipa, och ritas om i varje bildruta så att den alltid är skarp. Krysset stänger samma väg. Bilden ligger helt still bakom: samma element, mått och läge hela tiden.
- **Regnbågens färger:** ringen och ramen har brandfärgerna (sand, lila, blå, grön) hela vägen, i stället för en vanlig regnbåge. Det vita skimret i ramen är svagare, annars blev färgerna bleka.
- **Bilder** sparas i 2000 px i stället för 1200 (gäller bilder man lägger till från och med nu), så att de är skarpa på telefonen.
- **Fler bilder:** det gick inte att lägga till bilder när telefonen stängt databasen i bakgrunden. Nu öppnas den på nytt (gäller all sparning). En bild som inte går att läsa stoppar inte de andra, och felet sägs rakt ut.
- **Bilden bakom:** utan egen bild försvann hela kortet bakom frågorna. Nu ligger det alltid kvar. Bilden har ingen mörk toning alls, texten har bara skugga.
- **Ingen bild än:** under pluset står "Add a photo" / "Lägg till en bild". Pluset krymper när citatet är långt, så att inget krockar.
- **To-do:** tom lista har ett glansigt plus i texten och hela raden går att trycka på. Stora pluset finns bara när det finns något på listan.
- **Varför-frågan:** förklaringen ligger längst ner i rutan. Checken avtäcks med ren förflyttning, utan hack.
- **Habits:** man håller in rutan för att ta bort en avbockning, på alla habits. Ett tryck på en klar ruta säger hur man gör. Exemplen och hjälptexten låg kvar bakom när man redigerade en habit, och fälten var hoptryckta (klassen `.ped` delades med personbästa, heter nu `.prform`). Redigeringen öppnas och stängs långsammare: namnet i raden blir textfältet, rutorna byter färg på plats och resten viks ut, sedan samma väg tillbaka.
- **Språk:** varje språk visar sitt lands flagga.

## v3.25
- **Ringen och To-do är två tydliga delar:** raden med to-dos, Questions och habits ligger under ringen, och sedan kommer luft innan To-do.
- **Pluset i To-do** sitter mitt under rubriken i en mildare grå i stället för svart till höger.

## v3.24
- **Ringen, habits:** habits-delen blir hel först när tre habits är klara. Utan klara habits går ringen aldrig att fylla. To-dos fyller inte längre habits-delen.
- **Tryck på ringen:** på en ring som inte är full visas delarnas namn i grått längs ringens utsida i ett par sekunder.
- **Morgonfrågorna, en tredje fråga:** "Why are you doing this?" efter vad och när, varje dag, med en rad om varför den ställs. "Same as last time" återanvänder förra svaret. Senaste svaret syns överst på Edge.

## v3.23
- **Playbook i klart glas:** designen från Claude Design, godkänd av ägaren. Ofärgat fasat glas utan ledstrip, med svagare glans och lite genomskinlighet i allt vitt (`--pbwh`). Liten gul ikon ovanför namnet i stället för en stor i bakgrunden.
- **Ringen har alltid tre block:** när allt är klart växer alla tre in i gluggarna samtidigt, i ringens gröna. Den blir aldrig vit och är aldrig två bitar.
- **Morgonfrågorna:** rutan är genomskinligt, frostat glas. Det svarta bakom tonas bort så länge frågan är öppen.
- **Fält:** konturen när man trycker i ett fält ligger innanför kanten. Den klipptes av på sidorna i första frågan.

## v3.22
- **When? är en sol:** man drar solen över himlen och himlen, solen och ljuset på hela skärmen följer med från morgon till kväll. Solen börjar där den är just nu (Now) och tid som gått går inte att välja. Släpper man glider den till mitten av Morning, Lunch, Afternoon eller Evening.
- **Ringen, ny form:** tre tjocka block med raka ändar och smala, jämnbreda gluggar. Alla block fylls medsols. När hela ringen är klar växer varje block medsols in i gluggen framför sig, en efter en, och sedan kommer 1 %.
- Ändra ett svar: samma två skärmar som på morgonen, med solen som andra steg.

## v3.21
- **Playbook, nytt glas:** klart, fasat glas med ljus ytterkant, mjuk skugga innanför och skugga under rutan. En varm ledstrip sitter i fasens överkant och lyser ner i rutan. Den sneda reflexen och ljuspunkterna från v3.20 är borta.
- **Morgonfrågorna:** ägaren valde version A (vad + när). Första skärmen är bara ett tomt fält, utan förslag. "Choose from To-do" visar den egna listan om man vill välja där.

## v3.20
- **Playbook i glas:** rutorna är mörkt glas med ljus kant, två ljuspunkter och en sned reflex. Alla har samma form och sidans gula i kant, ikon och ett svagt sken nertill. Färgväljaren i rutans redigering är borta. Rutans gamla färg finns kvar i datan.
- **Morgonfrågorna:** en fråga per skärm. Tryck på en sak ur To-do eller skriv den, tryck på när, klart.
- **Your why** skrivs en gång och syns överst på Edge i stället för att frågas varje morgon. Senaste svaret följer med.

## v3.19
- **Playbook, ny struktur:** sidan börjar med "Right now" (en sak som passar tiden på dagen, startas med ett tryck), sedan "What do you need?" (rutorna, lägre så att fler syns samtidigt) och "What works for you" (reglerna som hjälpt, med prickar).
- **Playbook, öppen ruta:** välj läget (stressed, angry …) och rutan visar en sak att göra och en knapp. "More to try", plusknapparna på förslagen och svep på regler är borta. Ny regel och ändra regel är samma ruta.
- "Not really": en färdig regel får två chanser innan den tas bort. Egna regler tas aldrig bort av sig själva.
- **Morgonfrågorna:** två i stället för tre. Discipline och Growth ligger i första frågans text och fält. Gamla svar finns kvar.
- **Ringen:** to-dos räknas bit för bit (2 av 3 ger två tredjedelar av sin del), från samma datum som ringens tre delar.
- **Sviten** kräver minst en hel del av ringen per dag.
- Sidtitlarna Personal bests, Body weight och Cash flow är engelska även på svenska.
- Guiden: rutan i Playbook stängdes när man tryckte på Continue, så att nästa steg pekade på ingenting. Fixat.

## v3.18
- **Playbook:** en öppen ruta visar en sak att göra direkt. Andning i Calm, fokustimer i Focus, och Wind down skriver till Tomorrow. "Did it help?" i stället för tummen, tre fler färdiga regler per ruta och "Make it a habit".
- **Playbook på Edge:** ett förslag i rätt stund (kväll utan plan, dagen efter en miss, inget avbockat efter kl. 12), högst en gång per dag och läge.
- **Ringen** i tre delar: frågor, to-dos och habits. Gäller från och med uppdateringen, gamla dagar räknas inte om.
- **Morgonfrågorna:** tre korta steg i stället för fyra, en viktigaste sak och när du gör den. Går att stänga.
- **Habits:** grönt ljus från dagens ruta när habiten är klar.
- **Gym:** muskelgrupper, poser och övningsnamn är engelska även på svenska.

## v3.17
- Språk: Settings har fått raden Language. Engelska är standard, svenska finns för hela appen (texter, citat, guiden, datum, decimalkomma, skärmläsartexter). Sidornas namn (Playbook, Habits, Edge, Gym) är alltid engelska. Fler språk läggs till med en ordlista till.
- Svenska rester borttagna ur den engelska appen: "Vinsttrappan" heter Goal ladder, "Namn" i Playbook, "Dag 1" och "En miss" i guiden, förvalt fakturanamn och flera skärmläsartexter.
- Tekniskt: `$t()`/`$l()` i `00-lang.js`, svensk ordlista i `00-lang-sv.js`, nya tester för språkbytet.

## v3.16
- Gym: muskelgrupperna visar posen inzoomad på muskeln man valt (`POSE_ZOOM`): bröst, rygg, armar och axlar, mage eller lår. Figuren växer in i zoomen i samma morph som förut och tillbaka igen. Resten av kroppen tonas bort upptill och nedtill med en mask på `.gpw`, och samma mask följer med i morphen (`poseMorph`).
- Linjerna i posen tunnas med en mask (`poseThin`) så att de inte blir tjocka av zoomen.
- Statistiken (dagar i veckan, dagar sedan sist) ligger på en rad under posen i stället för bredvid, eftersom den inzoomade figuren fyller bredden.

## v3.15.6
- To-do: raderna sätter sig ihop ännu mjukare när något bockas av, tas bort eller rensas. Glidet är längre (560–900 ms i stället för 380–680) och blocken startar 40 ms efter varandra uppifrån och ner, så listan sätter sig som en mjuk våg.
- Gym: den genomskinliga fyllningen syns inte längre direkt när figuren kommer in. Den kommer in osynlig och suddig och tonar in till skarp medan konturen ritas (`gFillIn`). En suddig kopia av bara fyllningen ligger bakom figuren med ett fast CSS-filter och tonas fram och bort; bara opacitet animeras (inga filter-animationer).

## v3.15.5
- Gym: figurens fyllning är mycket mer genomskinlig (`--figf` 3 % vit i stället för 8,5 %). Gäller allt som delar fyllningen: figuren, posefigurerna, vågen, kronan och stängerna på gymstarten (marklyft och pull-ups) och deras kopior i morpharna.

## v3.15.4
- Allt glider, inget hoppar: när to-do-listan ändras glider även allt under den (Clear-knappen, Tomorrow, Your journey, kostnadskortet) på plats. Förut hoppade det på en bildruta: 310 px vid rensning av 3, 132 px för Tomorrow, 82 px vid borttagning, 64 px när Clear-knappen kom/försvann. `flipRender()` gäller nu alla block i `#app` och animerar CSS-egenskapen `translate` (krockar inte med blockens egna `transform`). Längre sträcka = lite längre tid (380–680 ms).
- Lugn rensning: raderna bockas en i taget, lyfts sedan ut (`ghost()`, fast lager) och glider åt höger medan allt under glider upp på deras plats samtidigt. Ingen tom lucka. Samma sak vid borttagning (svep vänster) och när Tomorrow stängs.
- Efter rensning syns bara Ångra-bubblan (inget kvittokort och ingen konfetti).
- Haptik på iPhone: `vib()` använder Capacitors Haptics i iOS-appen (urvalsklick, lätt/mellan stöt, lyckat-signal), annars `navigator.vibrate` som förut. Nytt beroende `@capacitor/haptics`, kräver `npm install` + `npm run ios` på Macen.
- "Clear N done" rullar siffran mjukt.
- Ett rörelsespråk: 31 olika easing-kurvor blev 5 utanför gymmet: ut `.23,1,.32,1`, fjäder `.32,.72,0,1`, mjuk in-ut `.65,0,.35,1`, lämnar `.4,0,1,1` och en studs (Edge-ringen). Gymmets morphar är orörda (sömlöst finjusterade, spegelvända par).
- Habits: "Start with one"-förslagen tonas bort och resten glider. Kvittokortet tonas bort när man trycker på det.
- Redan visade block gör inte sin intoning igen när listan ritas om.

## v3.15.3
- Habits: vågen är tydligare (större) och lite långsammare.
- Hjältebilden på Din edge har ingen vit tonad kant.
- Gym-introt ritar konturen genom samma tunn-mask som linjerna (inga gamla tjocka linjer).
- Hover i gym fyller från formens mitt och ut på 0,7 s och drar ihop sig mot mitten när den släpps (clip-path circle på `.zf`).
- Gym: kronans hover är samma guld som konturen.
- Morphen till Deadlift: stångändarna sitter kant i kant mot skivorna på båda sidor och mittstången ligger hel mellan kragarna hela vägen (krymper inte, inget glapp).
- Morphen till Pull-ups: inga delar ligger omlott i startläget (fästet slutar vid blocket, stången går från block till block), så inga linjer syns genom de genomskinliga formerna.
- Ekonomin: Private/Business-texten byter bara mellan grå och svart när pillret glider (ingen konstig färg på vägen).
- Gym: muskelgrupperna går att trycka på igen. Hover-klippet tog även träffytan; nu tar en osynlig oklippt kopia (`.zh`) trycket. Nytt test.
- Sidbyten: fjädern går ända in (släpps vid 0,02 px i stället för 0,4 px), så sista bilden hoppar inte.
- Loadern: flygande Edge skalas efter bokstavsstorleken (landade 10 % för stort) och toppens Edge tonas inte in igen efteråt (blinkade och hoppade upp 10 px).
- Muskelgruppernas morph: posen har sin grå fyllning med sig, toningen drivs i JS (WAAPI-toning på SVG-gruppen ritades suddigt), konturen är borta före bytet och kopian får figurens `--fw`.
- Marklyft/Pull-ups: den skuggade stången tonar in ovanpå den stillastående morfen de sista 10 % (och ut de första 10 % baklänges) i stället för ett hårt byte.

## v3.15.2
- Premiumkänsla: grå ytor (`--s2`: knappar, kort, flikar, chips, rutor, to-do-raderna) är lite genomskinliga och får färg av sidans moln.
- Gym: allt svart i figuren och ikonerna (våg, stänger, krona, posefigurerna) är grått och genomskinligt (`--figf`). Figurens vita linjer är tunnare (krymps med en mask, oberoende av skärmens upplösning), konturer 1,5 px. Kronan har tjockare linje. Golvet går inte bakom vågen.
- Kopior av figuren i övergångarna får egna id:n (`figUniq`), annars försvinner maskade linjer när originalet döljs.
- Gröna ringen på Edge har ett tydligare grönt sken.
- Habits: lika litet utrymme mellan habits uppåt/neråt som mellan dagarna i sidled (5 px). Kraftigare, längre och mjukare våg när man trycker.
- Playbook: starkare och något ljusare gul bakgrund.
- Skivstången: skivorna sitter tätt utan mellanrum, en bredare krage tätt innanför första skivan, kragen och stången är en form i ikonen (ingen linje emellan). Stången syns bara där skivorna inte täcker (ingen stång genom de genomskinliga skivorna).
- Runda 3: grå ytor är vit ton med 8,5 % täckning (`--s2`), så bakgrunden syns tydligt igenom (to-do-raderna hade egen hårdkodad färg). Gymfiguren mindre genomskinlig (80 %), ännu tunnare vita linjer. Vågens kontur syns inte bakom fötterna (mask med figurens siluett). Golvlinjen går ut till skärmens kanter. Blått vid hover/val i gym är 42 % genomskinligt.
- Ekonomin: Private/Business har ett pill som mjukt sträcks ut mot den andra knappen och tonar över till den nya färgen (Edge-kortet och kassaflödesvyn).
- Habits: vågen startar direkt i grannraderna och är lite snabbare.
- Runda 4: alla hover/val i gym har samma ljusblå halvgenomskinliga färg (`--ghov`, även kronan och ikonerna) med en superkort in- och uttoning (0,14 s). Gymfigurens fyllning är lika genomskinlig som to-do-raderna (`--figf` = `--s2`). Habits-vågen visas bara när man checkar av, inte när man tar bort.
- Runda 5: grå ytor (to-do, väljare, knappar, kort i gym) är frostat glas: ljus ton, suddig bakgrund bakom (backdrop-filter 18 px) och tunn ljuskant. Hover/val i gym är intensivt blått, halvgenomskinligt med en frostad glans uppifrån (gradient `#ghg`). Vita linjer ändrar aldrig färg vid hover.
- Runda 6: hover/val i gym använder Gym-pillrets gradient (blått #2563EB till turkos #22D3EE, 82 %) och tonas in och ut på 0,4 s. Ikonerna får kopior av sina former bakom linjerna (`figHov`), eftersom en gradient inte kan tonas men opaciteten kan.

## v3.15.1
- Gym: stången i Pull-ups och Marklyft står kvar hel och full hela vägen när man går tillbaka till Gym (inget byte med tonad korsning som gjorde den genomskinlig).
- Gym-startsidan: stängerna i Pull-ups och Marklyft fortsätter rakt ut ur bild till höger (ritas förbi figurens ruta och klipps av skärmkanten, ingen sidoscroll). Golvlinjen är oförändrad.

## v3.15
- Bakgrund med mjuka färgmoln i sidans tema (Playbook sand, My Edge grön, Gym blå). Ytor på sidorna har ingen egen fyllning och smälter in. Toppen hålls svart för statusfältet. Ren CSS, inga bilder.
- Gym: inget glapp i pillret. Muskeln på figuren släpps direkt när man går ut, så den inte tonar ut blå efteråt. Mindre jank: bokstavsmorphen och förslagsrök utan blur, pillrets glöd utan box-shadow-animation, bakgrundslager och pillerradens oskärpa av medan en vy är öppen.
- Gym: pull-up-stången och marklyftsstången lämnar toppen direkt på vägen tillbaka, sedan blir lampan pillret, så de krockar inte.
- Personal bests: pelarna står längre ner (mer centrerat) och glider upp underifrån när man går in, 1:an först.
- Habits: rutorna tonas successivt ju äldre de är (svagast under namnet). Ingen grön rad när dagen är klar. Dagens rutor andas inte längre. Tryck på en ruta ger en våg uppåt och nedåt i samma kolumn. Ingen färgbakgrund på Habits.
- Habits-diagrammet: håll i diagrammet, dra till den linje du vill ha och släpp, så får den fokus (linjen förhandsvisas medan du håller). Ingen separat väljare.

## v3.14.2
- iOS-appen: Capacitor 9 (SPM) med Xcode-projektet i `ios/`. `npm run ios` bygger, kopierar appen till `www/` och synkar till Xcode. Bara iPhone, stående, mörkt läge, svart startskärm.
- I iOS-appen hoppar guiden över skärmen om att lägga Edge på hemskärmen.
- Bygget och testerna klarar sökvägar med mellanslag ("Mina appar").

## v3.14.1
- Muskelgrupperna har inte längre någon progress-sektion (marklyft och pull-ups behåller svep uppåt-arket).
- Inget går att röra i sidled: lampans ljus klipps vid skärmkanten och alla scrollytor har overflow-x hidden och tar bara vertikala svep.

## v3.14
- Pull-ups (hette One arm pull-up): en tecknad hand på var sida om stången. Dra en hand för greppbredd, båda händerna speglar varandra. Tryck byter mellan överhand och underhand, håll in vilar handen (enarmad). Bredd, grepp och händer sparas med passet.
- Händerna: knubbiga tecknade nävar i en hudton utan glans, kontur en aning mörkare än huden. Underhand har handflatan bakom stången, fingrarna framför och tummen tätt under stången. Inaktiv hand ritas i ett lager och tonas ned till 16 % som en grupp (ingen streckad kontur, blinkar inte när andra handen byter grepp).
- Marklyft utan övningar: sidindikatorns lilla plus döljs, så att det bara finns ett plus.
- Guiden: ett rött kryss till vänster i panelen avslutar hela guiden när man vill, efter en bekräftelse (Skip hoppar fortfarande över ett steg). Den kan startas igen under Walkthrough i Settings.
- Gym, muskelgrupper: korten är osynliga på svart och lyses upp av lampans ljus, alla kort lika mycket. De tänds med lampan och släcks direkt med den när man går tillbaka.
- Gym, lampan: linjen sitter närmare titeln och ljuskäglan är smalare.
- Gym, lampan: linjen och titeln sitter på exakt samma ställe på alla sidor (muskelgrupper, marklyft, pull-up). Pillret glider först centrerat till rätt bredd och smalnar sen av och åker upp samtidigt.
- Gym, korten: ingen småtext (sets, Last, Today 2 of 3). Seten har ingen ruta, bara siffran över den blå linjen som lyser uppåt när setet är klart.
- Gym, seten: ett tryck loggar setet och öppnar linjalen direkt, så reps kan ändras utan ett andra tryck. Siffrorna hoppar inte längre till när man trycker. Linjen sitter 6 px under siffran överallt.
- Gym, ny övning: bara namnet. Vikten är tom och alla övningar har 3 set, båda ändras via de tre prickarna.
- iPhone: toppen av appen blir inte längre suddig och mörk. iOS 26 lägger en suddig toning över hemskärmsappar när statusfältet är black-translucent eller inget fast element täcker toppen. Statusfältet är nu vanligt (inte black-translucent) och en osynlig fast remsa överst gör att iOS fyller det med appens svarta färg (guld i personbästa). Kräver att appen läggs till på hemskärmen på nytt.

## v3.13.2
- Gym, lampan: ljuset växer inte längre nedåt när lampan tänds. Det står still och flimrar bara till på plats.

## v3.13
- Habits: ofyllda dagar är bara en kontur i habitens egen färg, ingen fyllning och inget orange (Never miss twice-färgerna togs bort, comeback-dagen andas kvar). De äldsta dagarna tonas mycket mindre så att färgerna syns.
- Gym: ett loggat set markerar dagen som träningsdag (pricken och Gym-habiten).
- Gym, övningar: stängda övningar är kort med senaste passet (eller dagens set) och en minikurva. Öppna övningar har en kurva över vikten (reps för kroppsviktsövningar) som man kan dra över för att se varje pass. Marklyft har kurvan under seten.
- Gym, tomma muskelgrupper: fyra förslag som läggs till med ett tryck. Posen krymper när det finns övningar så att listan syns.
- Gym, muskelgrupperna (stil C, Viggos val 15 dec): svart botten med blått ljus uppifrån, blåtonade kort och blå Add-knapp.
- Gym, lampan: Gyms blå pillret morphar till en tunn linje mitt i toppen och Gym-titeln till sidans titel (muskelgrupper, marklyft, pull-up). Linjen lyser nedåt med samma avtagande ljus som flikarna i Your journey. Figuren står framför ljuset (svart siluett, inget ljus inuti). Ljuset dimmas bort direkt vid tillbaka.
- Gym, morphen i detalj: pillret töjs in mot mitten, blir tunt och blått, drar ihop sig till lampan som tänds med ett flimmer. Gym-titeln byter bokstav för bokstav till sidans namn. Bakåt spelar allt baklänges. Ljuskäglans kanter lutar 30° från lodlinjen.
- Gym, förslagen: centrerade, svävar och glimmar, försvinner upp i rök när man trycker på något annat.
- Gym: ↑-pilen borttagen, siffrorna i seten i vanlig bredd, tre större prickar utan ring uppe till höger i kortet.
- Gym, personbästa: guldbakgrund med vit text och grekiska pelare som går ut nedanför skärmen (etta i mitten och högst), max 7 PR, diskret plus längst ner, formuläret som ark. Plus under lägger till ett PR och en ny pedestal reser sig. Dra en pedestal till en annan för att byta plats.
- Gym: Add exercise med blå hantel och plus, klara set i mjukare blått.
- Gym, övningarna som rullgardin: liten pil efter namnet som vrids, kortet rullar ut och ihop. Tre prickar uppifrån och ned. Långa titlar morphar lika snabbt som korta, och bokstäverna har exakt samma gradient som titeln. Ljuset är skarpt igen men kanterna lutar nedåt på sidorna.
- Gym, statistik bredvid figuren: snitt pass i veckan för muskelgruppen (senaste 4 veckorna, en decimal) och dagar sedan senaste passet.
- Gym, ett-tryck-loggning: seten syns direkt på varje övning, ett tryck på ett tomt set loggar samma reps som förra gången, håll in (eller tryck på ett loggat set) för linjalen.
- Gym, startsidan: ingen text under veckodagarna, dagens cirkel har vit kontur i stället för streck under datumet.
- Gym, progress syns inte direkt: i muskelgrupperna ligger kurvorna under skärmkanten (svep uppåt), i marklyft och pull-up öppnar ett kraftigt svep uppåt ett ark med kurvan.
- Gym, ny övning: bara namn, vikt och set (threshold och weight step borta ur formuläret).
- Gym, marklyft och pull-up: treprickknappen står still uppe till höger som bakåtpilen och fungerar, bläddringsprickarna sitter ovanför övningens namn, målen över pull-up-stången är borta.
- Engelska i gym: The ladder, of, body weight, PB deleted, Weight step kg, 32.5 och 37.5 med punkt.
- Gym, runda 8: tre prickar vågrätt igen. Lampans linje lyser stilla, bara ljuset flimrar till, och ljuskäglan har raka kanter som lutar ca 15° nedåt. Sidtitlarna är lika stora som Gym-titeln (krymps bara om de inte får plats). Add exercise utan ruta. Personbästa zoomar in efter antal pelare, ett enda PR får en tom pelare med plus bredvid, kapitälen är vita utan guldglugg och plusknappen är ett vitt plus med krona uppe till höger.

## v3.12
- Lagring: allt sparas i IndexedDB och speglas i localStorage, den nyaste kopian vinner vid start. Telefonen ombeds behålla datan.
- Schemaversion och migreringar på ett ställe, körs vid start och vid import.
- Ögonblicksbild varje dag (7 sparas) plus en före import och återställning. Ny rad i Settings: Restore.
- Säker import: kontrollerar hela backupen och visar vad den innehåller innan något ersätts.
- Fellogg i telefonen (100 senaste felen) som följer med backupen. Kontroll vid start lagar trasiga datum och dagar.
- Service workern startar från cachen direkt och hämtar ny version i bakgrunden, sedan visas "New version ready".
- Färgerna är exakt som i v3.11 (Viggos beslut 11 dec, de nya färgerna backades).
- Typografi i fyra vikter och en skala, fyra radier. Textstorleken följer iPhonens inställning (Dynamic Type, upp till 130 %).
- Tomma lägen med en mening om vad man gör, engångstips om håll in och svep, samma veckodagsrad på alla sidor.
- VoiceOver läser kurvan, ringen och vinsttrappan. Reducerad rörelse gäller alla animationer. Språket är engelska för skärmläsaren.
- Dagbytet 04:00 följer väggklockan även de nätter sommartiden ändras (förr 05:00 i mars och 03:00 i oktober).
- Koden ligger i moduler i `src/` och byggs till en fil. Enhetstester, röktester och GitHub Actions.
- Förberett för en iOS-app: Pro-flagga, widgetdata och test att appen inte anropar andra domäner.

## v3.11
- Elva buggar från granskningen: snabb omritning, bilderna i IndexedDB, varning när sparning misslyckas, offlinestart, sparar när appen göms, dagsmålet per dag, backup som fil, engelska överallt.
