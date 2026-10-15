import {test} from 'node:test';import assert from 'node:assert/strict';
import {maskedListeningAnswer} from '../src/lib/learning/listening-feedback';
const visible=(a:string,r:string,alternatives:string[]=[])=>maskedListeningAnswer(a,r,alternatives).map(t=>t.text).join(' ');
test('only exact matching words are revealed; wrong and missing words are stars',()=>{
 assert.equal(visible('Living in a bustling neighborhood keeps me curious.','living in a Postling neighbourhood'),'living in a **** **** **** **** ****');
 assert.equal(visible('We can learn together.','We learn together'),'we **** learn together');
 assert.equal(visible('We can learn together.','We really can learn together'),'we can learn together');
});
test('repeated words and out-of-order words cannot fabricate full correctness',()=>{
 assert.equal(visible('The cat and the cat sleep.','the cat sleep'),'the cat **** **** **** sleep');
 assert.equal(maskedListeningAnswer('one two three','three two one').filter(t=>t.correct).length,1);
 assert.equal(visible('Useful learning.','wrong words'),'**** ****');
});
test('normalization and accepted variants use the closest valid answer without spoiler text',()=>{
 assert.equal(visible('Hello, WORLD!','hello world'),'hello world');
 assert.equal(visible('We are happy today.','We feel happy',['We feel happy today.']),'we feel happy ****');
 assert(!JSON.stringify(maskedListeningAnswer('A secret answer','A other')).includes('secret'));
});
