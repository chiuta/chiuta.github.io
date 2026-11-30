# chiuta.ro: a „határok nélküli” alkalmazások központja

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Magyar** · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

A központ **161 single-file alkalmazást** (különálló HTML-oldalak, többségükben offline) és 4 natív programot (OSATURA, VERIGA, TEZAUR, LegatorOCR) gyűjt össze, közös készletüket, az `fff-kit`-et, a `.fff.json` borítékot, amelyen keresztül szerver nélkül adják át egymásnak az eredményeket, valamint az eszközöket, amelyek az egészet őszintén tartják: a katalógust, az auditot, a források állapotát. Fiók nélkül, telemetria nélkül, reklámok nélkül; MIT licenc; felület 8 nyelven (ro, en, fr, it, es, pt, de, hu).

*Röviden angolul:* egy központ 161 single-file, kereskedelmi követés nélküli („trade-free”, egyenként egyetlen HTML-fájl, többségükben offline) alkalmazásnak, valamint 4 natív programnak, közös készletüknek (`fff-kit`), a `.fff.json` borítéknak, amely lehetővé teszi, hogy szerver nélkül adják át egymásnak az eredményeket, és az eszköztárnak, amely a portfóliót őszintén tartja (katalógus-szinkronizálás, reprodukálható mért audit, a források állapotának figyelése). Az egész dokumentáció elsősorban románul készült; minden alkalmazás felülete 8 nyelvű.

## Mit találsz itt

| Elérési út | Mi ez |
|---|---|
| `index.html` | a katalógus (kártyák, adatlapok, univerzális keresés, csillagkép, a „Mondd meg, mi a teendőd” tervező) |
| `demo/` | rövid, hang nélküli bemutatóvideók (valódi képernyőfelvételek) **27 nyelvű feliratokkal és átiratokkal** (MI-fordítás, anyanyelvi lektorálás nélkül; a képen látható felület az alkalmazás nyelvein marad); a `tools/demo-web/subs-extra.mjs` és a `demo-i18n.mjs` újragenerálja őket a `data/demo-i18n/` könyvtárból |
| `transparenta.html` | az auditok eredményei, **a portfólió állapota**, **a mért audit** (alkalmazásonkénti pontszám), a külső források állapota; 8 nyelv |
| `fff-kit/` | a közös készlet (CSP, az „Átláthatóság” párbeszédablak, biztonsági mentés, i18n, p2p, sync, bridge…) és a `build.mjs` |
| `tools/` | a katalógus-szinkronizálás, a közös `fff-*.js` motorok, a boríték-injektor, az audit (`audit-run.mjs`), az ellenséges tesztsorozat (`audit-adversarial.mjs`), az állapottábla (`portfolio-health.mjs`), a források frissítése (`refresh/`) |
| `data/` | `catalog-meta.json` (adatlapok, kapcsolatok, lefedettség, állapot), `score-legacy.json` (az elavult kézi pontszám archívuma), `flows.json` (folyamatok), `sources.json` + `source-health.json` (külső források), `transparenta.json` (audit + állapot) |
| `docs/` | a boríték specifikációja, felfedezés, folyamatok, az ég–idő csomag, tartományok, **a szerzői útmutató**, **a visszatekintés**, **az ellenséges audit** |
| `tests/` | a központ tesztjei (Node + Chromium, letiltott hálózat) |
| `ROADMAP.md` | ami következik |

## Dokumentáció

- [A szerzői útmutató](docs/GHID-AUTORI.md): hogyan kapcsolj be egy alkalmazást (boríték, bizonyítékok, lefedettség, kapcsolatok, források, közös motorok, kötelező tesztek, pontszám).
- [Az FFF boríték](docs/FFF-ENVELOPE.md) · [Felfedezés](docs/DESCOPERIRE.md) · [Folyamatok](docs/FLUXURI.md) · [Az ég–idő csomag](docs/SUITA-CER-TIMP.md) · [Tartományok](docs/DOMENII.md) · [A szerző döntései](docs/DECIZII-AUTOR.md) · [Kompatibilitás régi böngészőkkel](docs/COMPATIBILITATE.md)
- [A 0–8. szakaszok visszatekintése](docs/RETROSPECTIVA.md): mit használtak, mit nem, mit javasolnak eltávolítani (mért adatok alapján megítélve).
- [Az automatikus fordítások felülvizsgálata](docs/TRADUCERI-REVIZIE.md): mit ellenőriz a gépi vizsgálat (`tools/traduceri-control.mjs`), mit javítottak ki, mely fájlok várnak anyanyelvi beszélőkre · [hogyan javíts és jelöld meg: „felülvizsgálta: <név>”](docs/TRADUCERI-CONTRIBUTIE.md).
- [Az ellenséges audit, 2026 novembere](docs/AUDIT-ADVERSARIAL-2026-11.md): mit ellenőriztek (150 alkalmazás × 8 nyelv, ellenséges tárolás, kis képernyők, CSP, szimulált régi motor), mit találtak osztályonként, a tanulságos esetek, a korlátok és hogyan ismételhető meg (`tools/audit-adversarial.mjs`).

## Gyakori parancsok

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

CI: `hub-test.yml` (katalógus, átláthatóság, offline, dokumentumok), `refresh-test.yml` (elemzők és küszöbértékek), `refresh.yml` (a források időszakos frissítése; hálózatot csak itt használnak), `fff-check.yml` (újrafelhasználható workflow, amelyet az alkalmazások tárolói hívnak meg).

## Alapelvek

Offline és fiók nélkül · clean-room · az adatok a felhasználóéi maradnak · megerősítés minden importálás előtt · őszinteség a felhasználó felé (a korlátok az adatlapon olvashatók) · nyolc nyelv azonos szinten · MIT; csak Buy Me a Coffee.

Szerző: Alexandru-Ionuț Chiuță (Alexio), független személyes projektek, nem valamely intézmény szolgáltatásai.
