import test from 'node:test';
import assert from 'node:assert/strict';
import {splitPracticePrompt,joinPracticePrompt} from '../src/lib/practice-prompt';
import {parseReadingSpec,DEFAULT_READING_SPEC} from '../src/lib/reading/spec';
import {parseDictationSpec} from '../src/lib/dictation/schema';
test('one composer forwards a long request completely within both existing provider contracts',()=>{
 const input='Một chuyến đi Đà Lạt\n'+('Dùng từ quen thuộc, có nhiều tình huống giao tiếp. '.repeat(12))+'Kết thúc vui.';
 const fields=splitPracticePrompt(input);assert.equal(joinPracticePrompt(fields.topic,fields.extraInstructions),input);assert.ok(fields.topic.length<=120);assert.ok(fields.extraInstructions.length<=1000);
 assert.equal(parseReadingSpec({...DEFAULT_READING_SPEC,...fields}).extraInstructions,fields.extraInstructions);
 assert.equal(parseDictationSpec({level:'A2',sentenceCount:12,...fields}).extraInstructions,fields.extraInstructions);
});
test('short requests, no-space long input and surrogate boundaries retain every character',()=>{
 assert.deepEqual(splitPracticePrompt('  Du lịch  '),{topic:'Du lịch',extraInstructions:''});
 const input='x'.repeat(119)+'😀'+'y'.repeat(200),parts=splitPracticePrompt(input);assert.equal(parts.topic+parts.extraInstructions,input);assert.ok(!/[\uD800-\uDBFF]$/.test(parts.topic));
 const prose='A daily trip with a happy ending. '.repeat(20),p=splitPracticePrompt(prose);assert.equal(`${p.topic} ${p.extraInstructions}`,prose.trim());
});
