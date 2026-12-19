{
const KEY='mbv-fiche-v1',API='https://hhrisglbdhmrxsjkseit.supabase.co/rest/v1/demandes',PUB='sb_publishable_dYF6nSO2oUifudZd_xEbWw_m_s-Ou22';
const f=document.getElementById('f'),$=id=>document.getElementById(id);
const DAYS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
$('hours').innerHTML=DAYS.map((d,i)=>`<div class="day" id="d${i}"><label><input type="checkbox" name="o${i}" ${i<6?'checked':''}>${d}</label><input type="time" name="a${i}" value="08:00" aria-label="${d} ouverture"><input type="time" name="b${i}" value="19:00" aria-label="${d} fermeture"></div>`).join('');
const dayState=()=>DAYS.forEach((_,i)=>$('d'+i).classList.toggle('off',!f['o'+i].checked));

function collect(){const o={};for(const el of f.elements){if(!el.name)continue;
  if(el.type==='checkbox'){if(/^o\d$/.test(el.name)||el.name==='ok')o[el.name]=el.checked;else{o[el.name]=o[el.name]||[];if(el.checked)o[el.name].push(el.value)}}
  else if(el.type==='radio'){if(el.checked)o[el.name]=el.value;else if(!(el.name in o))o[el.name]=''}
  else o[el.name]=el.value}
  return o}
function restore(o){for(const el of f.elements){if(!el.name||!(el.name in o))continue;const v=o[el.name];
  if(el.type==='checkbox')el.checked=Array.isArray(v)?v.includes(el.value):!!v;else if(el.type==='radio')el.checked=v===el.value;else el.value=v}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(collect()))}catch(e){}}
try{const s=localStorage.getItem(KEY);if(s)restore(JSON.parse(s))}catch(e){}
dayState();showGps();$('descN').textContent=$('desc').value.length;

f.addEventListener('input',e=>{if(e.target.id==='desc')$('descN').textContent=e.target.value.length;if(/^o\d$/.test(e.target.name))dayState();e.target.classList.remove('bad');const g=e.target.closest('.opts,.cards,.consent');if(g)g.classList.remove('bad');save()});
f.addEventListener('change',save);

document.querySelectorAll('[data-pre]').forEach(b=>b.addEventListener('click',()=>{const all=b.dataset.pre==='2';
  DAYS.forEach((_,i)=>{f['o'+i].checked=all||i<6;f['a'+i].value=all?'07:00':'08:00';f['b'+i].value=all?'21:00':'19:00'});dayState();save()}));

function showGps(){const v=$('gps').value;$('gpsTxt').textContent=v?'Position enregistrée : '+v:'Aucune position enregistrée.';$('gpsClear').hidden=!v}
$('gpsBtn').addEventListener('click',()=>{
  if(!navigator.geolocation){$('gpsTxt').textContent="Ce téléphone ne permet pas de donner la position. Indiquez bien le repère.";return}
  $('gpsTxt').textContent='Recherche de la position…';
  navigator.geolocation.getCurrentPosition(p=>{$('gps').value=p.coords.latitude.toFixed(6)+','+p.coords.longitude.toFixed(6);showGps();save()},
   ()=>{$('gpsTxt').textContent="Position non obtenue. Autorisez la localisation, ou indiquez bien le repère."},{enableHighAccuracy:true,timeout:15000});
});
$('gpsClear').addEventListener('click',()=>{$('gps').value='';showGps();save()});

function hoursText(o){return DAYS.map((d,i)=>`${d} : ${o['o'+i]?o['a'+i].replace(':','h')+' – '+o['b'+i].replace(':','h'):'fermé'}`).join('\n')}
function build(o){
  const L=[];let pend=null;const put=x=>{if(pend){L.push('','*'+pend+'*');pend=null}L.push(x)},add=(k,v)=>{v=Array.isArray(v)?v.join(', '):String(v||'').trim();if(v)put(k+' : '+v)},T=t=>{pend=t};
  add('Offre',o.offre);
  T('Commerce');add('Nom',o.nom);add('Activité',[o.type,o.typeAutre].filter(Boolean).join(' – '));add('Description',o.desc);add('Ouvert depuis',o.annee);add('Nombre de produits',o.produits);
  T('Adresse');add('Ville',o.ville);add('Quartier',o.quartier);add('Repère',o.repere);if(o.gps)add('Position','https://maps.google.com/?q='+o.gps);add('Clients',o.accueil);
  T('Horaires');put(hoursText(o));
  T('Contacts');add('Responsable',o.resp);add('Téléphone',o.tel);add('Autre numéro',o.tel2);add('Gmail',[o.gmail,o.email].filter(Boolean).join(' – '));add('Réseaux',o.fb);
  T('WhatsApp Business');add('Déjà utilisé',o.wab);add('Numéro',o.watel);add("Message d'accueil",o.accueilMsg);if(o.catalogue.trim())put('Catalogue :\n'+o.catalogue.trim());add('Paiements',o.paie);
  T('Affiche et vidéo');add('Message',o.affMsg);add('Couleurs',o.couleurs);add('Logo',o.logo);
  T('Gestion');add('Notes des ventes',o.note);add('Vente à crédit',o.credit);add('Visite',o.rdv);add('Remarques',o.remarques);
  return L.join('\n').trim();
}

f.addEventListener('submit',e=>{e.preventDefault();const o=collect(),miss=[];
  const need=[['offre','g-offre','votre offre'],['nom','nom','le nom du commerce'],['type','g-type',"l'activité"],['ville','ville','la ville'],['quartier','quartier','le quartier'],['resp','resp','le nom du responsable'],['tel','tel','le téléphone']];
  for(const [k,id,lab] of need)if(!String(o[k]||'').trim()){$(id).classList.add('bad');miss.push(lab)}
  if(!o.ok){$('g-ok').classList.add('bad');miss.push("l'accord en bas du formulaire")}
  if(miss.length){$('err').textContent='Il manque : '+miss.join(', ')+'.';$('err').hidden=false;document.querySelector('.bad').scrollIntoView({block:'center'});return}
  if(o.email.trim()&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.email.trim())){$('email').classList.add('bad');$('err').textContent="L'adresse email n'est pas valide.";$('err').hidden=false;$('email').scrollIntoView({block:'center'});return}
  $('err').hidden=true;
  send(o);
});
const cut=(v,n)=>String(v||'').trim().slice(0,n)||null;
async function send(o){
  const btn=$('sendBtn');
  if(o.site){done(o);return}
  const {site,ok,...rest}=o;
  const row={offre:cut(o.offre,80),nom_commerce:cut(o.nom,120),activite:cut([o.type,o.typeAutre].filter(Boolean).join(' – '),160),ville:cut(o.ville,80),quartier:cut(o.quartier,120),
    responsable:cut(o.resp,120),telephone:cut(o.tel,30),email:cut(o.email,160),consentement:true,details:{...rest,resume:build(o)}};
  btn.disabled=true;btn.textContent='Envoi en cours…';
  try{
    const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json',apikey:PUB,Authorization:'Bearer '+PUB,Prefer:'return=minimal'},body:JSON.stringify(row)});
    if(!r.ok){let m='';try{m=(await r.json()).message||''}catch(_){}
      throw Object.assign(new Error('HTTP '+r.status),{limite:/Trop d/.test(m)})}
    done(o);
  }catch(e){
    $('err').innerHTML='';$('err').append(e.limite?"Trop de fiches ont été envoyées depuis cette connexion. Réessayez dans une heure : vos réponses sont gardées. Besoin d'aide tout de suite ? Écrivez-nous sur ":"La fiche n'a pas pu être envoyée. Vérifiez votre connexion Internet, puis réessayez : vos réponses sont gardées. Le problème continue ? Écrivez-nous sur ",Object.assign(document.createElement('a'),{href:'https://wa.me/2250719410086',textContent:'WhatsApp'}),'.');
    $('err').hidden=false;btn.disabled=false;btn.textContent='Réessayer l\'envoi';
  }
}
function done(o){
  try{localStorage.removeItem(KEY)}catch(e){}
  $('doneTel').textContent=o.tel.trim();f.hidden=true;$('done').classList.add('on');scrollTo(0,0);$('done').focus();
}
$('reset').addEventListener('click',()=>{if($('reset').dataset.c!=='1'){$('reset').dataset.c='1';$('reset').textContent='Appuyez encore pour confirmer';setTimeout(()=>{$('reset').dataset.c='';$('reset').textContent='Tout effacer'},4000);return}
  try{localStorage.removeItem(KEY)}catch(e){}location.reload()});
}
