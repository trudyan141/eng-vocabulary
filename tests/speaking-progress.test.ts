import {test} from 'node:test';
import assert from 'node:assert/strict';
import {completedObjectives,isClosingReply,speakingTextScore,isEndConversationRequest,isEndConversationCommand,objectivesFinished} from '../src/lib/speaking-progress';
test('duplicate, unknown and replayed objective IDs never exceed real objectives',()=>{
 const objectives=[{id:'one',description:'Greet'},{id:'two',description:'Order'}];
 assert.deepEqual(completedObjectives(objectives,['one','one','missing','two','two']),['one','two']);
 assert.deepEqual(completedObjectives([],['one']),[]);
});

test('only explicit closing replies without a new question close legacy sessions',()=>{
 assert.equal(isClosingReply('Goodbye! Thank you for flying with us today.'),true);
 assert.equal(isClosingReply('Goodbye, would you like anything else?'),false);
 assert.equal(isClosingReply('How would you say goodbye?'),false);
 assert.equal(isClosingReply('A window seat is a great choice.'),false);
});
test('session text score averages actual complete rubrics and labels partial coverage',()=>{
 const attempt=(scores:(number|null)[])=>({feedbackStatus:'done',feedback:{criteria:scores.map(score=>({score}))}}) as Parameters<typeof speakingTextScore>[0][number];
 assert.deepEqual(speakingTextScore([]),{score:null,graded:0,total:0});
 assert.deepEqual(speakingTextScore([attempt([4,4,4,4]),attempt([2,2,2,2]),attempt([null,null,null,null])]),{score:75,graded:2,total:3});
});

test('completion requires an explicit learner end or full objective completion',()=>{
 assert.equal(isEndConversationCommand('end conversation'),true);assert.equal(isEndConversationCommand('How do I end a conversation?'),false);assert.equal(isEndConversationCommand('Good morning, I am ready.'),false);assert.equal(isEndConversationRequest('Thank you, goodbye!'),true);
 assert.equal(objectivesFinished({scenario:{objectives:[{id:'one',description:'One'},{id:'two',description:'Two'}]} as Parameters<typeof objectivesFinished>[0]['scenario'],completedObjectiveIds:['one']}),false);
});
