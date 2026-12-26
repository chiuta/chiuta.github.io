(function(){
 'use strict';
 var LANGS={en:'English',ro:'Română',fr:'Français',it:'Italiano',es:'Español',pt:'Português',de:'Deutsch',hu:'Magyar',ru:'Русский',uk:'Українська',pl:'Polski',cs:'Čeština',sk:'Slovenčina',hr:'Hrvatski',tr:'Türkçe',bg:'Български',mk:'Македонски',sq:'Shqip',sr:'Српски',el:'Ελληνικά',hy:'Հայերեն',yi:'ייִדיש',rue:'Русинська',rmy:'Romani čhib',crh:'Qırımtatarca',eo:'Esperanto',la:'Latina',ja:'日本語',ko:'한국어',zh:'简体中文'};
 var EXTRA={ru:1,uk:1,pl:1,cs:1,sk:1,hr:1,tr:1,bg:1,mk:1,sq:1,sr:1,el:1,hy:1,yi:1,rue:1,rmy:1,crh:1,eo:1,la:1,ja:1,ko:1,zh:1},RTL={yi:1};
 var UI={
  en:{apps:'apps',reel:'Section reel',h1:'Demo videos',lead:'Short silent screen recordings of each app’s interface, with subtitles in 30 languages. Hosted here, no third-party player, nothing sent anywhere.',lang:'Language',search:'Search apps…',all:'All categories',open:'Open app',readme:'README',transcript:'Transcript',none:'No app matches.',foot:'Personal projects, not official services.',dur:'s',native:'Native programs: terminal demos with subtitles and an optional synthetic voice →'},
  ro:{apps:'aplicații',reel:'Compilația secțiunii',h1:'Filmulețe demo',lead:'Înregistrări scurte, fără sunet, ale interfeței fiecărei aplicații, cu subtitrări în 30 de limbi. Găzduite aici, fără player extern, nimic nu e trimis nicăieri.',lang:'Limbă',search:'Caută aplicații…',all:'Toate categoriile',open:'Deschide',readme:'README',transcript:'Transcriere',none:'Nicio aplicație nu se potrivește.',foot:'Proiecte personale, nu servicii oficiale.',dur:'s',native:'Programe native: demonstrații în terminal, cu subtitrări și voce sintetică opțională →'},
  fr:{apps:'applications',reel:'Compilation de la section',h1:'Vidéos de démonstration',lead:'Courts enregistrements d’écran, sans son, de l’interface de chaque application, sous-titrés en 30 langues. Hébergés ici, sans lecteur tiers, rien n’est envoyé ailleurs.',lang:'Langue',search:'Rechercher une application…',all:'Toutes les catégories',open:'Ouvrir',readme:'README',transcript:'Transcription',none:'Aucune application ne correspond.',foot:'Projets personnels, pas des services officiels.',dur:'s',native:'Programmes natifs : démonstrations en terminal, sous-titrées, voix de synthèse en option →'},
  it:{apps:'app',reel:'Raccolta della sezione',h1:'Video dimostrativi',lead:'Brevi registrazioni dello schermo, senza audio, dell’interfaccia di ogni app, con sottotitoli in 30 lingue. Ospitati qui, senza player di terzi, nulla viene inviato altrove.',lang:'Lingua',search:'Cerca app…',all:'Tutte le categorie',open:'Apri',readme:'README',transcript:'Trascrizione',none:'Nessuna app corrisponde.',foot:'Progetti personali, non servizi ufficiali.',dur:'s',native:'Programmi nativi: dimostrazioni nel terminale, con sottotitoli e voce sintetica facoltativa →'},
  es:{apps:'aplicaciones',reel:'Recopilación de la sección',h1:'Vídeos de demostración',lead:'Breves grabaciones de pantalla, sin sonido, de la interfaz de cada aplicación, con subtítulos en 30 idiomas. Alojados aquí, sin reproductor de terceros, no se envía nada a ningún sitio.',lang:'Idioma',search:'Buscar aplicaciones…',all:'Todas las categorías',open:'Abrir',readme:'README',transcript:'Transcripción',none:'Ninguna aplicación coincide.',foot:'Proyectos personales, no servicios oficiales.',dur:'s',native:'Programas nativos: demostraciones en terminal, con subtítulos y voz sintética opcional →'},
  pt:{apps:'aplicações',reel:'Compilação da secção',h1:'Vídeos de demonstração',lead:'Gravações de ecrã curtas, sem som, da interface de cada aplicação, com legendas em 30 idiomas. Alojados aqui, sem leitor de terceiros, nada é enviado para lado nenhum.',lang:'Idioma',search:'Pesquisar aplicações…',all:'Todas as categorias',open:'Abrir',readme:'README',transcript:'Transcrição',none:'Nenhuma aplicação corresponde.',foot:'Projetos pessoais, não serviços oficiais.',dur:'s',native:'Programas nativos: demonstrações no terminal, com legendas e voz sintética opcional →'},
  de:{apps:'Apps',reel:'Zusammenschnitt des Bereichs',h1:'Demo-Videos',lead:'Kurze stumme Bildschirmaufnahmen der Oberfläche jeder App, mit Untertiteln in 30 Sprachen. Hier gehostet, kein Fremd-Player, nichts wird irgendwohin gesendet.',lang:'Sprache',search:'Apps suchen…',all:'Alle Kategorien',open:'Öffnen',readme:'README',transcript:'Transkript',none:'Keine App passt.',foot:'Persönliche Projekte, keine offiziellen Dienste.',dur:'s',native:'Native Programme: Terminal-Vorführungen mit Untertiteln und optionaler synthetischer Stimme →'},
  hu:{apps:'alkalmazás',reel:'A szakasz válogatása',h1:'Bemutató videók',lead:'Rövid, hang nélküli képernyőfelvételek minden alkalmazás felületéről, 30 nyelvű felirattal. Itt tárolva, külső lejátszó nélkül, semmit nem küldünk sehová.',lang:'Nyelv',search:'Alkalmazások keresése…',all:'Minden kategória',open:'Megnyitás',readme:'README',transcript:'Átirat',none:'Nincs találat.',foot:'Személyes projektek, nem hivatalos szolgáltatások.',dur:'s',native:'Natív programok: terminálbemutatók felirattal és opcionális szintetikus hanggal →'}
 };
 var $=function(id){return document.getElementById(id)};
 var data=null,lang='en';
 function pick(){
  try{var u=new URLSearchParams(location.search).get('lang');if(u&&LANGS[u])return u}catch(e){}
  try{var s=localStorage.getItem('lang');if(s&&LANGS[s])return s}catch(e){}
  var n=(navigator.language||'en').toLowerCase();return LANGS[n.slice(0,2)]?n.slice(0,2):(LANGS[n.split('-')[0]]?n.split('-')[0]:'en');
 }
 function addTracks(v,vtt){
  while(v.firstChild)v.removeChild(v.firstChild);
  Object.keys(LANGS).forEach(function(l){
   if(!vtt[l])return;
   var t=document.createElement('track');t.kind='subtitles';t.srclang=l;t.label=LANGS[l];t.src=vtt[l];
   if(l===lang)t.default=true;v.appendChild(t);
  });
  v.addEventListener('loadedmetadata',function(){setTrack(v)},{once:true});
  setTimeout(function(){setTrack(v)},300);
 }
 function setTrack(v){for(var i=0;i<v.textTracks.length;i++){v.textTracks[i].mode=v.textTracks[i].language===lang?'showing':'disabled'}}
 function need(l,cb){
  if(!EXTRA[l]||UI[l]){cb();return}
  fetch('i18n/'+l+'.json').then(function(r){return r.json()}).then(function(x){
   UI[l]=x.ui;
   Object.keys(x.sections).forEach(function(k){(data.sections[k]=data.sections[k]||{})[l]=x.sections[k]});
   data.intros=data.intros||{};Object.keys(x.intros).forEach(function(k){(data.intros[k]=data.intros[k]||{})[l]=x.intros[k]});
   data.items.forEach(function(i){var y=x.items[i.slug];if(!y)return;(i.line=i.line||{})[l]=y.line;(i.tags=i.tags||{})[l]=[y.tag]});
   cb();
  }).catch(function(){lang='en';sel.value='en';cb()});
 }
 function render(){
  var u=UI[lang];document.documentElement.lang=lang;document.documentElement.dir=RTL[lang]?'rtl':'ltr';
  $('h1').textContent=u.h1;$('lead').textContent=u.lead;$('nativLink').textContent=u.native;$('lblLang').textContent=u.lang;
  $('q').placeholder=u.search;$('q').setAttribute('aria-label',u.search);$('foot').textContent=u.foot;document.title=u.h1+' — A.I. Chiuță';
  var cat=$('cat'),cur=cat.value;cat.innerHTML='';var o=document.createElement('option');o.value='';o.textContent=u.all;cat.appendChild(o);
  var present={};data.items.forEach(function(i){present[i.section]=1});
  Object.keys(data.sections||{}).forEach(function(k){if(!present[k])return;var op=document.createElement('option');op.value=k;op.textContent=(data.sections[k]&&data.sections[k][lang])||k;cat.appendChild(op)});cat.value=cur;
  try{var sc=new URLSearchParams(location.search).get('sec');if(sc&&data.reels&&data.reels[sc]&&!$('cat').value){$('cat').value=sc}}catch(e){}
  cards();
  if(location.hash){var t=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t)t.scrollIntoView()}
 }
 function cards(){
  var u=UI[lang],q=$('q').value.trim().toLowerCase(),c=$('cat').value,g=$('grid');g.innerHTML='';
  var rb=$('reelBox'),rv=data.reels&&data.reels[c];
  if(c&&rv){rb.hidden=false;$('rt').textContent=((data.sections[c]&&data.sections[c][lang])||c)+' — '+u.reel;var nI=data.items.filter(function(x){return x.section===c}).length;$('reelDesc').textContent=((data.intros&&data.intros[c]&&data.intros[c][lang])||'')+' · '+nI+' '+u.apps+' · '+Math.round(rv.duration)+u.dur;var r=$('reel');if(r.getAttribute('data-sec')!==c){r.setAttribute('data-sec',c);r.poster=rv.poster;r.src=rv.video;addTracks(r,rv.vtt)}}else{rb.hidden=true;var r2=$('reel');r2.pause();r2.removeAttribute('src');r2.removeAttribute('data-sec')}
  var list=data.items.filter(function(i){return(!c||i.section===c)&&(!q||(i.title+' '+(i.line&&i.line[lang]||'')).toLowerCase().indexOf(q)>-1)});
  if(!list.length){var e=document.createElement('div');e.className='empty';e.textContent=u.none;g.appendChild(e);return}
  list.forEach(function(i){
   var a=document.createElement('article');a.className='card';a.id=i.slug;
   var h=document.createElement('h2');h.innerHTML='<span></span><span class="tag"></span>';h.firstChild.textContent=i.title;h.lastChild.textContent=(i.tags&&i.tags[lang]&&i.tags[lang][0])||i.section;a.appendChild(h);
   var v=document.createElement('video');v.controls=true;v.preload='none';v.playsInline=true;var lv=i.videos&&i.videos[lang];v.poster=i.poster;v.src=lv?lv.video:i.video;v.setAttribute('aria-label',i.title);var tv0={};if(lv){tv0[lang]=lv.vtt}else{tv0=i.vtt}v.addEventListener('play',function(){addTracks(v,tv0)},{once:true});var pw=document.createElement('div');pw.className='pvwrap';pw.appendChild(v);var pi=document.createElement('img');pi.className='pv';pi.alt='';pi.loading='lazy';var pq=[];if(lv)pq.push(i.slug+'/loc/'+lang+'/preview.webp');pq.push(i.slug+'/preview.webp');pi.addEventListener('error',function(){if(pq.length)pi.src=pq.shift();else pi.remove()});pi.src=pq.shift();pw.appendChild(pi);var hide=function(){pi.remove()};v.addEventListener('play',hide,{once:true});pi.addEventListener('click',function(){hide();v.play().catch(function(){})});a.appendChild(pw);
   var ds=document.createElement('p');ds.className='desc';ds.textContent=(i.line&&i.line[lang])||'';a.appendChild(ds);
   var m=document.createElement('div');m.className='meta';m.textContent=Math.round(i.duration)+' '+u.dur+' · '+(i.size/1048576).toFixed(1)+' MB';a.appendChild(m);
   var d=document.createElement('details');var s=document.createElement('summary');s.textContent=u.transcript;d.appendChild(s);
   var ol=document.createElement('ol');d.appendChild(ol);
   d.addEventListener('toggle',function(){if(!d.open||ol.childNodes.length)return;fetch(i.transcript).then(function(r){return r.json()}).then(function(t){(t[lang]||t.en).forEach(function(x){var li=document.createElement('li');li.textContent=x;ol.appendChild(li)})})});
   a.appendChild(d);
   var l=document.createElement('div');l.className='links';
   [[i.url,u.open],[i.readme,u.readme]].forEach(function(p){var x=document.createElement('a');x.href=p[0];x.textContent=p[1];x.rel='noopener';l.appendChild(x)});
   a.appendChild(l);g.appendChild(a);
  });
 }
 var sel=$('lang');Object.keys(LANGS).forEach(function(l){var o=document.createElement('option');o.value=l;o.textContent=LANGS[l];sel.appendChild(o)});
 sel.addEventListener('change',function(){lang=sel.value;try{localStorage.setItem('lang',lang)}catch(e){}need(lang,render)});
 $('q').addEventListener('input',cards);$('cat').addEventListener('change',cards);
 try{var m=localStorage.getItem('mode');if(m==='light'||m==='dark')document.documentElement.setAttribute('data-theme',m)}catch(e){}
 $('theme').addEventListener('click',function(){var r=document.documentElement,cur=r.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'),n=cur==='light'?'dark':'light';r.setAttribute('data-theme',n);try{localStorage.setItem('mode',n)}catch(e){}});
 lang=pick();sel.value=lang;
 fetch('manifest.json').then(function(r){return r.json()}).then(function(m){data=m;need(lang,render)}).catch(function(){$('grid').textContent='manifest.json'});
})();