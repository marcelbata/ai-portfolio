/** Compact multinomial Naive Bayes for bilingual inquiry routing. */
export const labels = {
  application: {name:'Apply / eligibility', action:'Send application requirements for the relevant program.'},
  funding: {name:'Fees / scholarship', action:'Share the official fee and funding guide; confirm program.'},
  documents: {name:'Documents / status', action:'Request the application reference and check missing documents.'},
  visa: {name:'Visa / arrival', action:'Refer to the official international student support channel.'},
  info: {name:'General information', action:'Ask which program and intake the sender is considering.'}
};
export const corpus = {
  application: [
    'I want to apply for the computer science master program', 'Am I eligible for admission next semester', 'What are the entry requirements for undergraduate study', 'Application deadline for September intake', 'How do I submit a new application',
    'Je souhaite candidater au master informatique', 'Quelles sont les conditions admission pour la licence', 'Date limite inscription prochaine rentrée', 'Comment postuler à votre programme', 'Puis je être admis avec mon diplôme'
  ],
  funding: [
    'How much are the tuition fees per year', 'Is there a full scholarship available', 'What is the cost of the program and accommodation', 'Can I pay tuition in installments', 'Do international students receive financial aid',
    'Combien coûtent les frais de scolarité', 'Est ce que je peux obtenir une bourse complète', 'Quel est le prix du programme', 'Avez vous une aide financière', 'Puis je payer les frais en plusieurs fois'
  ],
  documents: [
    'I uploaded my transcript and passport scan', 'My application status is still pending', 'Which documents are missing from my file', 'Have you received my diploma certificate', 'Can I replace my submitted transcript',
    'Mon dossier est toujours en attente', 'Quels documents manquent dans mon dossier', 'Avez vous reçu mon relevé de notes', 'Je souhaite envoyer mon diplôme et mon passeport', 'Où vérifier la progression de mon dossier'
  ],
  visa: [
    'When will the student visa paperwork be ready', 'How can I get my residence permit', 'I need arrival registration and airport pickup information', 'Where can I ask about immigration documents', 'What should I do before traveling to China',
    'Comment obtenir le visa étudiant', 'Je cherche des informations sur le permis de séjour', 'Quand recevoir le document pour le visa', 'Comment organiser mon arrivée en Chine', 'Où effectuer mon enregistrement à arrivée'
  ],
  info: [
    'What courses do you offer in English', 'Can you tell me about the university campus', 'I would like to know more about your programs', 'Can I speak to someone for more information', 'Do you have online classes',
    'Je voudrais des renseignements sur votre université', 'Quels cours sont disponibles en anglais', 'Pouvez vous me présenter les formations', 'Je souhaite discuter avec un conseiller', 'Les cours sont ils en ligne'
  ]
};
const stop = new Set('a an the i my your to of for in on and is are be do can you me it what how which when with de du des le la les un une je mon ma mes vous votre vos et en est ce que qui comment quel quels quelle une au aux pour sur avec dans il elle puis'.split(' '));
export function tokens(text){
  return String(text??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter(t=>t.length>1&&!stop.has(t)) || [];
}
export function train(data=corpus){
  const vocab = new Set(), stats = {};
  for(const [label,docs] of Object.entries(data)){
    const counts=new Map();let total=0;
    for(const doc of docs) for(const t of tokens(doc)){counts.set(t,(counts.get(t)||0)+1);vocab.add(t);total++;}
    stats[label]={counts,total,documents:docs.length};
  }
  const n=Object.values(stats).reduce((s,c)=>s+c.documents,0);
  return {vocab,stats,n};
}
export function predict(text,model=train()){
  const all=tokens(text), known=all.filter(t=>model.vocab.has(t)), coverage=all.length?known.length/all.length:0;
  if(!known.length) return {label:'info', confidence:0, coverage, review:true, clues:[], scores:[]};
  const scores=Object.entries(model.stats).map(([label,s])=>{
    const log=Math.log(s.documents/model.n)+known.reduce((sum,t)=>sum+Math.log(((s.counts.get(t)||0)+1)/(s.total+model.vocab.size)),0);
    return {label,log};
  }).sort((a,b)=>b.log-a.log);
  const sum=scores.reduce((a,s)=>a+Math.exp(s.log-scores[0].log),0);
  const ranked=scores.map(s=>({label:s.label,score:Math.exp(s.log-scores[0].log)/sum}));
  const top=ranked[0], margin=top.score-(ranked[1]?.score||0);
  const chosen=model.stats[top.label];
  const clues=[...new Set(known)].filter(t=>(chosen.counts.get(t)||0)>0).slice(0,6);
  return {label:top.label,confidence:top.score,coverage,review:known.length<2||coverage<.45||top.score<.65||margin<.20,clues,scores:ranked};
}
export const examples=[
  'Bonjour, quels sont les frais de scolarité et les bourses disponibles ?',
  'I want to apply for admission to the September master program.',
  'Mon dossier est en attente. Avez-vous reçu mon relevé de notes ?',
  'How can I get my student visa and residence permit?',
  'I would like to know more about your English courses.',
  'Hello, could you help me please?'
];
export function csvCell(value){
  let s=String(value??'');
  if(/^[\t\r\n]/.test(s)||/^\s*[=+\-@]/.test(s)) s="'"+s;
  return '"'+s.replace(/"/g,'""')+'"';
}
export function exportCSV(rows){
  const headings=['message','suggested_category','final_category','model_score','manual_review_required','reviewed'];
  return [headings.join(','),...rows.map(r=>[r.text,r.prediction.label,r.label,r.prediction.confidence.toFixed(3),r.prediction.review?'yes':'no',r.reviewed?'yes':'no'].map(csvCell).join(','))].join('\r\n');
}
