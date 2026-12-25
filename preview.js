'use strict';
const samples=[{title:'Clean energy research funding',kind:'Grant',source:'Grants.gov example',industry:'Energy · Research',score:94},{title:'Public facility renovation services',kind:'Contract',source:'SAM.gov example',industry:'Construction',score:89},{title:'Rural healthcare innovation program',kind:'Grant',source:'Grants.gov example',industry:'Healthcare',score:86},{title:'Federal IT modernization award',kind:'Award history',source:'USAspending example',industry:'Technology',score:81},{title:'Transportation infrastructure planning',kind:'Contract',source:'SAM.gov example',industry:'Transportation',score:77}];
const search=document.getElementById('search'),kind=document.getElementById('kind'),results=document.getElementById('results');
const sort=document.getElementById('sort'),savedOnly=document.getElementById('saved-only'),count=document.getElementById('result-count');
const reset=document.getElementById('reset-demo'),storageStatus=document.getElementById('demo-storage-status');
let saved=new Set();
try{const stored=JSON.parse(localStorage.getItem('radar-demo-saved')||'[]');if(Array.isArray(stored))saved=new Set(stored.filter(x=>samples.some(sample=>sample.title===x)));}catch{if(storageStatus)storageStatus.textContent='Browser storage is unavailable. Bookmarks may not persist.';}
const details=document.getElementById('opportunity-detail');
const descriptions=['Illustrative research funding for clean energy technologies and demonstration projects.','Illustrative procurement notice for renovation and maintenance of public facilities.','Illustrative funding program for healthcare access and innovation in rural communities.','Illustrative historical award for modernization of federal information systems. This is not an open solicitation.','Illustrative procurement notice for transportation planning and engineering services.'];
function openDetail(x){
 if(!details)return;
 details.querySelector('h3').textContent=x.title;
 details.querySelector('.detail-meta').textContent=x.kind+' · '+x.industry;
 details.querySelector('.detail-description').textContent=descriptions[samples.indexOf(x)];
 details.querySelector('.detail-source').textContent=x.source;
 details.querySelector('.detail-score').textContent=x.score+' / 100 (illustrative)';
 if(typeof details.showModal==='function')details.showModal();
 else details.setAttribute('open','');
}
details?.querySelector('.close-detail').addEventListener('click',()=>{if(typeof details.close==='function')details.close();else details.removeAttribute('open');});
function render(){
 const q=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const rows=samples.filter(x=>(!kind.value||x.kind===kind.value)&&(!savedOnly?.checked||saved.has(x.title))&&q.every(t=>[x.title,x.kind,x.industry,x.source].join(' ').toLowerCase().includes(t)));
 rows.sort((a,b)=>sort?.value==='title'?a.title.localeCompare(b.title):b.score-a.score);
 if(count)count.textContent=rows.length+' of '+samples.length+' sample opportunities';
 results.replaceChildren();
 if(!rows.length){const p=document.createElement('p');p.textContent='No matching demo opportunities. Try changing your filters.';results.append(p);return;}
 for(const x of rows){
 const row=document.createElement('article');row.className='result';
 const info=document.createElement('div'),title=document.createElement('button'),meta=document.createElement('small'),score=document.createElement('span'),actions=document.createElement('div'),save=document.createElement('button');
 title.type='button';title.className='detail-trigger';title.textContent=x.title;title.addEventListener('click',()=>openDetail(x));meta.textContent=x.kind+' · '+x.industry+' · '+x.source;
 score.className='score';score.textContent=x.score+' / 100';score.title='Illustrative priority score';
 actions.className='result-actions';save.type='button';save.className='save-button';
 const sync=()=>{save.textContent=saved.has(x.title)?'Saved':'Save';save.setAttribute('aria-pressed',String(saved.has(x.title)));save.setAttribute('aria-label','Save '+x.title);};
 sync();save.addEventListener('click',()=>{if(saved.has(x.title))saved.delete(x.title);else saved.add(x.title);try{localStorage.setItem('radar-demo-saved',JSON.stringify([...saved]));}catch{if(storageStatus)storageStatus.textContent='Bookmarks are available for this visit only.';}if(savedOnly?.checked){render();savedOnly.focus();}else sync();});
 info.append(title,meta);actions.append(score,save);row.append(info,actions);results.append(row);
 }
}
search.addEventListener('input',render);kind.addEventListener('change',render);sort?.addEventListener('change',render);savedOnly?.addEventListener('change',render);render();

reset?.addEventListener('click',()=>{search.value='';kind.value='';savedOnly.checked=false;sort.value='score';render();search.focus();});

document.querySelectorAll('[data-demo-query]').forEach(link=>{
 link.addEventListener('click',()=>{
  search.value=link.dataset.demoQuery;
  kind.value=link.dataset.demoKind||'';
  if(savedOnly)savedOnly.checked=false;
  if(sort)sort.value='score';
  render();
 });
});
