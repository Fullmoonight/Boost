# CLAUDE.md: zasady projektu Boost
Boost to klikalna aplikacja (mobile w przeglądarce) dla studentów: posiłki pod naukę, rozeta składników, sesje nauki, woda, suplementy, egzaminy. Bohaterka: Berry, animowana borówka.

## Stack
- Statyczny HTML, CSS, vanilla JS. Bez builda i zależności. Konta i dane: Supabase (`cloud.js`), kopia w `localStorage` (`boostbowl.v1`).
- `assets/js/app.js` (widoki `VIEWS`, akcje `ACT` przez `data-act`), `data.js` (treści), `berry.js` (postać), `assets/css/styles.css` (nowe reguły na końcu).
- Deploy: push do `main` w `Fullmoonight/Boost` = automatyczny deploy na Vercel.
- Po każdej zmianie CSS/JS podbij `?v=` przy plikach w `index.html`.
- Konto demo `demo@boost.app` / `boost123` jest tworzone w kodzie i działa lokalnie, bez Supabase.

## UI
- Siatka 8 pt: odstępy i wymiary to wielokrotności 8 (4 na detale). Tokeny `--s-half`…`--s-6`.
- Instrument Sans, jasny fiolet w tle, śliwkowe (`--plum`) przyciski. Przyciski 48 px, pola 56, chipy 32.
- Kafelki mają stan sukcesu. Walidacja: czerwona ramka + tekst pod polem, nigdy natywne dymki.
- Wypowiedzi Berry tylko w dymku `speak()`, nie w toaście. Nie twórz Berry od nowa przy `render()`.
- Unikalne nazwy `@keyframes`, zawsze `prefers-reduced-motion`.
- Po zmianie przejrzyj ekrany w widoku telefonu: nic nie nachodzi na siebie.

## Copy
- Po polsku, zadaniowo: UI mówi, co zrobić; wyjaśnienia idą do rozmowy.
- Ton inteligentnie zabawny, nigdy żenujący, zawsze merytorycznie poprawny.
- Berry mówi w rodzaju żeńskim. Do użytkownika neutralnie płciowo.
- Nazwy: Rozeta dnia, Ściąga, Sesja nauki. Nigdy „MyFit App” ani „Henryk”.
- Wartości odżywcze są orientacyjne, to nie porada medyczna.

## Zanim skończysz
- Sprawdź konsolę i kluczowe ścieżki: logowanie, Dziś, Sesja, Ściąga.
