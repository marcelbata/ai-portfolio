import test from 'node:test';
import assert from 'node:assert/strict';
import {answer,rank} from '../dist/projects/staybrief/search.mjs';
import {cards} from '../dist/projects/staybrief/cards.mjs';
const checks=[
 ['My English airport guide says Exit B at Gaozeng. Is that where I catch the T3 bus?','gao-new'],
 ['Pour rejoindre le T3, le métro arrive-t-il directement au terminal ?','east'],
 ['机场北去T3的穿梭巴士需要机票吗？','north'],
 ['Is a Gaozeng shuttle guaranteed at 00:30 during Spring Festival?',null],
 ['Can I leave luggage at the hotel?','bags'],
 ['What is the weather tomorrow?',null],
 ['Which Gaozeng exit and what about WiFi?',null],
 ['',null]
];
for(const [q,id] of checks)test(q||'empty query',()=>{const a=answer(q);assert.equal(a.status==='answer'?a.card.id:null,id);});
test('superseded page remains visible but cannot be selected',()=>{const a=answer(checks[0][0]);assert.equal(a.history[0].id,'gao-old');assert.equal(a.card.date,'2026-12-02');});
test('all cards have three localizations and a dated source or synthetic policy',()=>{assert.equal(cards.length,12);for(const c of cards){assert.ok(c.answer.en&&c.answer.fr&&c.answer.zh);assert.ok(c.date);assert.ok(c.url?.startsWith('https://')||c.answer.en.startsWith('DEMO POLICY'));}});
test('rank is deterministic and baseline separate',()=>{assert.deepEqual(rank('Gaozeng exit'),rank('Gaozeng exit'));assert.notDeepEqual(rank('Gaozeng exit','lexical'),rank('Gaozeng exit'));});
