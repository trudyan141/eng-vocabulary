import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ipaWordMatch } from '../src/lib/ipa-word-match';
test('historical word similarity remains text-only and empty recognition cannot create a score', () => {
    assert.equal(ipaWordMatch('ship', ''), null);
    assert.equal(ipaWordMatch('ship', 'ship')?.score, 100);
    assert.equal(ipaWordMatch('ship', 'I said ship today')?.score, 100);
    assert.equal(ipaWordMatch('ship', 'sheep')?.score, 60);
});
