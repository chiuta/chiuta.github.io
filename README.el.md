# chiuta.ro: ο κόμβος των εφαρμογών «χωρίς σύνορα»

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · **Ελληνικά** · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

Ο κόμβος συγκεντρώνει **161 εφαρμογές single-file** (μεμονωμένες σελίδες HTML, ως επί το πλείστον εκτός σύνδεσης) και 4 εγγενή προγράμματα (OSATURA, VERIGA, TEZAUR, LegatorOCR), το κοινό τους κιτ `fff-kit`, τον φάκελο `.fff.json` μέσω του οποίου ανταλλάσσουν αποτελέσματα χωρίς διακομιστή, και τα εργαλεία που διατηρούν τα πάντα ειλικρινή: τον κατάλογο, τον έλεγχο, την υγεία των πηγών. Χωρίς λογαριασμό, χωρίς τηλεμετρία, χωρίς διαφημίσεις· άδεια MIT· διεπαφή σε 8 γλώσσες (ro, en, fr, it, es, pt, de, hu).

*Εν συντομία στα αγγλικά:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## Τι θα βρεις εδώ

| Διαδρομή | Τι είναι |
|---|---|
| `index.html` | ο κατάλογος (κάρτες, δελτία, καθολική αναζήτηση, αστερισμός, σχεδιαστής «Πες μου τι έχεις να κάνεις») |
| `demo/` | βίντεο επίδειξης χωρίς ήχο (πραγματικές εγγραφές οθόνης) με **υπότιτλους και απομαγνητοφωνήσεις σε 27 γλώσσες** (μεταφρασμένα με τεχνητή νοημοσύνη, χωρίς αναθεώρηση από φυσικούς ομιλητές· η διεπαφή στην εικόνα παραμένει στις γλώσσες των εφαρμογών)· τα `tools/demo-web/subs-extra.mjs` και `demo-i18n.mjs` τα αναδημιουργούν από το `data/demo-i18n/` |
| `transparenta.html` | τα αποτελέσματα των ελέγχων, **η υγεία του χαρτοφυλακίου**, **ο μετρημένος έλεγχος** (βαθμολογία ανά εφαρμογή), η υγεία των εξωτερικών πηγών· 8 γλώσσες |
| `fff-kit/` | το κοινό κιτ (CSP, διάλογος «Διαφάνεια», αντίγραφο ασφαλείας, i18n, p2p, sync, bridge…) και το `build.mjs` |
| `tools/` | συγχρονισμός του καταλόγου, κοινές μηχανές `fff-*.js`, εισαγωγέας του φακέλου, έλεγχος (`audit-run.mjs`), αντιπαραθετική συστοιχία δοκιμών (`audit-adversarial.mjs`), πίνακας υγείας (`portfolio-health.mjs`), ανανέωση των πηγών (`refresh/`) |
| `data/` | `catalog-meta.json` (δελτία, σχέσεις, κάλυψη, κατάσταση), `score-legacy.json` (αρχείο της παρωχημένης χειροκίνητης βαθμολογίας), `flows.json` (ροές), `sources.json` + `source-health.json` (εξωτερικές πηγές), `transparenta.json` (έλεγχος + υγεία) |
| `docs/` | η προδιαγραφή του φακέλου, ανακάλυψη, ροές, η σουίτα ουρανού–χρόνου, τομείς, **ο οδηγός των συγγραφέων**, **η αναδρομή**, **ο αντιπαραθετικός έλεγχος** |
| `tests/` | οι δοκιμές του κόμβου (Node + Chromium, δίκτυο αποκλεισμένο) |
| `ROADMAP.md` | τι ακολουθεί |

## Τεκμηρίωση

- [Ο οδηγός των συγγραφέων](docs/GHID-AUTORI.md): πώς συνδέεις μια εφαρμογή (φάκελος, αποδείξεις, κάλυψη, σχέσεις, πηγές, κοινές μηχανές, υποχρεωτικές δοκιμές, βαθμολογία).
- [Ο φάκελος FFF](docs/FFF-ENVELOPE.md) · [Ανακάλυψη](docs/DESCOPERIRE.md) · [Ροές](docs/FLUXURI.md) · [Η σουίτα ουρανού–χρόνου](docs/SUITA-CER-TIMP.md) · [Τομείς](docs/DOMENII.md) · [Αποφάσεις του συγγραφέα](docs/DECIZII-AUTOR.md) · [Συμβατότητα με παλιούς φυλλομετρητές](docs/COMPATIBILITATE.md)
- [Αναδρομή των σταδίων 0–8](docs/RETROSPECTIVA.md): τι χρησιμοποιήθηκε, τι όχι, τι προτείνεται να αφαιρεθεί (κρίση βάσει μετρημένων δεδομένων).
- [Αναθεώρηση των αυτόματων μεταφράσεων](docs/TRADUCERI-REVIZIE.md): τι ελέγχει ο μηχανικός έλεγχος (`tools/traduceri-control.mjs`), τι διορθώθηκε, ποια αρχεία περιμένουν φυσικούς ομιλητές · [πώς διορθώνεις και σημειώνεις «αναθεωρήθηκε από <όνομα>»](docs/TRADUCERI-CONTRIBUTIE.md).
- [Ο αντιπαραθετικός έλεγχος του Νοεμβρίου 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): τι ελέγχθηκε (150 εφαρμογές × 8 γλώσσες, εχθρικός χώρος αποθήκευσης, μικρές οθόνες, CSP, προσομοιωμένη παλιά μηχανή), τι βρέθηκε ανά κατηγορία, διδακτικές περιπτώσεις, όρια και πώς επαναλαμβάνεται (`tools/audit-adversarial.mjs`).

## Συνήθεις εντολές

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

CI: `hub-test.yml` (κατάλογος, διαφάνεια, εκτός σύνδεσης, έγγραφα), `refresh-test.yml` (αναλυτές και όρια), `refresh.yml` (περιοδική ανανέωση των πηγών· το δίκτυο χρησιμοποιείται μόνο εδώ), `fff-check.yml` (επαναχρησιμοποιήσιμο workflow που καλείται από τα αποθετήρια των εφαρμογών).

## Αρχές

Εκτός σύνδεσης και χωρίς λογαριασμό · clean-room · τα δεδομένα παραμένουν στον χρήστη · επιβεβαίωση πριν από κάθε εισαγωγή · ειλικρίνεια απέναντι στον χρήστη (τα όρια είναι γραμμένα στο δελτίο) · οκτώ γλώσσες στο ίδιο επίπεδο · MIT· μόνο Buy Me a Coffee.

Συγγραφέας: Alexandru-Ionuț Chiuță (Alexio), ανεξάρτητα προσωπικά έργα, όχι υπηρεσίες κάποιου ιδρύματος.
