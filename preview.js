'use strict';
const samples=[{title:'Clean energy research funding',kind:'Grant',source:'Grants.gov example',industry:'Energy · Research',score:94},{title:'Public facility renovation services',kind:'Contract',source:'SAM.gov example',industry:'Construction',score:89},{title:'Rural healthcare innovation program',kind:'Grant',source:'Grants.gov example',industry:'Healthcare',score:86},{title:'Federal IT modernization award',kind:'Award history',source:'USAspending example',industry:'Technology',score:81},{title:'Transportation infrastructure planning',kind:'Contract',source:'SAM.gov example',industry:'Transportation',score:77}];
const search=document.getElementById('search'),kind=document.getElementById('kind'),results=document.getElementById('results');
const sort=document.getElementById('sort'),savedOnly=document.getElementById('saved-only'),count=document.getElementById('result-count');
let saved=new Set();
try{const stored=JSON.parse(localStorage.getItem('radar-demo-saved')||'[]');if(Array.isArray(stored))saved=new Set(stored.filter(x=>typeof x==='string'));}catch{}
function render(){
 const q=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const rows=samples.filter(x=>(!kind.value||x.kind===kind.value)&&(!savedOnly?.checked||saved.has(x.title))&&q.every(t=>[x.title,x.kind,x.industry,x.source].join(' ').toLowerCase().includes(t)));
 rows.sort((a,b)=>sort?.value==='title'?a.title.localeCompare(b.title):b.score-a.score);
 if(count)count.textContent=rows.length+' of '+samples.length+' sample opportunities';
 results.replaceChildren();
 if(!rows.length){const p=document.createElement('p');p.textContent='No matching demo opportunities. Try changing your filters.';results.append(p);return;}
 for(const x of rows){
 const row=document.createElement('article');row.className='result';
 const info=document.createElement('div'),title=document.createElement('strong'),meta=document.createElement('small'),score=document.createElement('span'),actions=document.createElement('div'),save=document.createElement('button');
 title.textContent=x.title;meta.textContent=x.kind+' · '+x.industry+' · '+x.source;
 score.className='score';score.textContent=x.score+' / 100';score.title='Illustrative priority score';
 actions.className='result-actions';save.type='button';save.className='save-button';
 const sync=()=>{save.textContent=saved.has(x.title)?'Saved':'Save';save.setAttribute('aria-pressed',String(saved.has(x.title)));save.setAttribute('aria-label','Bookmark '+x.title);};
 sync();save.addEventListener('click',()=>{if(saved.has(x.title))saved.delete(x.title);else saved.add(x.title);try{localStorage.setItem('radar-demo-saved',JSON.stringify([...saved]));}catch{}if(savedOnly?.checked)render();else sync();});
 info.append(title,meta);actions.append(score,save);row.append(info,actions);results.append(row);
 }
}
search.addEventListener('input',render);kind.addEventListener('change',render);sort?.addEventListener('change',render);savedOnly?.addEventListener('change',render);render();
