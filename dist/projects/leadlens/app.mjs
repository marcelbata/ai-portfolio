import {labels,train,predict,examples,exportCSV} from './model.mjs';
const $=s=>document.querySelector(s), model=train();
let rows=[];
const input=$('#input'), results=$('#results'), error=$('#error');
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function render(){
  results.replaceChildren();
  $('#total').textContent=rows.length;
  $('#review').textContent=rows.filter(r=>r.prediction.review&&!r.reviewed).length;
  $('#approved').textContent=rows.filter(r=>r.reviewed).length;
  $('#export').disabled=!rows.length;
  if(!rows.length){results.append(element('p','muted empty','Run a batch to see the suggested routing and review queue.'));return;}
  rows.forEach((row,i)=>{
    const card=element('article','result');
    const head=element('div','result-header');
    head.append(element('span','mono muted','INQUIRY '+String(i+1).padStart(2,'0')));
    head.append(element('span','pill '+(row.reviewed?'green':row.prediction.review?'orange':'blue'),row.reviewed?'Reviewed':row.prediction.review?'Needs review':'Model suggestion'));
    card.append(head,element('p','message',row.text));
    const grid=element('div','route');
    const label=element('label','field','Final routing category');const sel=element('select');
    sel.setAttribute('aria-label','Category for inquiry '+(i+1));
    for(const [key,meta] of Object.entries(labels)){const opt=element('option','',meta.name);opt.value=key;opt.selected=row.label===key;sel.append(opt);}
    sel.addEventListener('change',()=>{row.label=sel.value;row.reviewed=false;render();$('#results article:nth-child('+(i+1)+') select')?.focus();});
    label.append(sel);grid.append(label);
    const bar=element('div','field');bar.append(element('span','','Model score · '+Math.round(row.prediction.confidence*100)+'%'));
    const track=element('div','track'),fill=element('div','fill');fill.style.width=(row.prediction.confidence*100)+'%';track.append(fill);bar.append(track,element('small','muted','Vocabulary coverage '+Math.round(row.prediction.coverage*100)+'%'));grid.append(bar);card.append(grid);
    card.append(element('p','hint','Suggested next action: '+labels[row.label].action));
    const reason=row.prediction.clues.length?'Matched terms: '+row.prediction.clues.join(', '):'No familiar training terms. Human review recommended.';
    card.append(element('p','muted tiny',reason));
    const approve=element('button','secondary',row.reviewed?'Reopen review':'Mark reviewed');approve.addEventListener('click',()=>{row.reviewed=!row.reviewed;render();$('#results article:nth-child('+(i+1)+') button')?.focus();});card.append(approve);
    results.append(card);
  });
}
function run(){
  const texts=input.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!texts.length){error.textContent='Enter at least one inquiry.';input.focus();return;}
  if(texts.length>100||texts.some(s=>s.length>2000)){error.textContent='Use at most 100 inquiries, 2,000 characters each.';return;}
  error.textContent='';
  rows=texts.map(text=>{const prediction=predict(text,model);return {text,prediction,label:prediction.label,reviewed:false};});render();
}
$('#sample').addEventListener('click',()=>{input.value=examples.join('\n');run();});
$('#run').addEventListener('click',run);
$('#clear').addEventListener('click',()=>{rows=[];input.value='';error.textContent='';render();input.focus();});
$('#export').addEventListener('click',()=>{const blob=new Blob(['\ufeff',exportCSV(rows)],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='leadlens-routing.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);});
input.value=examples.join('\n');run();
