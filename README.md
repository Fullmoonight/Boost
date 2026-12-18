# Boost · v1.0

Klikalny prototyp mobilnej aplikacji żywieniowej dla osób, które dużo się uczą. Prowadzi Cię Berry, animowana borówka.

**Na żywo:** https://boost-taupe-theta.vercel.app
**Konto demo:** `demo@boost.app` / `boost123`

## Co jest w wersji 1.0
- **Dziś:** posiłek na teraz z boosterem, plan dnia, egzaminy z odliczaniem, rozeta dnia, sesje nauki, woda, suplementy.
- **Twój tydzień:** rozety z 7 dni i statystyki (sesje, rozeta, woda) na wykresach.
- **Sesja:** pomodoro 25/5 z Berry czytającą książkę, wyzwania na przerwę, przerwanie i zerowanie sesji.
- **Ściąga:** przepisy z filtrami (posiłek, czas, składnik odżywczy) oraz triki na naukę w formie krótkich artykułów.
- **Konto:** rejestracja, logowanie, przypomnienie i zmiana hasła, usuwanie konta, onboarding, profil, plan nauki, lista egzaminów z własnym kalendarzem.

## Technicznie
- Statyczna strona: HTML, CSS i JavaScript, bez builda i bez zależności.
- Konta: Supabase Auth (e-mail i hasło). Profil, dni i egzaminy zapisują się w Supabase (`supabase/schema.sql`, RLS: każdy widzi tylko swoje dane), kopia w `localStorage`.
- Konto demo działa lokalnie, osobno w każdej przeglądarce.
- Wdrożenie: Vercel, Framework Preset „Other”, bez komendy build.
- Zasady pracy nad projektem: [CLAUDE.md](CLAUDE.md).

Wartości odżywcze i dawki są orientacyjne. Ilustracje dań są rysowane w kodzie (SVG).
