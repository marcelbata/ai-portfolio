import {answer} from './search.mjs';
import {cards} from './cards.mjs';
const $=id=>document.getElementById(id);
function el(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;}
function source(c){if(!c.url)return el('span','Fictional property policy','metadata');const a=el('a','Open dated source ↗');a.href=c.url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function cardMeta(c){return el('p',(c.supersededBy?'Superseded · ':c.url?'Public guidance · ':'Fictional policy · ')+c.date,'metadata');}
function run(){
 const q=$('query').value.trim(),lang=$('language').value;if(!q)return;
 const result=answer(q);$('result').replaceChildren();$('candidates').replaceChildren();
 $('status').textContent=result.status==='answer'?'Evidence found':'Human review';
 const box=el('div',undefined,'decision');const draft=result.status==='answer'?result.card.answer[lang]:({en:'A colleague needs to verify this request before we can provide a reliable answer.',fr:'Un collègue doit vérifier cette demande avant de pouvoir donner une réponse fiable.',zh:'此问题需要工作人员核实后才能提供可靠答复。'})[lang];
 box.append(el('h3',result.status==='answer'?result.card.title:'Handoff required'),el('p',draft,'result-draft'));
 if(result.status==='answer'){box.append(cardMeta(result.card),source(result.card));for(const old of result.history){const p=el('p','Earlier conflicting direction: '+old.date+' · ','metadata');p.append(source(old));box.append(p);}}
 else box.append(el('p',result.reason,'metadata'));
 const copy=el('button','Copy reply','secondary');copy.type='button';const copied=el('span','', 'copy-status');copied.setAttribute('role','status');copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(draft);copied.textContent='Copied';}catch{copied.textContent='Select the reply text and copy manually.';}});const controls=el('div',undefined,'desk-actions');controls.append(copy,copied);box.append(controls);$('result').append(box);
 $('candidates').append(el('h3','Retrieval trace'));for(const r of result.top){const row=el('div',undefined,'rank-row');const left=el('div');left.append(el('strong',r.card.title),el('div',r.card.supersededBy?'Historical only':r.full?'Concept match':'Partial match','metadata'));row.append(left,el('small',r.score.toFixed(2)+' score'));$('candidates').append(row);}
}
$('query-form').addEventListener('submit',e=>{e.preventDefault();run();});$('clear').addEventListener('click',()=>{$('query-form').reset();$('status').textContent='Ready';$('result').replaceChildren(el('p','Enter a question to see a source-linked reply or a human handoff.','muted'));$('candidates').replaceChildren();$('query').focus();});
document.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{$('query').value=b.dataset.q;$('language').value=b.dataset.lang;run();}));$('language').addEventListener('change',()=>{if($('result').querySelector('.decision'))run();});
for(const c of cards){const d=el('article',undefined,'record');d.append(el('span',c.supersededBy?'Superseded':c.url?'Public source':'Fictional policy','tag'),el('h3',c.title),cardMeta(c),el('p',c.answer.en),source(c));$('register').append(d);}
