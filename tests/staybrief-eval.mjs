import {readFileSync} from 'node:fs';
import {rank,answer} from '../dist/projects/staybrief/search.mjs';
const cases=JSON.parse(readFileSync(new URL('./staybrief-cases.json',import.meta.url)));
const answerable=cases.filter(x=>x[2]!==null), unsupported=cases.filter(x=>x[2]===null);
const recall=mode=>answerable.filter(([,q,id])=>rank(q,mode).slice(0,3).some(r=>r.card.id===id)).length;
let answered=0,correct=0,handoffs=0,rejected=0; const failures=[];
for(const [lang,q,expected] of cases){
 const result=answer(q), actual=result.status==='answer'?result.card.id:null;
 if(actual!==null){answered++;if(actual===expected)correct++;}
 if(expected===null&&actual===null)handoffs++;
 if(expected!==null&&actual===null)rejected++;
 if(actual!==expected)failures.push({lang,q,expected,actual,reason:result.reason??''});
}
console.log(JSON.stringify({cases:cases.length,answerable:answerable.length,unsupported:unsupported.length,lexicalRecallAt3:[recall('lexical'),answerable.length],enhancedRecallAt3:[recall('enhanced'),answerable.length],coverage:[answered,cases.length],correctAmongAnswered:[correct,answered],correctHandoffs:[handoffs,unsupported.length],falseRejections:[rejected,answerable.length],failures},null,2));
