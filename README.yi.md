# chiuta.ro: דער צענטער פֿון אַפּלאַקאַציעס „אָן גרענעצן”

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · **ייִדיש** · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

דער צענטער פֿאַראייניקט **161 אַפּלאַקאַציעס single-file** (איינצלנע HTML־בלעטער, מערסטנס אָפֿלײַן) און 4 נאַטיווע פּראָגראַמען (OSATURA, VERIGA, TEZAUR, LegatorOCR), זייער געמיינזאַם קיט `fff-kit`, דעם קאָנווערט `.fff.json` דורך וועלכן זיי גיבן איינער דעם אַנדערן רעזולטאַטן אָן סערווער, און די כּלים וואָס האַלטן אַלץ ערלעך: דעם קאַטאַלאָג, דעם אַודיט, די געזונט פֿון די קוואַלן. אָן קאָנטאָ, אָן טעלעמעטריע, אָן רעקלאַמעס; MIT־לייסענס; ינטערפֿייס אין 8 שפּראַכן (ro, en, fr, it, es, pt, de, hu).

*בקיצור אויף ענגליש:* a hub for 161 single-file, trade-free apps (one HTML file each, mostly offline) plus 4 native programs, their shared kit (`fff-kit`), the `.fff.json` envelope that lets them pass results to each other without a server, and the tooling that keeps the portfolio honest (catalog sync, a reproducible measured audit, source-health monitoring). Everything is in Romanian-first documentation; the UI of each app is in 8 languages.

## וואָס איר געפֿינט דאָ

| דרך | וואָס עס איז |
|---|---|
| `index.html` | דער קאַטאַלאָג (קאַרטלעך, באַשרײַבונגען, אוניווערסאַלע זוכונג, קאָנסטעלאַציע, פּלאַנירער „זאָג מיר וואָס דו האָסט צו טאָן”) |
| `demo/` | דעמאָ־ווידעאָס אָן טאָן (אמתע ביילדשירעם־אַרויפֿנעמונגען) מיט **אונטערטיטלען און טראַנסקריפּטן אין 27 שפּראַכן** (איבערגעזעצט מיט קינסטלעכער אינטעליגענץ, אָן איבערקוק פֿון געבוירענע רעדער; דער ינטערפֿייס אינעם בילד בלײַבט אין די שפּראַכן פֿון די אַפּלאַקאַציעס); `tools/demo-web/subs-extra.mjs` און `demo-i18n.mjs` שאַפֿן זיי נײַ פֿון `data/demo-i18n/` |
| `transparenta.html` | די רעזולטאַטן פֿון די אַודיטן, **די געזונט פֿון דעם פּאָרטפֿעל**, **דער געמאָסענער אַודיט** (אָפּשאַצונג פּער אַפּלאַקאַציע), די געזונט פֿון די פֿרעמדע קוואַלן; 8 שפּראַכן |
| `fff-kit/` | דאָס געמיינזאַמע קיט (CSP, דער דיאַלאָג „טראַנספּאַרענץ”, זיכערהייט־קאָפּיע, i18n, p2p, sync, bridge…) און `build.mjs` |
| `tools/` | סינכראָניזירונג פֿון קאַטאַלאָג, געמיינזאַמע מאָטאָרן `fff-*.js`, אינדזשעקטאָר פֿון קאָנווערט, אַודיט (`audit-run.mjs`), קעגנערישע באַטעריע פֿון טעסטן (`audit-adversarial.mjs`), געזונט־טאַבלע (`portfolio-health.mjs`), דערפֿרישונג פֿון קוואַלן (`refresh/`) |
| `data/` | `catalog-meta.json` (באַשרײַבונגען, באַציִונגען, דעקונג, צושטאַנד), `score-legacy.json` (אַרכיוו פֿון דער אָפּגעשאַפֿענער האַנט־אָפּשאַצונג), `flows.json` (פֿליסן), `sources.json` + `source-health.json` (פֿרעמדע קוואַלן), `transparenta.json` (אַודיט + געזונט) |
| `docs/` | די ספּעציפֿיקאַציע פֿון קאָנווערט, אַנטדעקונג, פֿליסן, די הימל־צײַט־סוויטע, דאָמענען, **דער פֿירער פֿאַר מחברים**, **די רעטראָספּעקטיוו**, **דער קעגנערישער אַודיט** |
| `tests/` | די טעסטן פֿון צענטער (Node + Chromium, נעץ בלאָקירט) |
| `ROADMAP.md` | וואָס קומט שפּעטער |

## דאָקומענטאַציע

- [דער פֿירער פֿאַר מחברים](docs/GHID-AUTORI.md): ווי אַזוי צו פֿאַרבינדן אַן אַפּלאַקאַציע (קאָנווערט, באַווײַזן, דעקונג, באַציִונגען, קוואַלן, געמיינזאַמע מאָטאָרן, פֿליכטיקע טעסטן, אָפּשאַצונג).
- [דער FFF־קאָנווערט](docs/FFF-ENVELOPE.md) · [אַנטדעקונג](docs/DESCOPERIRE.md) · [פֿליסן](docs/FLUXURI.md) · [די הימל־צײַט־סוויטע](docs/SUITA-CER-TIMP.md) · [דאָמענען](docs/DOMENII.md) · [באַשלוסן פֿון דעם מחבר](docs/DECIZII-AUTOR.md) · [קאָמפּאַטיבילקייט מיט אַלטע בראַוזערס](docs/COMPATIBILITATE.md)
- [די רעטראָספּעקטיוו פֿון עטאַפּן 0–8](docs/RETROSPECTIVA.md): וואָס איז גענוצט געוואָרן, וואָס ניט, וואָס מען שלאָגט פֿאָר אַרויסצונעמען (באַמוטיקט לויט געמאָסענע דאַטן).
- [איבערקוק פֿון די אויטאָמאַטישע איבערזעצונגען](docs/TRADUCERI-REVIZIE.md): וואָס די מעכאַנישע קאָנטראָל קאָנטראָלירט (`tools/traduceri-control.mjs`), וואָס איז פֿאַרריכט געוואָרן, וועלכע דאַטייען ווארטן אויף געבוירענע רעדער · [ווי אַזוי מען פֿאַרריכט און צייכנט „איבערגעקוקט דורך <נאָמען>”](docs/TRADUCERI-CONTRIBUTIE.md).
- [דער קעגנערישער אַודיט פֿון נאָוועמבער 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): וואָס איז אָפּגעפּרופֿט געוואָרן (150 אַפּלאַקאַציעס × 8 שפּראַכן, פֿײַנדלעכע אָפּהיטונג, קליינע שירעמס, CSP, סימולירטער אַלטער מאָטאָר), וואָס איז געפֿונען געוואָרן לויט קלאַסן, לערנדיקע פֿאַלן, גרענעצן און ווי אַזוי מען איבערחזרט עס (`tools/audit-adversarial.mjs`).

## געוויינטלעכע קאָמאַנדעס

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

CI: `hub-test.yml` (קאַטאַלאָג, טראַנספּאַרענץ, אָפֿלײַן, דאָקומענטן), `refresh-test.yml` (פּאַרסערס און שוועלן), `refresh.yml` (פּעריאָדישע דערפֿרישונג פֿון די קוואַלן; דאָס נעץ ווערט גענוצט נאָר דאָ), `fff-check.yml` (איבערנוצבאַרער workflow וואָס ווערט גערופֿן פֿון די ריפּאָזיטאָריעס פֿון די אַפּלאַקאַציעס).

## פּרינציפּן

אָפֿלײַן און אָן קאָנטאָ · clean-room · די דאַטן בלײַבן בײַם באַניצער · באַשטעטיקונג פֿאַר יעדן אימפּאָרט · ערלעכקייט צום באַניצער (די גרענעצן זענען געשריבן אין דער באַשרײַבונג) · אַכט שפּראַכן אויף דער זעלבער שטאַפּל · MIT; נאָר Buy Me a Coffee.

מחבר: Alexandru-Ionuț Chiuță (Alexio), אומאָפּהענגיקע פּערזענלעכע פּראָיעקטן, נישט דינסטן פֿון קיין אינסטיטוציע.
