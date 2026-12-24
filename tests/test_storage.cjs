// node tests/test_storage.cjs
const assert = require('node:assert');
const store = {};
global.window = {};
global.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
require('../js/storage.js');
const S = window.AppStorage;

S.addStar('vocab', 'x', 9);
S.addCustomCard({ word: 'bà' });
for (let i = 0; i < 40; i++) S.saveDiary({ id: 'd' + i, steps: [] });
assert.equal(S.getState().diaries.length, 40, 'nhật ký cũ không được tự mất');

const backup = S.exportJSON();
for (const bad of ['null', '[]', '{"name":"x"}', '{"settings":{}}', 'abc']) {
  assert.throws(() => S.importJSON(bad), undefined, bad);
  assert.equal(S.exportJSON(), backup, `file sai không được đổi dữ liệu: ${bad}`);
}
S.resetStarsOnly();
assert.equal(S.importJSON(backup), true);
assert.equal(S.exportJSON(), backup);
console.log('OK');
