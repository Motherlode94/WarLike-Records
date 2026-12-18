// Script of index.html, kept in a file so that the security policy can allow scripts by origin only.
import {catalog,publishedArtists,publishedReleases,publishedNews,shortDate,text,image,externalLink,RELEASE_TYPES,splitReleases,filterReleases,daysUntil,firstPage,applicationMailto} from './assets/records-data.js';
const today=new Date().toISOString().slice(0,10);
document.getElementById('year').textContent=new Date().getFullYear();
const menu=document.getElementById('menu'),links=document.getElementById('links');
menu.addEventListener('click',()=>{const open=links.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
links.addEventListener('click',e=>{if(e.target.closest('a')){links.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
const [artistsData,releasesData,newsData]=await Promise.all([catalog('artists'),catalog('releases'),catalog('news')]);
const artists=publishedArtists(artistsData),releases=publishedReleases(releasesData).filter(r=>artists.some(a=>a.slug===r.artistSlug)),news=publishedNews(newsData);
const artistGrid=document.getElementById('artists');
for(const artist of artists){
 const card=document.createElement('article');card.className='artist';
 const photo=image(artist.image,'Portrait officiel de '+artist.name);
 if(photo)card.append(photo);else card.append(text('div',(artist.name.trim()[0]||'W').toUpperCase(),'artist-image-placeholder'));
 const body=document.createElement('div');body.className='artist-body';
 body.append(text('h3',artist.name),text('p',artist.genre||'Artiste WarLike Records'));
 const profile=text('a','Découvrir l’artiste','profile-link');profile.href='./artist.html?slug='+encodeURIComponent(artist.slug);body.append(profile);
 const website=externalLink(artist.website,'Site personnel');if(website)body.append(website);
 card.append(body);artistGrid.append(card);
}
if(artistGrid.childElementCount){artistGrid.hidden=false;document.getElementById('emptyArtists').hidden=true}
const releaseGrid=document.getElementById('releaseGrid'),releaseTools=document.getElementById('releaseTools'),releaseSearch=document.getElementById('releaseSearch'),releaseType=document.getElementById('releaseType'),releaseCount=document.getElementById('releaseCount');
for(const [value,label] of Object.entries(RELEASE_TYPES))if(releases.some(r=>r.type===value))releaseType.append(new Option(label,value));
function releaseCard(release,upcoming){
 const card=document.createElement('article');card.className='release-card';
 const cover=image(release.cover,'Pochette de '+release.title);if(cover)card.append(cover);
 if(upcoming){const d=daysUntil(release.date,today);card.append(text('span','À venir · '+(d===1?'demain':'J-'+d),'soon'))}
 card.append(text('small',[RELEASE_TYPES[release.type].toUpperCase(),shortDate(release.date)].filter(Boolean).join(' · ')),text('h3',release.title));
 const artist=artists.find(a=>a.slug===release.artistSlug);
 if(artist){const a=text('a',artist.name);a.href='./artist.html?slug='+encodeURIComponent(artist.slug);card.append(a)}
 const listen=externalLink(release.link,upcoming?'En savoir plus':'Écouter ou voir');if(listen){card.append(text('p',''));card.append(listen)}
 return card;
}
function renderReleases(){
 const shown=filterReleases(releases,{q:releaseSearch.value,type:releaseType.value},artists),{upcoming,released}=splitReleases(shown,today);
 releaseGrid.replaceChildren(...upcoming.map(r=>releaseCard(r,true)),...released.map(r=>releaseCard(r,false)));
 releaseCount.textContent=shown.length===releases.length?releases.length+' sortie'+(releases.length>1?'s':''):shown.length+' sur '+releases.length+' sorties';
 document.getElementById('noReleaseMatch').hidden=shown.length>0;
}
if(releases.length){releaseGrid.hidden=false;releaseTools.hidden=false;document.getElementById('emptyReleases').hidden=true;releaseSearch.addEventListener('input',renderReleases);releaseType.addEventListener('input',renderReleases);renderReleases()}
const newsGrid=document.getElementById('newsGrid');
news.sort((a,b)=>(b.date||'').localeCompare(a.date||''));let newsShown=6;const moreNews=document.getElementById('moreNews');
function renderNews(){
 const page=firstPage(news,newsShown);
 newsGrid.replaceChildren(...page.items.map(post=>{
  const card=document.createElement('article');card.className='news-card';
  card.append(text('small',shortDate(post.date)||'Actualité'),text('h3',post.title),text('p',post.summary||''));
  const artist=artists.find(a=>a.slug===post.artistSlug);if(artist){const a=text('a',artist.name,'news-artist');a.href='./artist.html?slug='+encodeURIComponent(artist.slug);card.append(a)}
  const link=externalLink(post.link,'Lire la suite');if(link)card.append(link);return card;
 }));
 moreNews.hidden=page.more===0;moreNews.textContent='Voir '+Math.min(6,page.more)+' actualité'+(Math.min(6,page.more)>1?'s':'')+' de plus';
}
moreNews.addEventListener('click',()=>{newsShown+=6;renderNews()});
if(news.length){newsGrid.hidden=false;document.getElementById('emptyNews').hidden=true;renderNews()}
// Candidature : ouvre la messagerie du visiteur avec un e-mail prérempli. Le site n'envoie et ne conserve rien.
const apply=document.getElementById('applyForm'),applyStatus=document.getElementById('applyStatus');
apply.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(apply);try{const href=applicationMailto({name:f.get('name'),genre:f.get('genre'),situation:f.get('situation'),links:f.get('links'),message:f.get('message')});applyStatus.textContent='Ta messagerie s’ouvre avec la candidature préremplie : relis-la, joins tes démos, puis envoie-la toi-même.';location.href=href}catch(error){applyStatus.textContent=error.message}});
