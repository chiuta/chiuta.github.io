# chiuta.ro: der Hub der Anwendungen „ohne Grenzen“

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · **Deutsch** · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Der Hub versammelt **161 Single-File-Anwendungen** (einzelne HTML-Seiten, größtenteils offline) und 4 native Programme (OSATURA, VERIGA, TEZAUR, LegatorOCR), ihr gemeinsames Kit `fff-kit`, den Umschlag `.fff.json`, über den sie einander Ergebnisse ohne Server übergeben, und die Werkzeuge, die alles ehrlich halten: den Katalog, das Audit, die Gesundheit der Quellen. Ohne Konto, ohne Telemetrie, ohne Werbung; MIT-Lizenz; Oberfläche in 8 Sprachen (ro, en, fr, it, es, pt, de, hu).

*Kurz auf Englisch:* ein Hub für 161 Single-File-Anwendungen ohne kommerzielles Tracking („trade-free“, je eine HTML-Datei, größtenteils offline) plus 4 native Programme, ihr gemeinsames Kit (`fff-kit`), den Umschlag `.fff.json`, mit dem sie einander Ergebnisse ohne Server weitergeben können, und das Werkzeug, das das Portfolio ehrlich hält (Katalogsynchronisierung, ein reproduzierbares gemessenes Audit, Überwachung der Quellengesundheit). Die gesamte Dokumentation ist zuerst auf Rumänisch; die Oberfläche jeder Anwendung ist in 8 Sprachen.

## Was du hier findest

| Pfad | Was es ist |
|---|---|
| `index.html` | der Katalog (Karten, Datenblätter, Universalsuche, Konstellation, Planer „Sag mir, was du zu tun hast“) |
| `demo/` | kurze Demovideos ohne Ton (echte Bildschirmaufnahmen) mit **Untertiteln und Transkripten in 27 Sprachen** (KI-übersetzt, ohne muttersprachliche Prüfung; die im Bild sichtbare Oberfläche bleibt in den Sprachen der Anwendung); `tools/demo-web/subs-extra.mjs` und `demo-i18n.mjs` erzeugen sie aus `data/demo-i18n/` neu |
| `transparenta.html` | die Ergebnisse der Audits, **die Gesundheit des Portfolios**, **das gemessene Audit** (Punktzahl je Anwendung), die Gesundheit der externen Quellen; 8 Sprachen |
| `fff-kit/` | das gemeinsame Kit (CSP, der Dialog „Transparenz“, Sicherungskopie, i18n, p2p, sync, bridge…) und `build.mjs` |
| `tools/` | die Katalogsynchronisierung, die gemeinsamen Engines `fff-*.js`, der Umschlag-Injektor, das Audit (`audit-run.mjs`), die adversariale Testbatterie (`audit-adversarial.mjs`), das Gesundheitsboard (`portfolio-health.mjs`), die Quellenaktualisierung (`refresh/`) |
| `data/` | `catalog-meta.json` (Datenblätter, Beziehungen, Abdeckung, Zustand), `score-legacy.json` (Archiv der veralteten manuellen Punktzahl), `flows.json` (Abläufe), `sources.json` + `source-health.json` (externe Quellen), `transparenta.json` (Audit + Gesundheit) |
| `docs/` | die Umschlag-Spezifikation, Entdeckung, Abläufe, die Himmel–Zeit-Suite, Domänen, **der Autorenleitfaden**, **der Rückblick**, **das adversariale Audit** |
| `tests/` | die Tests des Hubs (Node + Chromium, Netzwerk gesperrt) |
| `ROADMAP.md` | was als Nächstes kommt |

## Dokumentation

- [Der Autorenleitfaden](docs/GHID-AUTORI.md): wie du eine Anwendung anbindest (Umschlag, Nachweise, Abdeckung, Beziehungen, Quellen, gemeinsame Engines, verpflichtende Tests, Punktzahl).
- [Der FFF-Umschlag](docs/FFF-ENVELOPE.md) · [Entdeckung](docs/DESCOPERIRE.md) · [Abläufe](docs/FLUXURI.md) · [Die Himmel–Zeit-Suite](docs/SUITA-CER-TIMP.md) · [Domänen](docs/DOMENII.md) · [Entscheidungen des Autors](docs/DECIZII-AUTOR.md) · [Kompatibilität mit alten Browsern](docs/COMPATIBILITATE.md)
- [Der Rückblick auf die Etappen 0–8](docs/RETROSPECTIVA.md): was benutzt wurde, was nicht, was zur Entfernung vorgeschlagen wird (beurteilt anhand gemessener Daten).
- [Die Überprüfung der automatischen Übersetzungen](docs/TRADUCERI-REVIZIE.md): was die mechanische Kontrolle prüft (`tools/traduceri-control.mjs`), was korrigiert wurde, welche Dateien auf Muttersprachler warten · [wie du korrigierst und „geprüft von <Name>“ vermerkst](docs/TRADUCERI-CONTRIBUTIE.md).
- [Das adversariale Audit vom November 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): was geprüft wurde (150 Anwendungen × 8 Sprachen, feindlicher Speicher, kleine Bildschirme, CSP, simulierte alte Engine), was nach Klassen gefunden wurde, die lehrreichen Fälle, die Grenzen und wie es wiederholt wird (`tools/audit-adversarial.mjs`).

## Gängige Befehle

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

CI: `hub-test.yml` (Katalog, Transparenz, offline, Dokumente), `refresh-test.yml` (Parser und Schwellenwerte), `refresh.yml` (periodische Aktualisierung der Quellen; das Netzwerk wird nur hier benutzt), `fff-check.yml` (wiederverwendbarer Workflow, der von den Repositories der Anwendungen aufgerufen wird).

## Prinzipien

Offline und ohne Konto · Clean-Room · die Daten bleiben Eigentum des Nutzers · Bestätigung vor jedem Import · Ehrlichkeit gegenüber dem Nutzer (Grenzen stehen im Datenblatt) · acht Sprachen auf gleichem Niveau · MIT; nur Buy Me a Coffee.

Autor: Alexandru-Ionuț Chiuță (Alexio), unabhängige persönliche Projekte, keine Dienste irgendeiner Institution.
