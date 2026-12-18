/* Boost: treść aplikacji. Wartości odżywcze to skala 0–5 (orientacyjna), nie gramy. */
window.BB_DATA = (function () {
  const NUTRIENTS = [
    { id: 'omega', label: 'Omega-3', color: '#282CCF' },
    { id: 'bialko', label: 'Białko', color: '#FF6B4A' },
    { id: 'blonnik', label: 'Błonnik', color: '#F5B700' },
    { id: 'antyox', label: 'Antyoksydanty', color: '#9B5CF6' },
    { id: 'wit', label: 'Witaminy', color: '#FF7FAA' },
    { id: 'min', label: 'Minerały', color: '#1FB59C' }
  ];

  const MODES = {
    focus: {
      id: 'focus', name: 'Focus', lead: 'Dłużej w skupieniu',
      desc: 'Omega-3, magnez i polifenole. Dla długich posiedzeń nad notatkami.',
      key: ['omega', 'antyox', 'min']
    },
    glow: {
      id: 'glow', name: 'Glow', lead: 'Skóra, która nie wygląda na sesję',
      desc: 'Witamina C, cynk, beta-karoten i woda. Mniej szarości po nieprzespanej nocy.',
      key: ['wit', 'antyox', 'bialko'], soon: true
    },
    energia: {
      id: 'energia', name: 'Energia', lead: 'Bez zjazdu o 15:00',
      desc: 'Białko, żelazo i błonnik. Równa energia zamiast cukrowego rollercoastera.',
      key: ['bialko', 'min', 'blonnik'], soon: true
    }
  };

  const SLOTS = [
    { id: 'sniadanie', label: 'Śniadanie', time: '08:00' },
    { id: 'przekaska', label: 'Przekąska', time: '11:00' },
    { id: 'obiad', label: 'Obiad', time: '14:00' },
    { id: 'shake', label: 'Shake przed nauką', time: '17:00' },
    { id: 'kolacja', label: 'Kolacja', time: '19:30' }
  ];

  /* art: przepis na ilustrację (t: typ naczynia, base: kolor dania, top: [rodzaj, kolor, ile]).
     power: co robią składniki [składnik, płatek rozety, po co]. */
  const R = [
    {
      id: 'jajecznica', name: 'Jajecznica na pełnej', short: 'Jajecznica na pełnej', desc: 'Jajecznica z papryką, czarnuszką i konopiami',
      slot: ['sniadanie'], time: 10, modes: ['focus'],
      art: { hot: true, t: 'pan', base: '#F7D54A', bg: '#FFF3D3', top: [['cube', '#E8412E', 6], ['leaf', '#7DB65B', 3], ['seed', '#1E1B2E', 14], ['seed', '#D8C99A', 10]], side: 'avo' },
      n: { omega: 3, bialko: 5, blonnik: 3, antyox: 4, wit: 4, min: 4 },
      ingredients: ['2 jajka', 'szczypta soli kala namak', '½ czerwonej papryki', '1 łyżka oliwy z oliwek', '½ łyżeczki czarnuszki', '1 łyżka łuskanych nasion konopi', '½ awokado', '1 kromka chleba pełnoziarnistego'],
      steps: ['Pokrój paprykę w kostkę i podsmaż na oliwie 2–3 minuty.', 'Wbij jajka i mieszaj na małym ogniu, aż się zetną, ale zostaną kremowe.', 'Dopraw solą kala namak, posyp czarnuszką i konopiami.', 'Podaj z awokado i chlebem.'],
      power: [
        ['Jajka', 'bialko', 'Cholina, z której mózg robi acetylocholinę, przekaźnik ważny dla pamięci. Plus pełne białko na długą sytość.'],
        ['Nasiona konopi', 'omega', 'Roślinne omega-3, magnez i białko ze wszystkimi niezbędnymi aminokwasami.'],
        ['Czerwona papryka', 'wit', 'Pół papryki pokrywa dzienne zapotrzebowanie na witaminę C.'],
        ['Oliwa i awokado', 'antyox', 'Dobre tłuszcze pomagają wchłonąć karotenoidy z papryki. Awokado ma też luteinę, łączoną w badaniach z lepszą uwagą.'],
        ['Chleb pełnoziarnisty', 'blonnik', 'Węglowodany, które oddają energię powoli. Bez zjazdu o 10:00.'],
        ['Czarnuszka i kala namak', 'min', 'Czarnuszka dokłada antyoksydantów, kala namak daje jajeczny aromat. To smak, nie suplement.']
      ],
      booster: { text: 'Garść szpinaku wmieszana na koniec', why: 'Folian i luteina. Zwiędnie w 20 sekund i nikt się nie zorientuje.', add: { wit: 1, antyox: 1 } },
      quip: 'Śniadanie, po którym do obiadu myślisz o notatkach, a nie o jedzeniu.'
    },
    {
      id: 'owsianka', name: 'Owsianka z pamięcią RAM', short: 'Owsianka z pamięcią RAM', desc: 'Owsianka z borówkami i orzechami włoskimi',
      slot: ['sniadanie'], time: 7, modes: ['focus'],
      art: { hot: true, t: 'bowl', band: '#C9CCFF', base: '#EBDDBE', bg: '#E8E9FF', top: [['dot', '#3B3FBF', 9], ['nut', '#A0683A', 4], ['seed', '#8A5A2B', 8]] },
      n: { omega: 3, bialko: 2, blonnik: 4, antyox: 5, wit: 2, min: 3 },
      ingredients: ['50 g płatków owsianych', '250 ml mleka albo napoju owsianego', 'garść borówek (mogą być mrożone)', '5 połówek orzechów włoskich', 'łyżeczka miodu, szczypta cynamonu'],
      steps: ['Zagotuj mleko, wsyp płatki i gotuj 3–4 minuty, mieszając.', 'Przełóż do miski, dodaj borówki i połamane orzechy.', 'Polej miodem, posyp cynamonem.'],
      power: [
        ['Borówki', 'antyox', 'Antocyjany. W badaniach regularne jedzenie borówek poprawiało pamięć i przepływ krwi w mózgu.'],
        ['Orzechy włoskie', 'omega', 'Najwięcej roślinnych omega-3 spośród orzechów.'],
        ['Płatki owsiane', 'blonnik', 'Beta-glukan spowalnia wchłanianie cukru, więc energia jest równa do południa.']
      ],
      booster: { text: 'Łyżka mielonego siemienia lnianego', why: 'Kolejna porcja omega-3 i błonnika. Smaku prawie nie czuć.', add: { omega: 1, blonnik: 1 } },
      quip: 'Orzechy włoskie wyglądają jak mózg. To przypadek, ale omega-3 w środku już nie.'
    },
    {
      id: 'chia', name: 'Chia, które robi się samo', short: 'Chia, które robi się samo', desc: 'Pudding chia z malinami',
      slot: ['sniadanie', 'przekaska'], time: 5, modes: ['focus'],
      art: { t: 'glass', base: '#F1EAF6', bg: '#FFE6EF', layer: '#E0445E', top: [['dot', '#E0445E', 5], ['leaf', '#6DB35B', 2]] },
      n: { omega: 4, bialko: 2, blonnik: 5, antyox: 4, wit: 3, min: 3 },
      ingredients: ['3 łyżki nasion chia', '200 ml napoju kokosowego albo mleka', 'garść malin', 'łyżeczka syropu klonowego'],
      steps: ['Wieczorem wymieszaj chia z mlekiem i syropem.', 'Odstaw do lodówki na noc.', 'Rano dorzuć maliny.'],
      power: [
        ['Nasiona chia', 'omega', 'Trzy łyżki to dzienna porcja roślinnych omega-3 i prawie połowa błonnika.'],
        ['Maliny', 'wit', 'Witamina C i błonnik, a do tego mało cukru jak na owoc.']
      ],
      booster: { text: 'Łyżka masła migdałowego', why: 'Białko i witamina E. Pudding staje się sycący na dłużej.', add: { bialko: 1, wit: 1 } },
      quip: 'Robisz go wieczorem, rano czeka gotowy. Gdyby tylko notatki tak umiały.'
    },
    {
      id: 'kule-mocy', name: 'Kulki mocy na deadline', short: 'Kulki na deadline', desc: 'Kule mocy: daktyle, orzechy, kakao',
      slot: ['przekaska'], time: 15, modes: ['focus'],
      art: { t: 'balls', base: '#6B4430', bg: '#FFE9E2', coat: '#FFFFFF' },
      n: { omega: 3, bialko: 2, blonnik: 4, antyox: 5, wit: 1, min: 4 },
      ingredients: ['10 daktyli bez pestek (namocz na 10 minut)', '80 g orzechów włoskich', '30 g płatków owsianych', '2 łyżki kakao', '1 łyżka nasion chia', 'wiórki kokosowe do obtoczenia'],
      steps: ['Zblenduj orzechy z płatkami na kruszonkę.', 'Dodaj daktyle, kakao i chia, blenduj do lepkiej masy.', 'Formuj kulki wielkości orzecha włoskiego i obtocz w wiórkach.', 'Trzymaj w lodówce do 7 dni.'],
      power: [
        ['Kakao', 'antyox', 'Flawanole kakao w badaniach poprawiały przepływ krwi w mózgu i wyniki testów uwagi.'],
        ['Daktyle', 'min', 'Słodycz z potasem i błonnikiem zamiast samego cukru.'],
        ['Orzechy i chia', 'omega', 'Omega-3 i tłuszcz, który spowalnia cukier z daktyli.']
      ],
      booster: { text: 'Łyżka masła orzechowego do masy', why: 'Więcej białka, więc jedna kulka trzyma dłużej.', add: { bialko: 1 } },
      quip: 'Zrób raz w niedzielę i masz przekąskę na cały tydzień nauki.'
    },
    {
      id: 'brain-mix', name: 'Brain mix na 15:00', short: 'Brain mix na 15:00', desc: 'Brain mix: orzechy, gorzka czekolada, żurawina',
      slot: ['przekaska'], time: 1, modes: ['focus'],
      art: { t: 'bowl', bowl: '#2E2275', band: '#4A3BA8', base: '#F6EEDF', bg: '#F1E8FF', top: [['nut', '#A0683A', 6], ['square', '#3A2418', 4], ['dot', '#C8324A', 6], ['nut', '#D9B07A', 4]] },
      n: { omega: 3, bialko: 2, blonnik: 3, antyox: 5, wit: 1, min: 5 },
      ingredients: ['garść orzechów włoskich i migdałów', '2 kostki czekolady 85%', 'łyżka suszonej żurawiny albo borówek'],
      steps: ['Wsyp do słoika.', 'Zabierz do biblioteki.'],
      power: [
        ['Gorzka czekolada 85%', 'min', 'Magnez i flawanole, a do tego odrobina kofeiny.'],
        ['Migdały', 'wit', 'Witamina E, antyoksydant chroniący komórki nerwowe.'],
        ['Orzechy włoskie', 'omega', 'Roślinne omega-3 w garści.']
      ],
      booster: { text: 'Kilka orzechów brazylijskich', why: 'Dwa dziennie pokrywają zapotrzebowanie na selen. Więcej nie trzeba.', add: { min: 1 } },
      quip: 'Kostka czekolady 85% to nie nagroda, tylko magnez. Tak to sobie tłumaczymy.'
    },
    {
      id: 'skyr-kiwi', name: 'Skyr, zero zjazdu', short: 'Skyr, zero zjazdu', desc: 'Skyr z kiwi, pestkami dyni i miodem',
      slot: ['przekaska'], time: 3, modes: ['focus'],
      art: { t: 'bowl', band: '#BFE8DA', base: '#FBF8F2', bg: '#DFF5EF', top: [['slice', '#7DB33B', 4], ['seed', '#3F7A3A', 10]] },
      n: { omega: 1, bialko: 4, blonnik: 2, antyox: 3, wit: 5, min: 4 },
      ingredients: ['150 g skyru naturalnego', '2 kiwi', '1 łyżka pestek dyni', 'łyżeczka miodu'],
      steps: ['Pokrój kiwi w półplasterki.', 'Wyłóż na skyr, posyp pestkami, polej miodem.'],
      power: [
        ['Skyr', 'bialko', 'Około 15 g białka w porcji. Syci na długo i nie usypia.'],
        ['Kiwi', 'wit', 'Dwa kiwi to więcej witaminy C, niż potrzebujesz na cały dzień.'],
        ['Pestki dyni', 'min', 'Magnez i cynk. Magnez wspiera układ nerwowy, zwłaszcza w stresie.']
      ],
      booster: { text: 'Druga łyżka pestek dyni', why: 'Jeszcze więcej magnezu w jednej garści.', add: { min: 1 } },
      quip: 'Kiwi ma więcej witaminy C niż pomarańcza. Pomarańcza nie lubi o tym rozmawiać.'
    },
    {
      id: 'losos', name: 'Łosoś w trybie omega', short: 'Łosoś w trybie omega', desc: 'Łosoś z kaszą gryczaną i brokułem',
      slot: ['obiad'], time: 20, modes: ['focus'],
      art: { t: 'plate', bg: '#FFE9E2', fish: '#F4885A', grain: '#B8865A', veg: '#4E9A45' },
      n: { omega: 5, bialko: 5, blonnik: 3, antyox: 3, wit: 4, min: 4 },
      ingredients: ['120 g fileta z łososia', '60 g kaszy gryczanej', '½ brokuła', 'oliwa, sól, pieprz', '¼ cytryny'],
      steps: ['Ugotuj kaszę według opakowania.', 'Brokuł gotuj na parze 5 minut.', 'Łososia smaż na oliwie po 4 minuty z każdej strony, skórą do dołu na start.'],
      power: [
        ['Łosoś', 'omega', 'DHA, z którego zbudowane są błony komórek nerwowych. Do tego witamina D.'],
        ['Kasza gryczana', 'min', 'Magnez i żelazo. Żelazo niesie tlen, także do mózgu.'],
        ['Brokuł', 'wit', 'Witamina C i K oraz sulforafan, mocny antyoksydant.']
      ],
      booster: { text: 'Skrop wszystko cytryną', why: 'Witamina C pomaga wchłonąć żelazo z kaszy i brokuła.', add: { wit: 1 } },
      quip: 'Porcja łososia pokrywa dzienną dawkę omega-3. W dniu z rybą kapsułkę możesz odpuścić.'
    },
    {
      id: 'salatka-burak', name: 'Burak w roli głównej', short: 'Burak w roli głównej', desc: 'Sałatka z burakiem, pęczakiem, fetą i orzechami',
      slot: ['obiad', 'kolacja'], time: 15, modes: ['focus'],
      art: { t: 'bowl', band: '#FFC9D9', base: '#F3F1E8', bg: '#FFE6EF', top: [['cube', '#A3224E', 8], ['leaf', '#4E9A45', 6], ['cube', '#FFFFFF', 4], ['nut', '#A0683A', 3]] },
      n: { omega: 3, bialko: 3, blonnik: 5, antyox: 5, wit: 4, min: 4 },
      ingredients: ['1 ugotowany burak (z próżniowego opakowania)', '60 g kaszy pęczak albo komosy', 'garść rukoli', '30 g fety', '6 połówek orzechów włoskich', 'oliwa, ocet balsamiczny'],
      steps: ['Ugotuj kaszę.', 'Pokrój buraka w kostkę.', 'Wymieszaj z rukolą i kaszą, pokrusz fetę i orzechy.', 'Polej oliwą z odrobiną balsamico.'],
      power: [
        ['Burak', 'antyox', 'Azotany, z których organizm robi tlenek azotu. Badania pokazują lepszy przepływ krwi w mózgu.'],
        ['Rukola', 'wit', 'Też ma dużo azotanów, a do tego witaminę K.'],
        ['Pęczak', 'blonnik', 'Błonnik i powolne węglowodany na popołudniową naukę.']
      ],
      booster: { text: 'Łyżka pestek dyni', why: 'Magnez i cynk, a sałatka lepiej chrupie.', add: { min: 1 } },
      quip: 'Buraki barwią wszystko na różowo. Notatki też, jeśli jesz nad nimi.'
    },
    {
      id: 'shake-jagodowy', name: 'Fioletowy shake (Berry aprobuje)', short: 'Fioletowy shake', desc: 'Shake jagodowy ze szpinakiem i kreatyną',
      slot: ['shake'], time: 3, modes: ['focus'],
      art: { t: 'glass', base: '#7C4DD8', bg: '#F1E8FF', top: [['dot', '#3B3FBF', 4], ['leaf', '#4E9A45', 2]], straw: '#FF7FAA' },
      n: { omega: 2, bialko: 4, blonnik: 3, antyox: 5, wit: 4, min: 4 },
      ingredients: ['150 g borówek (mogą być mrożone)', '150 g skyru', 'garść szpinaku', '½ banana', '1 łyżka siemienia lnianego', '3–5 g kreatyny', 'woda albo mleko do konsystencji'],
      steps: ['Wrzuć wszystko do blendera.', 'Blenduj minutę, aż szpinak zniknie.'],
      power: [
        ['Kreatyna', 'min', 'Zapas szybkiej energii dla komórek, także w mózgu. W badaniach pomagała zwłaszcza po krótkiej nocy.'],
        ['Borówki', 'antyox', 'Antocyjany, które łączy się z lepszą pamięcią.'],
        ['Skyr', 'bialko', 'Białko, dzięki któremu shake jest posiłkiem, a nie napojem.'],
        ['Szpinak i siemię', 'wit', 'Folian, magnez i omega-3, których w smaku nie czuć.']
      ],
      booster: { text: 'Łyżeczka kakao', why: 'Flawanole kakao i antocyjany borówek działają w duecie na krążenie.', add: { antyox: 1 } },
      quip: 'Szpinaku w ogóle nie czuć, a borówki i tak przykrywają jego kolor.'
    },
    {
      id: 'shake-focus', name: 'Czekoladowy kop przed nauką', short: 'Czekoladowy kop', desc: 'Shake: banan, kakao, masło orzechowe, kreatyna',
      slot: ['shake'], time: 3, modes: ['focus'],
      art: { t: 'glass', base: '#8B5A3C', bg: '#FFF3D3', top: [['slice', '#F6D66B', 2]], straw: '#282CCF' },
      n: { omega: 1, bialko: 4, blonnik: 2, antyox: 4, wit: 2, min: 4 },
      ingredients: ['1 banan', '250 ml mleka albo skyru rozrzedzonego wodą', '1 łyżka kakao (niesłodzonego)', '1 łyżka masła orzechowego', '3–5 g kreatyny'],
      steps: ['Wrzuć wszystko do blendera.', 'Blenduj 30 sekund.', 'Pij od razu, zanim zrobi się z niego pudding.'],
      power: [
        ['Kakao', 'antyox', 'Flawanole wspierające krążenie w mózgu.'],
        ['Kreatyna', 'min', 'Energia dla komórek nerwowych. Liczy się regularność, nie pora.'],
        ['Banan i masło orzechowe', 'bialko', 'Szybka energia z banana i białko, które ją rozkłada w czasie.']
      ],
      booster: { text: 'Łyżka siemienia lnianego', why: 'Omega-3 i błonnik bez zmiany smaku.', add: { omega: 1, blonnik: 1 } },
      quip: 'Trzy minuty. Krócej niż wybieranie playlisty do nauki.'
    },
    {
      id: 'matcha', name: 'Matcha na chill fokus', short: 'Matcha na chill fokus', desc: 'Matcha latte na napoju owsianym',
      slot: ['shake'], time: 3, modes: ['focus'],
      art: { t: 'glass', base: '#9CC56B', bg: '#DFF5EF', foam: '#F4F8E8', top: [] },
      n: { omega: 0, bialko: 1, blonnik: 1, antyox: 5, wit: 2, min: 2 },
      ingredients: ['1 łyżeczka matchy', '70 ml wody o temperaturze ok. 80°C', '200 ml napoju owsianego', 'łyżeczka miodu (jeśli lubisz)'],
      steps: ['Rozmieszaj matchę z wodą trzepaczką, bez grudek.', 'Spień ciepły napój owsiany i wlej do matchy.'],
      power: [
        ['Matcha', 'antyox', 'Kofeina z L-teaniną. W badaniach to połączenie poprawiało uwagę bez nerwowości, którą daje sama kawa.']
      ],
      booster: { text: 'Garść orzechów obok', why: 'Tłuszcz i białko spowalniają wchłanianie kofeiny, więc energia rozkłada się równiej.', add: { omega: 1, bialko: 1 } },
      quip: 'Matcha pobudza łagodniej niż kawa. Skupienie bez drżenia rąk nad klawiaturą.'
    },
    {
      id: 'sardynki', name: 'Tost z sardynkami. Serio, spróbuj', short: 'Tost z sardynkami', desc: 'Tost z pastą z sardynek i rzodkiewką',
      slot: ['kolacja'], time: 7, modes: ['focus'],
      art: { t: 'toast', spread: '#E6D3B8', bg: '#E8E9FF', top: [['slice', '#F0819B', 5], ['seed', '#3F8A3A', 12]] },
      n: { omega: 5, bialko: 4, blonnik: 2, antyox: 2, wit: 3, min: 4 },
      ingredients: ['1 puszka sardynek w oliwie', '1 łyżka serka twarogowego', '2 kromki chleba żytniego', '4 rzodkiewki, szczypiorek', 'sok z cytryny'],
      steps: ['Rozgnieć sardynki widelcem z serkiem i cytryną.', 'Opiecz chleb, posmaruj pastą.', 'Ułóż plasterki rzodkiewki, posyp szczypiorkiem.'],
      power: [
        ['Sardynki', 'omega', 'Omega-3, witamina D i B12. Z ośćmi także wapń.'],
        ['Chleb żytni', 'blonnik', 'Błonnik, który syci do rana.']
      ],
      booster: { text: 'Garść roszponki obok', why: 'Witaminy i trochę żelaza, a talerz wygląda jak z kawiarni.', add: { wit: 1, min: 1 } },
      quip: 'Sardynki: tanie jak akademik, a omega-3 mają więcej niż niejeden suplement.'
    },
    {
      id: 'awokado', name: 'Avo tost na zielono', short: 'Avo tost', desc: 'Tost z awokado, jajkiem i pestkami',
      slot: ['sniadanie', 'kolacja'], time: 8, modes: ['focus'],
      art: { t: 'toast', spread: '#A6C95E', bg: '#DFF5EF', top: [['egg', '', 1], ['seed', '#6B5A3A', 10], ['dot', '#E8412E', 2]] },
      n: { omega: 2, bialko: 4, blonnik: 4, antyox: 3, wit: 4, min: 3 },
      ingredients: ['2 kromki chleba pełnoziarnistego', '½ awokado', '1 jajko', '1 łyżka pestek słonecznika', 'płatki chili, sok z limonki'],
      steps: ['Ugotuj jajko na miękko, 6 minut.', 'Rozgnieć awokado z limonką i solą.', 'Posmaruj tosty, połóż jajko, posyp pestkami i chili.'],
      power: [
        ['Awokado', 'antyox', 'Tłuszcze jednonienasycone i luteina.'],
        ['Jajko', 'bialko', 'Cholina i białko.'],
        ['Pestki słonecznika', 'wit', 'Witamina E i magnez.']
      ],
      booster: { text: 'Kilka pomidorków na boku', why: 'Likopen. Z tłuszczem z awokado wchłania się lepiej.', add: { antyox: 1, wit: 1 } },
      quip: 'Awokado dojrzewa w swoim tempie. Ty możesz w swoim.'
    },
    {
      id: 'szakszuka', name: 'Szakszuka na niedzielny reset', short: 'Szakszuka na reset', desc: 'Szakszuka ze szpinakiem i fetą',
      slot: ['sniadanie', 'kolacja'], time: 15, modes: ['focus'],
      art: { hot: true, t: 'pan', base: '#E0452B', bg: '#FFE9E2', top: [['egg', '', 2], ['leaf', '#3E8B45', 5], ['cube', '#FFFFFF', 4]] },
      n: { omega: 1, bialko: 4, blonnik: 3, antyox: 4, wit: 4, min: 3 },
      ingredients: ['2 jajka', '1 puszka pomidorów krojonych', '½ czerwonej papryki', '2 garście szpinaku', '30 g fety', 'czosnek, kmin rzymski, papryka słodka'],
      steps: ['Podsmaż paprykę z czosnkiem i przyprawami przez 3 minuty.', 'Wlej pomidory, gotuj 5 minut, wrzuć szpinak.', 'Zrób dwa dołki, wbij jajka, przykryj i duś 5–6 minut.', 'Pokrusz fetę na wierzch.'],
      power: [
        ['Pomidory', 'antyox', 'Likopen, który po ugotowaniu wchłania się lepiej niż z surowych.'],
        ['Jajka', 'bialko', 'Cholina dla pamięci i białko.'],
        ['Szpinak', 'wit', 'Folian, żelazo i magnez.']
      ],
      booster: { text: 'Kromka chleba żytniego na zakwasie', why: 'Błonnik i węglowodany, które oddają energię powoli.', add: { blonnik: 1, min: 1 } },
      quip: 'Patelnia na stół, chleb w rękę. Zmywania mniej niż powtórek.'
    },
    {
      id: 'krem-pomidor', name: 'Pomidorowa, ciepła jak koc', short: 'Pomidorowa jak koc', desc: 'Krem z pomidorów z czerwoną soczewicą',
      slot: ['kolacja', 'obiad'], time: 20, modes: ['focus'],
      art: { hot: true, t: 'bowl', band: '#FFD0C2', base: '#E2483A', bg: '#FFE9E2', swirl: '#FFFFFF', top: [['seed', '#3F7A3A', 10], ['leaf', '#4E9A45', 2]] },
      n: { omega: 0, bialko: 3, blonnik: 4, antyox: 5, wit: 4, min: 4 },
      ingredients: ['1 puszka pomidorów', '50 g czerwonej soczewicy', '1 cebula, 1 marchewka', '500 ml bulionu', 'łyżka oliwy, bazylia'],
      steps: ['Podsmaż cebulę i marchewkę na oliwie.', 'Dodaj soczewicę, pomidory i bulion, gotuj 15 minut.', 'Zblenduj na krem, podawaj z bazylią.'],
      power: [
        ['Soczewica', 'min', 'Żelazo i folian. Brak żelaza to częsty powód zmęczenia i słabej koncentracji.'],
        ['Pomidory z oliwą', 'antyox', 'Likopen wchłania się lepiej z tłuszczem.']
      ],
      booster: { text: 'Łyżka jogurtu greckiego i pestki dyni', why: 'Jogurt dokłada białka, a pestki cynku i magnezu.', add: { bialko: 1, min: 1 } },
      quip: 'Zrób podwójną porcję. Jutro po zajęciach podziękujesz sobie za obiad z lodówki.'
    },
    {
      id: 'tofu', name: 'Wok po dwudziestej', short: 'Wok po dwudziestej', desc: 'Tofu stir-fry z edamame i sezamem',
      slot: ['kolacja', 'obiad'], time: 15, modes: ['focus'],
      art: { hot: true, t: 'bowl', bowl: '#1E1B2E', band: '#33304A', base: '#F6EFDD', bg: '#FFF3D3', top: [['cube', '#F2C66B', 7], ['dot', '#7BC26B', 7], ['cube', '#E8412E', 3], ['seed', '#FFFFFF', 10]] },
      n: { omega: 2, bialko: 5, blonnik: 3, antyox: 3, wit: 3, min: 5 },
      ingredients: ['150 g tofu naturalnego', 'garść edamame (mrożone)', '1 papryka, ½ cukinii', 'sos sojowy, imbir, czosnek', '1 łyżka sezamu', 'ryż albo makaron ryżowy'],
      steps: ['Tofu odsącz, pokrój w kostkę i podsmaż na złoto.', 'Dorzuć warzywa i edamame, smaż 4 minuty na dużym ogniu.', 'Dodaj sos sojowy z imbirem i czosnkiem, posyp sezamem.'],
      power: [
        ['Tofu i edamame', 'bialko', 'Pełne białko roślinne, żelazo i folian.'],
        ['Sezam', 'min', 'Wapń i magnez.']
      ],
      booster: { text: 'Kimchi na boku', why: 'Kiszonki to dobre bakterie dla jelit, a zdrowe jelita sprzyjają lepszemu samopoczuciu.', add: { antyox: 1, wit: 1 } },
      quip: 'Wok na pełnym ogniu. Notatki trzymaj z dala.'
    }
  ];

  const PLANS = {
    focus: { sniadanie: 'jajecznica', przekaska: 'kule-mocy', obiad: 'losos', shake: 'shake-jagodowy', kolacja: 'sardynki' }
  };

  const SUPPS = [
    { id: 'wit-d', name: 'Witamina D3', dose: '2000 IU', time: '08:00', with: 'ze śniadaniem',
      why: 'Od października do marca słońca w Polsce jest za mało. D rozpuszcza się w tłuszczu, więc bierz ją z jedzeniem.' },
    { id: 'omega', name: 'Omega-3', dose: '500 mg', time: '14:00', with: 'z obiadem',
      why: 'W dni bez ryby. DHA to budulec mózgu, a z tłustym posiłkiem wchłania się najlepiej.' },
    { id: 'kreatyna', name: 'Kreatyna', dose: '3–5 g', time: '17:00', with: 'do shake’a',
      why: 'Nie tylko na biceps. Mózg też z niej korzysta, zwłaszcza po krótkiej nocy. Liczy się regularność, nie pora.' }
  ];

  const TRICKS = [
    { id: 'woda', title: 'Jedna przerwa, jedna szklanka', lead: 'Najprostszy nawyk nawadniania, jaki znamy.', read: 1,
      body: ['Już niewielkie odwodnienie, około 2% masy ciała, pogarsza uwagę i pamięć roboczą. Pragnienie czujesz zwykle później niż spadek formy.', 'Najprostszy system: 25 minut nauki, 5 minut przerwy, szklanka wody. Po czterech rundach masz litr wody, nawet o tym nie myśląc.'],
      cta: { type: 'session', label: 'Odpal sesję' } },
    { id: 'recall', title: 'Zamknij notatki i sprawdź się', lead: 'Przypominanie z pamięci uczy lepiej niż czytanie drugi raz.', read: 2,
      body: ['Ponowne czytanie daje poczucie, że wszystko jest znajome. Znajome to jeszcze nie zapamiętane.', 'Po każdej rundzie zamknij notatki i zapisz z pamięci, co było. Potem sprawdź luki. To męczy bardziej, ale dlatego działa.'],
      cta: { type: 'session', label: 'Sprawdź to na następnej sesji' } },
    { id: 'sen', title: 'Sen robi za Ciebie powtórkę', lead: 'W nocy mózg zapisuje to, czego uczysz się w dzień.', read: 2,
      body: ['W czasie snu mózg przenosi świeże informacje do pamięci długotrwałej. Bez snu ten transfer jest słabszy.', 'Ostatnia powtórka wieczorem, lekka kolacja z białkiem i 7–9 godzin snu dają więcej niż dodatkowe trzy godziny nad książką o 2:00.'],
      cta: { type: 'recipe', id: 'tofu', label: 'Lekka kolacja przed snem' } },
    { id: 'kreatyna', title: 'Kreatyna dla mózgu, nie tylko dla bicepsa', lead: 'Mózg zużywa około 20% energii całego ciała. Kreatyna pomaga mu nadążyć.', read: 2,
      body: ['Kreatyna pomaga komórkom szybko odnawiać energię. W badaniach najwyraźniej pomagała osobom niewyspanym i tym, które nie jedzą mięsa.', 'Standardowa dawka to 3–5 g dziennie. Pora nie ma znaczenia, liczy się codzienność. Najprościej dosypać ją do shake’a.'],
      cta: { type: 'recipe', id: 'shake-focus', label: 'Kreatyna w wersji do picia' } },
    { id: 'cukier', title: 'Jak przetrwać kryzys o 15:00', lead: 'Batonik daje szybki skok i jeszcze szybszy zjazd.', read: 1,
      body: ['Słodka przekąska podnosi poziom glukozy, a po godzinie organizm ściąga go w dół. Wtedy przychodzi senność i ochota na kolejny batonik.', 'Przekąska z białkiem, tłuszczem i błonnikiem oddaje energię wolniej. Garść orzechów z kostką gorzkiej czekolady wystarczy.'],
      cta: { type: 'recipe', id: 'brain-mix', label: 'Przekąska na 15:00' } },
    { id: 'kawa', title: 'Ostatnia kawa przed 14:00', lead: 'Kofeina działa jeszcze 5–6 godzin po wypiciu.', read: 1,
      body: ['Kawa o 18:00 to połowa dawki kofeiny w organizmie o północy. Zaśniesz, ale sen będzie płytszy.', 'Ostatnia kawa najpóźniej koło 14:00. Po południu sprawdza się zielona herbata: mniej kofeiny, a L-teanina wygładza pobudzenie.'],
      cta: { type: 'session', label: 'Odpal sesję bez czwartej kawy' } }
  ];

  const LINES = {
    sessionIdle: ['Wciśnij Start i odłóż telefon ekranem w dół. Tak, ten, na którym to czytasz.', 'Jedno zadanie, 25 minut. Reszta świata poczeka.', 'Zamknij kartę z memami. Wiemy, że jest otwarta.'],
    sessionLate: 'Jest po 23:00. Fiszki wchodzą teraz gorzej, a sen zrobi z dzisiejszej nauki pamięć długotrwałą za darmo.',
    breaks: [
      '25 minut. Twój mózg zrobił właśnie więcej niż grupowy czat przez cały semestr.',
      'Przerwa. Wstań, napij się wody. Notatki nigdzie nie uciekną. Sprawdzaliśmy.',
      'Trzecia runda za Tobą. Rozciągnij plecy, zanim przyjmą kształt krzesła.'
    ],
    longBreak: 'Cztery rundy. To już nie nauka, to trening. Czas na porządny posiłek.',
    waterGoal: '2 litry. Nerki przesyłają pozdrowienia.',
    coffee: 'Kawa się liczy. Ale woda liczy się bardziej.',
    dayDone: 'Plan domknięty. Jutro też będzie dzień, ale dziś wygrana jest Twoja.',
    logout: 'Do zobaczenia. Fiszki same się nie przerobią.',
    noResults: 'Nic tu nie pasuje. Rzadkie jak piątka ze statystyki.',
    examSkip: 'Wolę nie wiedzieć',
    intro: [
      { t: 'Kawa to nie grupa żywieniowa.', s: 'wink' },
      { t: 'Pomodoro to po włosku pomidor. U nas czas odmierza jagoda.', s: 'joy' },
      { t: 'Mózg zjada 20% Twojej energii. Drożdżówka to za mało.', s: 'curious' },
      { t: 'Sesja nie musi smakować jak zupka chińska.', s: 'surprised' },
      { t: 'Fiszki same się nie nauczą. Śniadanie możemy ogarnąć.', s: 'hello' }
    ]
  };

  const CREDITS = '';

  const byId = Object.fromEntries(R.map(r => [r.id, r]));
  return { NUTRIENTS, MODES, SLOTS, RECIPES: R, byId, PLANS, SUPPS, TRICKS, LINES, CREDITS };
})();
