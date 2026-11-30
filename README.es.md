# chiuta.ro: el hub de aplicaciones «sin fronteras»

[English](README.md) · [Română](README.ro.md) · [Français](README.fr.md) · [Italiano](README.it.md) · **Español** · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русиньскый язык](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

El hub reúne **161 aplicaciones single-file** (páginas HTML únicas, en su mayoría sin conexión) y 4 programas nativos (OSATURA, VERIGA, TEZAUR, LegatorOCR), su kit común `fff-kit`, el sobre `.fff.json` mediante el cual se pasan resultados sin servidor, y las herramientas que mantienen todo honesto: el catálogo, la auditoría, la salud de las fuentes. Sin cuenta, sin telemetría, sin anuncios; licencia MIT; interfaz en 8 idiomas (ro, en, fr, it, es, pt, de, hu).

*En resumen, en inglés:* un hub para 161 aplicaciones single-file sin rastreo comercial («trade-free», un solo archivo HTML cada una, en su mayoría sin conexión) más 4 programas nativos, su kit común (`fff-kit`), el sobre `.fff.json` que les permite pasarse resultados sin servidor, y las herramientas que mantienen honesto el portafolio (sincronización del catálogo, auditoría medida reproducible, monitorización de la salud de las fuentes). Toda la documentación está primero en rumano; la interfaz de cada aplicación está en 8 idiomas.

## Qué encontrarás aquí

| Ruta | Qué es |
|---|---|
| `index.html` | el catálogo (tarjetas, fichas, búsqueda universal, constelación, planificador «Dime qué tienes que hacer») |
| `demo/` | vídeos de demostración breves sin sonido (grabaciones reales de la pantalla) con **subtítulos y transcripciones en 27 idiomas** (traducidos con IA, sin revisión nativa; la interfaz visible en la imagen permanece en los idiomas de la aplicación); `tools/demo-web/subs-extra.mjs` y `demo-i18n.mjs` los regeneran a partir de `data/demo-i18n/` |
| `transparenta.html` | los resultados de las auditorías, **la salud del portafolio**, **la auditoría medida** (puntuación por aplicación), la salud de las fuentes externas; 8 idiomas |
| `fff-kit/` | el kit común (CSP, el cuadro «Transparencia», copia de seguridad, i18n, p2p, sync, bridge…) y `build.mjs` |
| `tools/` | la sincronización del catálogo, los motores comunes `fff-*.js`, el inyector de sobre, la auditoría (`audit-run.mjs`), la batería adversarial (`audit-adversarial.mjs`), el cuadro de salud (`portfolio-health.mjs`), la actualización de fuentes (`refresh/`) |
| `data/` | `catalog-meta.json` (fichas, relaciones, cobertura, estado), `score-legacy.json` (archivo de la puntuación manual obsoleta), `flows.json` (flujos), `sources.json` + `source-health.json` (fuentes externas), `transparenta.json` (auditoría + salud) |
| `docs/` | la especificación del sobre, descubrimiento, flujos, la suite cielo–tiempo, dominios, **la guía de autores**, **la retrospectiva**, **la auditoría adversarial** |
| `tests/` | las pruebas del hub (Node + Chromium, red bloqueada) |
| `ROADMAP.md` | lo que viene |

## Documentación

- [La guía de autores](docs/GHID-AUTORI.md): cómo conectar una aplicación (sobre, pruebas, cobertura, relaciones, fuentes, motores comunes, pruebas obligatorias, puntuación).
- [El sobre FFF](docs/FFF-ENVELOPE.md) · [Descubrimiento](docs/DESCOPERIRE.md) · [Flujos](docs/FLUXURI.md) · [La suite cielo–tiempo](docs/SUITA-CER-TIMP.md) · [Dominios](docs/DOMENII.md) · [Decisiones del autor](docs/DECIZII-AUTOR.md) · [Compatibilidad con navegadores antiguos](docs/COMPATIBILITATE.md)
- [La retrospectiva de las etapas 0–8](docs/RETROSPECTIVA.md): qué se usó, qué no, qué se propone retirar (juzgado con datos medidos).
- [La revisión de las traducciones automáticas](docs/TRADUCERI-REVIZIE.md): qué comprueba el control mecánico (`tools/traduceri-control.mjs`), qué se corrigió, qué archivos esperan a hablantes nativos · [cómo corregir y marcar «revisado por <nombre>»](docs/TRADUCERI-CONTRIBUTIE.md).
- [La auditoría adversarial de noviembre de 2026](docs/AUDIT-ADVERSARIAL-2026-11.md): qué se verificó (150 aplicaciones × 8 idiomas, almacenamiento hostil, pantallas pequeñas, CSP, motor antiguo simulado), qué se encontró por clases, los casos instructivos, los límites y cómo se repite (`tools/audit-adversarial.mjs`).

## Comandos habituales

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

CI: `hub-test.yml` (catálogo, transparencia, sin conexión, documentos), `refresh-test.yml` (analizadores y umbrales), `refresh.yml` (actualización periódica de las fuentes; la red se usa solo aquí), `fff-check.yml` (workflow reutilizable llamado por los repositorios de las aplicaciones).

## Principios

Sin conexión y sin cuenta · clean-room · los datos siguen siendo del usuario · confirmación antes de cualquier importación · honestidad hacia el usuario (límites escritos en la ficha) · ocho idiomas al mismo nivel · MIT; solo Buy Me a Coffee.

Autor: Alexandru-Ionuț Chiuță (Alexio), proyectos personales independientes, no servicios de ninguna institución.
