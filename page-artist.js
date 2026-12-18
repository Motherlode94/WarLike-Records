// Script of artist.html, kept in a file so that the security policy can allow scripts by origin only.
import {catalog,publishedArtists,publishedReleases,publishedNews,shortDate,image,text,externalLink,RELEASE_TYPES,artistLinks,splitReleases,daysUntil,newsFor,artistJsonLd} from './assets/records-data.js';
const today=new Date().toISOString().slice(0,10);
const slug=new URLSearchParams(location.search).get('slug')||'';
const [artists,releases,newsData]=await Promise.all([catalog('artists'),catalog('releases'),catalog('news')]);
const artist=publishedArtists(artists).find(x=>x.slug===slug);
if(!artist){document.getElementById('missing').hidden=false}
else{
 document.getElementById('profile').hidden=false;
 document.title=artist.name+' — WarLike Records';
 document.getElementById('artistName').textContent=artist.name;
 document.getElementById('genre').textContent=artist.genre||'';
 document.getElementById('bio').textContent=artist.bio||'Biographie en préparation.';
 const photo=image(artist.image,'Portrait de '+artist.name);if(photo){photo.className='portrait';document.getElementById('portrait').append(photo)}
 const l=document.getElementById('artistLinks');
 for(const link of artistLinks(artist)){const a=externalLink(link.url,link.label);if(a)l.append(a)}
 const grid=document.getElementById('releases');
 const mine=publishedReleases(releases).filter(x=>x.artistSlug===slug),parts=splitReleases(mine,today);
 for(const [release,upcoming] of [...parts.upcoming.map(r=>[r,true]),...parts.released.map(r=>[r,false])]){
  const card=document.createElement('article');card.className='release';const artwork=image(release.cover,'Pochette de '+release.title);if(artwork)card.append(artwork);
  if(upcoming){const d=daysUntil(release.date,today);card.append(text('span','À venir · '+(d===1?'demain':'J-'+d),'soon'))}
  card.append(text('small',[RELEASE_TYPES[release.type].toUpperCase(),shortDate(release.date)].filter(Boolean).join(' · ')),text('h3',release.title));
  const link=externalLink(release.link,upcoming?'En savoir plus':'Écouter / voir');if(link)card.append(link);
  grid.append(card);
 }
 // Actualités liées à cet artiste
 const posts=newsFor(publishedNews(newsData),slug),newsBox=document.getElementById('artistNews');
 for(const post of posts.slice(0,6)){const item=document.createElement('article');item.className='release';item.append(text('small',shortDate(post.date)||'Actualité'),text('h3',post.title),text('p',post.summary||''));const more=externalLink(post.link,'Lire la suite');if(more)item.append(more);newsBox.append(item)}
 document.getElementById('newsSection').hidden=!posts.length;
 // Référencement : description, aperçu de partage et données structurées, à partir des seuls champs publics
 const pageUrl=location.origin+location.pathname+'?slug='+encodeURIComponent(slug),summary=(artist.bio||artist.genre||'Artiste du label WarLike Records').trim().slice(0,200);
 document.querySelector('meta[name=description]').content=artist.name+' — '+summary;
 for(const [property,content] of [['og:title',artist.name+' — WarLike Records'],['og:description',summary],['og:type','profile'],['og:url',pageUrl]]){const m=document.createElement('meta');m.setAttribute('property',property);m.content=content;document.head.append(m)}
 const ld=document.createElement('script');ld.type='application/ld+json';ld.textContent=JSON.stringify(artistJsonLd(artist,mine,pageUrl)).replace(/</g,'\\u003c');document.head.append(ld);
 // Partage : feuille de partage du système si elle existe, sinon copie du lien
 const share=document.getElementById('share'),shareStatus=document.getElementById('shareStatus');
 share.addEventListener('click',async()=>{try{if(navigator.share){await navigator.share({title:artist.name+' — WarLike Records',url:pageUrl});return}await navigator.clipboard.writeText(pageUrl);shareStatus.textContent='Lien copié.'}catch(error){if(error?.name!=='AbortError')shareStatus.textContent='Copie impossible : '+pageUrl}});
 document.getElementById('noReleases').hidden=grid.childElementCount>0;
}
