# chiuta.ro: l'hub delle applicazioni «senza frontiere»

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · **Italiano** · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

L'hub raccoglie **161 applicazioni single-file** (pagine HTML singole, in gran parte offline) e 4 programmi nativi (OSATURA, VERIGA, TEZAUR, LegatorOCR), il loro kit comune `fff-kit`, la busta `.fff.json` con cui si scambiano i risultati senza server, e gli strumenti che mantengono tutto onesto: il catalogo, l'audit, la salute delle fonti. Senza account, senza telemetria, senza pubblicità; licenza MIT; interfaccia in 8 lingue (ro, en, fr, it, es, pt, de, hu).

*In breve, in inglese:* un hub per 161 applicazioni single-file senza tracciamento commerciale («trade-free», un solo file HTML ciascuna, in gran parte offline) più 4 programmi nativi, il loro kit comune (`fff-kit`), la busta `.fff.json` che permette loro di passarsi i risultati senza un server, e gli strumenti che mantengono onesto il portafoglio (sincronizzazione del catalogo, audit misurato riproducibile, monitoraggio della salute delle fonti). Tutta la documentazione è prima di tutto in romeno; l'interfaccia di ogni applicazione è in 8 lingue.

## Cosa trovi qui

| Percorso | Cos'è |
|---|---|
| `index.html` | il catalogo (schede, ricerca universale, costellazione, pianificatore «Dimmi cosa devi fare») |
| `demo/` | brevi video dimostrativi senza audio (registrazioni reali dello schermo) con **sottotitoli e trascrizioni in 27 lingue** (tradotti con IA, senza revisione madrelingua; l'interfaccia visibile nell'immagine resta nelle lingue dell'applicazione); `tools/demo-web/subs-extra.mjs` e `demo-i18n.mjs` li rigenerano da `data/demo-i18n/` |
| `transparenta.html` | i risultati degli audit, **la salute del portafoglio**, **l'audit misurato** (punteggio per applicazione), la salute delle fonti esterne; 8 lingue |
| `fff-kit/` | il kit comune (CSP, finestra «Trasparenza», copia di sicurezza, i18n, p2p, sync, bridge…) e `build.mjs` |
| `tools/` | la sincronizzazione del catalogo, i motori comuni `fff-*.js`, l'iniettore di busta, l'audit (`audit-run.mjs`), la batteria avversariale (`audit-adversarial.mjs`), il quadro di salute (`portfolio-health.mjs`), l'aggiornamento delle fonti (`refresh/`) |
| `data/` | `catalog-meta.json` (schede, relazioni, copertura, stato), `score-legacy.json` (archivio del punteggio manuale deprecato), `flows.json` (flussi), `sources.json` + `source-health.json` (fonti esterne), `transparenta.json` (audit + salute) |
| `docs/` | la specifica della busta, la scoperta, i flussi, la suite cielo–tempo, i domini, **la guida per gli autori**, **la retrospettiva**, **l'audit avversariale** |
| `tests/` | i test dell'hub (Node + Chromium, rete bloccata) |
| `ROADMAP.md` | cosa verrà dopo |

## Documentazione

- [La guida per gli autori](docs/GHID-AUTORI.md): come collegare un'applicazione (busta, prove, copertura, relazioni, fonti, motori comuni, test obbligatori, punteggio).
- [La busta FFF](docs/FFF-ENVELOPE.md) · [Scoperta](docs/DESCOPERIRE.md) · [Flussi](docs/FLUXURI.md) · [La suite cielo–tempo](docs/SUITA-CER-TIMP.md) · [Domini](docs/DOMENII.md) · [Decisioni dell'autore](docs/DECIZII-AUTOR.md) · [Compatibilità con i browser vecchi](docs/COMPATIBILITATE.md)
- [La retrospettiva delle tappe 0–8](docs/RETROSPECTIVA.md): cosa è stato usato, cosa no, cosa si propone di eliminare (giudicato su dati misurati).
- [La revisione delle traduzioni automatiche](docs/TRADUCERI-REVIZIE.md): cosa verifica il controllo meccanico (`tools/traduceri-control.mjs`), cosa è stato corretto, quali file attendono madrelingua · [come correggere e segnare «rivisto da <nome>»](docs/TRADUCERI-CONTRIBUTIE.md).
- [L'audit avversariale di novembre 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): cosa è stato verificato (150 applicazioni × 8 lingue, archiviazione ostile, schermi piccoli, CSP, motore vecchio simulato), cosa è stato trovato per classi, i casi istruttivi, i limiti e come si ripete (`tools/audit-adversarial.mjs`).

## Comandi comuni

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

CI: `hub-test.yml` (catalogo, trasparenza, offline, documenti), `refresh-test.yml` (parser e soglie), `refresh.yml` (aggiornamento periodico delle fonti; la rete si usa solo qui), `fff-check.yml` (workflow riutilizzabile chiamato dai repository delle applicazioni).

## Principi

Offline e senza account · clean-room · i dati restano dell'utente · conferma prima di qualsiasi importazione · onestà verso l'utente (limiti scritti sulla scheda) · otto lingue allo stesso livello · MIT; solo Buy Me a Coffee.

Autore: Alexandru-Ionuț Chiuță (Alexio), progetti personali indipendenti, non servizi di alcuna istituzione.
