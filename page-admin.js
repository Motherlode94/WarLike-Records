// Script of admin.html, kept in a file so that the security policy can allow scripts by origin only.
const $=id=>document.getElementById(id);
const response=async(path,options={})=>{const res=await fetch('/api/admin/'+path,{credentials:'same-origin',headers:{'Content-Type':'application/json'},cache:'no-store',...options});const data=await res.json();if(!res.ok)throw Error(data.error||'Requête refusée');return data};
const addCell=(row,value)=>{const td=document.createElement('td');td.textContent=String(value??'');row.append(td)};
const rows=(id,items,fields)=>{const host=$(id);host.replaceChildren();for(const item of items){const tr=document.createElement('tr');for(const field of fields)addCell(tr,field(item));host.append(tr)}};
const choices=artists=>{for(const select of document.querySelectorAll('.artistSelect')){select.replaceChildren();for(const artist of artists){const option=document.createElement('option');option.value=artist.id;option.textContent=artist.stage_name;select.append(option)}}};
const notify=value=>{$('status').textContent=value};
let role,artists=[];
const refresh=async()=>{
 const summary=await response('dashboard');
 $('artistCount').textContent=summary.artists;$('agreementCount').textContent=summary.agreements;$('royaltyCount').textContent=summary.royalties;
 artists=(await response('artists')).items;
 rows('artistRows',artists,[x=>x.stage_name,x=>x.stage,x=>x.id]);choices(artists);
 if(['director','ar','production'].includes(role)){const a=(await response('agreements')).items;rows('agreementRows',a,[x=>artists.find(z=>z.id===x.artist_id)?.stage_name||x.artist_id,x=>x.kind,x=>x.status])}
 if(['director','finance'].includes(role)){const r=(await response('royalties')).items;rows('royaltyRows',r,[x=>x.reference,x=>x.currency,x=>(x.payable_cents/100).toFixed(2),x=>x.status])}
};
try{
 const me=await response('me');role=me.role;$('userRole').hidden=false;$('userRole').textContent=me.email+' · '+role;
 if(!['director','ar','production','finance'].includes(role))throw Error('Ce tableau de bord ne donne pas accès aux comptes artistes');
 $('secure').hidden=false;
 $('artistSection').hidden=!['director','ar'].includes(role);
 $('agreementSection').hidden=!['director'].includes(role);
 $('royaltySection').hidden=!['director','finance'].includes(role);
 await refresh();notify('Session vérifiée · Données privées accessibles uniquement selon ton rôle');
}catch(e){$('secure').hidden=true;$('locked').hidden=false;notify(e.message||'Accès refusé')}
const send=(form,path,transform)=>form.addEventListener('submit',async e=>{
 e.preventDefault();const button=form.querySelector('button[type=submit]');button.disabled=true;
 try{const payload=transform(new FormData(form));await response(path,{method:'POST',body:JSON.stringify(payload)});notify('Brouillon enregistré.');form.reset();await refresh()}
 catch(e){notify(e.message||'Enregistrement refusé')}
 finally{button.disabled=false}
});
send($('artistForm'),'artists',f=>({name:f.get('name')}));
send($('agreementForm'),'agreements',f=>({artistId:f.get('artistId'),kind:f.get('kind')}));
send($('royaltyForm'),'royalties',f=>({artistId:f.get('artistId'),reference:f.get('reference'),currency:f.get('currency'),grossCents:Number(f.get('grossCents')),deductionsCents:Number(f.get('deductionsCents')),basisPoints:Math.round(Number(f.get('percent'))*100)}));
