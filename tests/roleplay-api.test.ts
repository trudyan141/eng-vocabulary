import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { POST } from '../src/app/api/roleplay/route';

const scenario = { title: 'Synthetic cafe', userRole: 'Customer', aiRole: 'Waiter', context: 'Order a meal.', objectives: [{ id: 'order', description: 'Order food' }], rules: { tone: 'friendly', maxUserSentences: 3, aiResponseLength: 'short' } };
const base = { mode: 'CEFR', targetLevel: 'B1', topic: 'Ordering food at restaurant', scenario, conversationHistory: [], lastUserMessage: 'hello', lastAiMessage: 'Hello.', currentQuestion: 'What would you like?', opinionQuestion: { question: 'Do you like cooking?', topic: 'Food' } };
const request = (action: string) => new NextRequest('http://local/api/roleplay', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-gemini-api-key': 'synthetic-key', 'x-gemini-model': 'gemini-3.5-flash-lite' }, body: JSON.stringify({ ...base, action }) });

for (const action of ['generateScenario', 'generateOpinionQuestion', 'continueRoleplayAndAssess', 'continueOpinion', 'continueCustomQA', 'regenerateSuggestions']) {
  test(`${action} sends an action-specific schema and rejects malformed JSON objects`, async () => {
    const previous = globalThis.fetch;
    const schemas: { required: string[]; properties: Record<string, unknown> }[] = [];
    let payload: unknown = { title: 'Wrong top-level shape', content: 'Not a roleplay response' };
    globalThis.fetch = async (url, init) => {
      assert.match(String(url), /\/gemini-3\.5-flash-lite:generateContent$/);
      const body = JSON.parse(String(init?.body));
      assert(body.systemInstruction.parts[0].text);
      const schema = body.generationConfig.responseJsonSchema;
      assert(schema.properties);
      schemas.push(schema);
      return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }] });
    };
    try {
      // Regeneration has no aiMessage, but an invalid suggestions type must still fail.
      if (action === 'regenerateSuggestions') payload = { suggestions: [{}] };
      const rejected = await POST(request(action));
      assert.equal(rejected.status, 422);
      const rejectedBody = await rejected.json();
      assert.match(rejectedBody.error, /đúng định dạng/);
      assert(!JSON.stringify(rejectedBody).includes('synthetic-key'));
      payload = { aiMessage: 'Hello! What would you like?', suggestions: ['A table please.'], scenario, question: 'Do you like cooking?', topic: 'Food', navigation: 'none' };
      const valid = await POST(request(action));
      assert.equal(valid.status, 200);
      const result = await valid.json();
      assert.deepEqual(result.suggestions, ['A table please.']);
      assert.equal(schemas.length, 2);
      assert(schemas[0].required.includes('suggestions'));
      if (action === 'generateScenario') assert(schemas[0].required.includes('scenario'));
      if (action === 'generateOpinionQuestion') assert(schemas[0].required.includes('question'));
      if (action === 'continueCustomQA') assert(schemas[0].required.includes('navigation'));
    } finally { globalThis.fetch = previous; }
  });
}
