import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import MessageBubble from '../src/components/roleplay/MessageBubble';
import type { RoleplayAssessment } from '../src/types/roleplay';

test('a hello assessment with missing provider lists renders without crashing', () => {
  const assessment = { id: 'synthetic-assessment', messageId: 'hello', estimatedCEFR: 'A1' } as RoleplayAssessment;
  const html = renderToStaticMarkup(React.createElement(MessageBubble, {
    message: { id: 'hello', role: 'user', content: 'hello', timestamp: 1 },
    assessment, isExpanded: true, mode: 'CEFR', targetLevel: 'B1', isSpeaking: false,
    onToggleAssessment() {}, onSpeak() {}, onStopSpeaking() {},
  }));
  assert.match(html, /hello/);
  assert.match(html, /Assessment/);
});

import { roleplayTextList, validateRoleplayResponse } from '../src/lib/roleplay-response';

test('missing/null lists are safe while malformed response content is rejected', () => {
  assert.deepEqual(roleplayTextList(null), []);
  assert.deepEqual(roleplayTextList(['Good greeting', null, { text: 'bad' }]), ['Good greeting']);
  for (const action of ['continueRoleplayAndAssess', 'continueOpinion', 'continueCustomQA']) {
    assert.doesNotThrow(() => validateRoleplayResponse({ aiMessage: 'Hello! How are you?', suggestions: null, assessment: { estimatedCEFR: 'A1', strengths: null } }, action));
    for (const data of [null, {}, { aiMessage: { text: 'Hello' } }, { aiMessage: 'Hello', assessment: { strengths: 'wrong' } }, { aiMessage: 'Hello', suggestions: [{}] }]) {
      assert.throws(() => validateRoleplayResponse(data, action), /định dạng/);
    }
  }
  assert.doesNotThrow(() => validateRoleplayResponse({ suggestions: [] }, 'regenerateSuggestions'));
  assert.throws(() => validateRoleplayResponse({ aiMessage: 'Hello', scenario: { title: 'Cafe' } }, 'generateScenario'), /định dạng/);
  assert.throws(() => validateRoleplayResponse({ aiMessage: 'Hello', question: {} }, 'generateOpinionQuestion'), /định dạng/);
});
