import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validDate,daysUntil,splitReleases,filterReleases,artistLinks,newsFor,firstPage,artistJsonLd,validateCatalog,applicationMailto,CONTACT} from '../assets/records-data.js';

const artists=[{slug:'nova',name:'Nova',published:true,genre:'Afro',bio:'Bio validée.',website:'https://nova.example/',spotify:'http://spotify.example',tiktok:'https://tiktok.example/@nova',deezer:'javascript:alert(1)'},{slug:'kai',name:'Kai',published:true}];
const releases=[{title:'Hier',artistSlug:'nova',type:'single',date:'2026-11-01',published:true},{title:'Demain',artistSlug:'nova',type:'album',date:'2026-12-20',published:true},{title:'Bientôt',artistSlug:'kai',type:'ep',date:'2026-12-05',published:true},{title:'Sans date',artistSlug:'kai',type:'clip',published:true},{title:'Jour J',artistSlug:'kai',type:'single',date:'2026-12-01',published:true}];

test('dates are checked strictly',()=>{assert.ok(validDate('2026-02-28'));for(const bad of ['2026-02-30','2026-13-01','26-01-01','',null,'2026-1-1'])assert.equal(validDate(bad),false,String(bad));assert.equal(daysUntil('2026-12-05','2026-12-01'),4);assert.equal(daysUntil('x','2026-12-01'),null)});

test('upcoming releases come first by date, released ones newest first',()=>{
 const s=splitReleases(releases,'2026-12-01');
 assert.deepEqual(s.upcoming.map(r=>r.title),['Bientôt','Demain']);assert.deepEqual(s.released.map(r=>r.title),['Jour J','Hier','Sans date']);assert.equal(releases[0].title,'Hier');
 assert.deepEqual(splitReleases([], '2026-12-01'),{upcoming:[],released:[]});
});

test('release search covers title and artist name, with a type filter',()=>{
 assert.deepEqual(filterReleases(releases,{q:'NOVA'},artists).map(r=>r.title),['Hier','Demain']);assert.deepEqual(filterReleases(releases,{q:'bient'},artists).map(r=>r.title),['Bientôt']);
 assert.deepEqual(filterReleases(releases,{type:'single'},artists).map(r=>r.title),['Hier','Jour J']);assert.deepEqual(filterReleases(releases,{q:'kai',type:'clip'},artists).map(r=>r.title),['Sans date']);assert.equal(filterReleases(releases).length,5);
});

test('artist links keep only https addresses, in a fixed order',()=>{
 assert.deepEqual(artistLinks(artists[0]).map(l=>[l.key,l.label]),[['website','Site officiel'],['tiktok','TikTok']]);assert.deepEqual(artistLinks(artists[1]),[]);assert.deepEqual(artistLinks(null),[]);
});

test('news by artist and first page',()=>{
 const news=[{title:'A',artistSlug:'nova',date:'2026-01-01'},{title:'B',artistSlug:'kai'},{title:'C',artistSlug:'nova',date:'2026-05-01'},{title:'D'}];
 assert.deepEqual(newsFor(news,'nova').map(n=>n.title),['C','A']);assert.deepEqual(newsFor(news,'zzz'),[]);
 assert.deepEqual(firstPage([1,2,3,4],3),{items:[1,2,3],more:1});assert.deepEqual(firstPage([1],6),{items:[1],more:0});assert.deepEqual(firstPage([1,2],-1),{items:[],more:2});
});

test('structured data only exposes public fields',()=>{
 const ld=artistJsonLd({...artists[0],image:'https://media.example/p.jpg',privateNote:'contrat'},releases,'https://warlike-records.pages.dev/artist.html?slug=nova');
 assert.equal(ld['@type'],'MusicGroup');assert.equal(ld.name,'Nova');assert.equal(ld.genre,'Afro');assert.deepEqual(ld.sameAs,['https://nova.example/','https://tiktok.example/@nova']);
 assert.deepEqual(ld.album,[{'@type':'MusicAlbum',name:'Demain',datePublished:'2026-12-20'}]);assert.deepEqual(ld.track,[{'@type':'MusicRecording',name:'Hier',datePublished:'2026-11-01'}]);assert.equal(JSON.stringify(ld).includes('contrat'),false);
 const bare=artistJsonLd({slug:'kai',name:'Kai'},[],'pas-une-url');assert.deepEqual(bare,{'@context':'https://schema.org','@type':'MusicGroup',name:'Kai'});
});

test('catalog validation explains every problem and accepts a coherent catalog',()=>{
 assert.deepEqual(validateCatalog({artists:[],releases:[],news:[]}),[]);assert.deepEqual(validateCatalog({artists,releases,news:[{title:'Annonce',date:'2026-12-01',artistSlug:'nova',link:'https://nova.example/a',published:false}]}).filter(e=>!e.includes('deezer')&&!e.includes('spotify')),[]);
 const errors=validateCatalog({artists:[{slug:'nova',name:'Nova',published:true},{slug:'nova',name:'Double',published:true},{slug:'Bad Slug',name:'',published:'oui',image:'http://x.example/a.jpg'},{slug:'prive',name:'Privé',published:false}],
  releases:[{title:'Ok',artistSlug:'nova',type:'single',date:'2026-02-30',published:true,link:'ftp://x'},{title:'',artistSlug:'inconnu',type:'vinyle'},{title:'Trop tôt',artistSlug:'prive',type:'ep',published:true}],news:[{title:'N',published:true,artistSlug:'fantome',date:'demain'},null]});
 for(const s of ['artists.json[1] : « slug » déjà utilisé : nova','artists.json[2] : « published » doit valoir true ou false','artists.json[2] : « slug » invalide','artists.json[2] : « name » manquant','artists.json[2] : « image » doit être une adresse https','releases.json[0] : « date » doit être au format AAAA-MM-JJ','releases.json[0] : « link » doit être une adresse https','releases.json[1] : « published » doit valoir true ou false','releases.json[1] : « title » manquant','releases.json[1] : « type » doit être single, ep, album ou clip','releases.json[1] : « artistSlug » ne correspond à aucun artiste','releases.json[2] : sortie publiée pour un artiste non publié','news.json[0] : « artistSlug » ne correspond à aucun artiste','news.json[0] : « date » doit être au format AAAA-MM-JJ','news.json[1] : entrée invalide'])assert.ok(errors.some(e=>e.startsWith(s)),s+'\n'+errors.join('\n'));
 assert.deepEqual(validateCatalog({artists:{},releases:[],news:[]}),['artists.json : doit contenir une liste']);
});

test('the committed catalogs are coherent',()=>{const read=n=>JSON.parse(readFileSync(new URL('../'+n+'.json',import.meta.url),'utf8'));assert.deepEqual(validateCatalog({artists:read('artists'),releases:read('releases'),news:read('news')}),[])});

test('application e-mail is prefilled, encoded and never sent by the site',()=>{
 const href=applicationMailto({name:' Nova ',genre:'Afro & R&B',links:'https://a.example/demo\nhttps://b.example/x?y=1&z=2',message:'Bonjour,\nvoici mon projet.',situation:'Indépendante'});
 assert.ok(href.startsWith('mailto:'+CONTACT+'?subject='));const u=new URL(href),body=u.searchParams.get('body');assert.equal(u.searchParams.get('subject'),'Candidature WarLike Records — Nova');
 assert.equal(body,'Nom de scène : Nova\nGenre : Afro & R&B\nSituation contractuelle : Indépendante\nLiens :\n- https://a.example/demo\n- https://b.example/x?y=1&z=2\n\nPrésentation :\nBonjour,\nvoici mon projet.');
 assert.equal(new URL(applicationMailto({name:'X',message:'m'})).searchParams.get('body'),'Nom de scène : X\n\nPrésentation :\nm');
 assert.throws(()=>applicationMailto({name:'',message:'m'}),/nom de scène/);assert.throws(()=>applicationMailto({name:'X',message:' '}),/Présente/);assert.throws(()=>applicationMailto({name:'X',message:'m',links:'http://a.example'}),/https/);assert.throws(()=>applicationMailto({name:'X',message:'m',links:'javascript:alert(1)'}),/https/);
 assert.ok(new URL(applicationMailto({name:'N'.repeat(500),message:'m'.repeat(5000)})).searchParams.get('body').length<1800);
 const home=readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.equal(/<form[^>]*action=/.test(home),false);assert.equal(home.includes('fetch('),false);
});
