# chiuta.ro: centrum aplikacji „bez granic”

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · **Polski** · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Centrum skupia **161 aplikacji single-file** (pojedyncze strony HTML, w większości offline) oraz 4 programy natywne (OSATURA, VERIGA, TEZAUR, LegatorOCR), ich wspólny zestaw `fff-kit`, kopertę `.fff.json`, za pomocą której przekazują sobie wyniki bez serwera, oraz narzędzia, które utrzymują uczciwość całości: katalog, audyt, kondycję źródeł. Bez konta, bez telemetrii, bez reklam; licencja MIT; interfejs w 8 językach (ro, en, fr, it, es, pt, de, hu).

*Krótko po angielsku:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Co tu znajdziesz

| Ścieżka | Czym jest |
|---|---|
| `index.html` | katalog (karty, opisy, uniwersalna wyszukiwarka, konstelacja, planer „Powiedz mi, co masz do zrobienia”) |
| `demo/` | filmy demonstracyjne bez dźwięku (prawdziwe nagrania ekranu) z **napisami i transkrypcjami w 27 językach** (przetłumaczone przez AI, bez weryfikacji przez native speakerów; interfejs na obrazie pozostaje w językach aplikacji); `tools/demo-web/subs-extra.mjs` i `demo-i18n.mjs` odtwarzają je z `data/demo-i18n/` |
| `transparenta.html` | wyniki audytów, **kondycja portfolio**, **audyt mierzony** (wynik na aplikację), kondycja źródeł zewnętrznych; 8 języków |
| `fff-kit/` | wspólny zestaw (CSP, okno „Przejrzystość”, kopia zapasowa, i18n, p2p, sync, bridge…) oraz `build.mjs` |
| `tools/` | synchronizacja katalogu, wspólne silniki `fff-*.js`, iniektor koperty, audyt (`audit-run.mjs`), bateria testów adwersaryjnych (`audit-adversarial.mjs`), tablica kondycji (`portfolio-health.mjs`), odświeżanie źródeł (`refresh/`) |
| `data/` | `catalog-meta.json` (opisy, relacje, pokrycie, stan), `score-legacy.json` (archiwum przestarzałego ręcznego wyniku), `flows.json` (przepływy), `sources.json` + `source-health.json` (źródła zewnętrzne), `transparenta.json` (audyt + kondycja) |
| `docs/` | specyfikacja koperty, wykrywanie, przepływy, zestaw niebo–czas, domeny, **przewodnik dla autorów**, **retrospektywa**, **audyt adwersaryjny** |
| `tests/` | testy centrum (Node + Chromium, sieć zablokowana) |
| `ROADMAP.md` | co dalej |

## Dokumentacja

- [Przewodnik dla autorów](docs/GHID-AUTORI.md): jak podłączyć aplikację (koperta, dowody, pokrycie, relacje, źródła, wspólne silniki, obowiązkowe testy, wynik).
- [Koperta FFF](docs/FFF-ENVELOPE.md) · [Wykrywanie](docs/DESCOPERIRE.md) · [Przepływy](docs/FLUXURI.md) · [Zestaw niebo–czas](docs/SUITA-CER-TIMP.md) · [Domeny](docs/DOMENII.md) · [Decyzje autora](docs/DECIZII-AUTOR.md) · [Zgodność ze starymi przeglądarkami](docs/COMPATIBILITATE.md)
- [Retrospektywa etapów 0–8](docs/RETROSPECTIVA.md): co zostało użyte, co nie, co proponuje się usunąć (ocena na podstawie zmierzonych danych).
- [Weryfikacja tłumaczeń automatycznych](docs/TRADUCERI-REVIZIE.md): co sprawdza kontrola mechaniczna (`tools/traduceri-control.mjs`), co poprawiono, które pliki czekają na native speakerów · [jak poprawiać i oznaczać „sprawdził/a <imię>”](docs/TRADUCERI-CONTRIBUTIE.md).
- [Audyt adwersaryjny z listopada 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): co sprawdzono (150 aplikacji × 8 języków, wrogie przechowywanie, małe ekrany, CSP, symulowany stary silnik), co znaleziono według klas, pouczające przypadki, ograniczenia i jak to powtórzyć (`tools/audit-adversarial.mjs`).

## Najczęstsze polecenia

```bash
# catalog: sincronizare și verificare (rădăcina cu depozitele aplicațiilor)
node tools/sync-catalog.mjs --root <apps> && node tools/sync-catalog.mjs --root <apps> --check
node fff-kit/build.mjs fixcsp index.html

# audit măsurat și sănătatea portofoliului
node tools/audit-run.mjs --root <apps> --out /tmp/audit7        # build, axe, teste, fapte statice
node tools/transparenta.mjs audit                                # scor pe aplicație + health + fișele din catalog
node tools/transparenta.mjs build && node tools/transparenta.mjs --check

# audit adversarial în browser (un depozit pe rând; rezultatele se agregă cu --summary)
node tools/audit-adversarial.mjs <depozit> --root <apps> --out /tmp/audit-adv && node tools/audit-adversarial.mjs --summary /tmp/audit-adv

# CSP: style-src fără 'unsafe-inline' (hash-uri pentru <style>, fără atribute style="…"; valorile dinamice prin CSSOM)
node tools/style-csp.mjs && node tools/style-csp.mjs --check

# sitemap: lastmod urmează conținutul paginilor (starea e în data/sitemap-state.json)
node tools/sitemap-lastmod.mjs && node tools/sitemap-lastmod.mjs --check

# surse externe
node --test tools/refresh/test.mjs
node tools/refresh/run.mjs --list

# testele hubului (pe rând; sunt lente în paralel)
node tools/make-fixtures.mjs --root <apps>                       # NU fără --root
for t in tests/*.test.mjs; do node $t || break; done
```

CI: `hub-test.yml` (katalog, przejrzystość, offline, dokumenty), `refresh-test.yml` (parsery i progi), `refresh.yml` (okresowe odświeżanie źródeł; sieć jest używana tylko tutaj), `fff-check.yml` (wielokrotnego użytku workflow wywoływany przez repozytoria aplikacji).

## Zasady

Offline i bez konta · clean-room · dane pozostają użytkownikowi · potwierdzenie przed każdym importem · uczciwość wobec użytkownika (ograniczenia są zapisane w opisie) · osiem języków na tym samym poziomie · MIT; tylko Buy Me a Coffee.

Autor: Alexandru-Ionuț Chiuță (Alexio), niezależne projekty osobiste, a nie usługi jakiejkolwiek instytucji.
