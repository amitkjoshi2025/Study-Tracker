import {normalize,turns,HOST_PAIR,dailyRules,units} from '../hub/voice-lexicon.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';
const lex=JSON.parse(fs.readFileSync(new URL('../hub/pronunciation.json',import.meta.url)));
assert.equal(HOST_PAIR.Host,'af_heart');assert.equal(HOST_PAIR.Expert,'am_fenrir');
assert.equal(normalize('BGP, 802.1X and 10Gbps',lex),'B G P, eight oh two dot one X and 10 gigabits per second');
assert.deepEqual(dailyRules({terms:{XYZ:{status:'evidence-linked initialism'},bad:{status:'evidence-linked initialism'},BGP:{status:'evidence-linked initialism'}}},lex),{XYZ:'X Y Z'});
const answer='BGP exchanges routes. '.repeat(50).trim();
const t=turns('What is BGP?',answer);assert.equal(t[0].role,'Host');assert.equal(t.slice(1).map(x=>x.text).join(' '),answer);assert.ok(units(answer).every(x=>x.length<=300));
console.log('Browser speech and dialogue checks passed.');
