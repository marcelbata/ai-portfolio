import test from 'node:test';
import assert from 'node:assert/strict';
import {predict,train,exportCSV,csvCell,tokens} from '../dist/projects/leadlens/model.mjs';
const m=train();
test('French accents and English tokenization',()=>assert.deepEqual(tokens('Les frais de scolarité'),['frais','scolarite']));
for(const [text,label] of [
 ['What are the tuition fees and scholarship options?', 'funding'],
 ['Je cherche une bourse pour payer les frais de scolarité.', 'funding'],
 ['I want to apply for admission to a master program.', 'application'],
 ['Quelle est la date limite pour candidater au master ?', 'application'],
 ['My transcript is missing from my submitted file.', 'documents'],
 ['Le dossier est en attente, avez-vous reçu mon relevé de notes ?', 'documents'],
 ['When can I get my visa and residence permit?', 'visa'],
 ['Comment obtenir le permis de séjour et le visa étudiant ?', 'visa'],
 ['Tell me which English courses you offer.', 'info'],
 ['Je voudrais des renseignements sur les cours en anglais.', 'info']
]) test('routes '+text,()=>assert.equal(predict(text,m).label,label));
test('sparse unknown text is routed to human review',()=>{const r=predict('zyx qqq',m);assert.equal(r.review,true);assert.equal(r.confidence,0);});
test('mixed intent needs review',()=>{const r=predict('Visa scholarship admission transcript',m);assert.equal(r.review,true);});
test('scores normalize',()=>assert.ok(Math.abs(predict('tuition fees',m).scores.reduce((a,v)=>a+v.score,0)-1)<1e-10));
test('spreadsheet formula escaping and quote escaping',()=>{assert.equal(csvCell('=2+2'),'"\'=2+2"');assert.equal(csvCell('a"b'),'"a""b"');assert.ok(exportCSV([{text:'=1',label:'info',prediction:predict('unknown',m),reviewed:true}]).includes('"\'=1"'));});
