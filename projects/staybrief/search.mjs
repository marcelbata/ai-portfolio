import {cards} from './cards.mjs';
const aliases={
 gao:['gaozeng','高增'], exit:['exit','doorway','boarding point','sortie','出口','换乘','接驳','bus','navette','shuttle'],
 north:['airport north','aeroport nord','机场北'], shuttle:['shuttle','bus','navette','巴士','穿梭','接驳'], ticket:['ticket','boarding pass','billet','机票','凭什么'],
 t3:['t3','terminal 3','terminal trois','三号航站楼','3号航站楼'], directrail:['direct','straight','directement','直达','gare ferroviaire','subway','metro','地铁','城际铁路'],
 intercity:['intercity','interurbain','interurbains','城际'], timetable:['timetable','schedule','horaires','时刻表'],
 airport:['baiyun','白云机场','airport','aeroport'], assistance:['assistance','help','service centre','service center','comptoir','服务中心','外籍人士'],
 hotline:['hotline','helpline','interpreter by phone','assistance en francais','numero appeler','numero','多语种咨询','热线','960169'],
 payment:['payment','payments','paiement','paiements','payer','支付','付款','cash','especes'],
 checkin:['check in','check-in','arrival time','room arrival','prendre possession','arrivee','入住'],
 checkout:['check out','checkout','check-out','vacate','liberer la chambre','depart de la chambre','退房'],
 bags:['luggage','suitcase','bagages','valise','行李','寄存'], wifi:['wifi','wi-fi','internet connection','internet','无线网络']
};
export const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const has=(q,a)=>/\p{Script=Han}/u.test(a)?q.includes(normalize(a)):(' '+q+' ').includes(' '+normalize(a)+' ');
function tokens(q){const s=normalize(q);return s.match(/[a-z0-9]+|\p{Script=Han}/gu)||[]}
const documents=cards.map(c=>tokens(c.title+' '+Object.values(c.answer).join(' ')));
const vocab=new Map();for(const doc of documents)for(const term of new Set(doc))vocab.set(term,(vocab.get(term)||0)+1);
const avg=documents.reduce((a,d)=>a+d.length,0)/documents.length;
function bm25(query,doc){let sum=0;for(const t of new Set(tokens(query))){const tf=doc.filter(w=>w===t).length;if(!tf)continue; const df=vocab.get(t)||0;sum+=Math.log(1+(documents.length-df+.5)/(df+.5))*tf*2.2/(tf+1.2*(.25+.75*doc.length/avg));}return sum;}
export function rank(query,mode='enhanced'){
 const q=normalize(query);const concepts=new Set(Object.entries(aliases).filter(([,terms])=>terms.some(a=>has(q,a))).map(([key])=>key));
 return cards.map((card,i)=>{
   const hits=card.keys.filter(k=>concepts.has(k)).length;
   const lexical=bm25(query,documents[i]);
   // Keep lexical baseline independent; enhanced ranks full concept coverage first.
   const score=mode==='lexical'?lexical: (hits===card.keys.length?20:0)+hits/card.keys.length*6+Math.min(lexical,12)/12-(card.supersededBy?2:0);
   return {card,score,hits,full:hits===card.keys.length,lexical};
 }).sort((a,b)=>b.score-a.score||b.card.date.localeCompare(a.card.date)||a.card.id.localeCompare(b.card.id));
}
const timeRisk= /\b(?:guarantee\w*|definitely|midnight|holiday|spring festival|today|tonight|tomorrow|now|live|real time|ce soir|demain|garanti\w*|maintenant|temps reel|0\d:\d\d)\b|现在|实时|春节|保证|今晚|座位/iu;
const restricted=/\b(?:visa|medical|emergency|weather|meteo|temperature|book a ticket|reserver un billet|my specific)\b|签证|天气|急诊|报警/iu;
export function answer(query){
 const q=normalize(query), ranked=rank(query), top=ranked.slice(0,3);
 const handoff=reason=>({status:'review',reason,top});
 if(!q||q.length<4)return handoff('Please enter a specific guest question.');
 if(timeRisk.test(query)||timeRisk.test(q)||restricted.test(q))return handoff('Current availability, guarantees, bookings or other unsupported details require confirmation by staff.');
 const eligible=ranked.filter(x=>x.full&&!x.card.supersededBy);
 if(!eligible.length)return handoff('No complete topic match in the curated evidence.');
 // Any separate fully matched topic requires clarification; versioned alternatives are not separate intents.
 if(eligible.length>1)return handoff('More than one possible topic. Ask the guest to clarify or handle the questions separately.');
 const chosen=eligible[0].card;
 return {status:'answer',card:chosen,top,history:cards.filter(c=>c.supersededBy===chosen.id)};
}
