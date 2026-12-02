import { test } from 'node:test';
import assert from 'node:assert/strict';
import { organRisks } from './bodyRisk.js';

const zero = { kcal: 0, protein: 0, fat: 0, saturatedFat: 0, cholesterol: 0, sodium: 0 };

test('기준 이하이면 장기 부담이 없다', () => {
  const r = organRisks({ ...zero, sodium: 50, saturatedFat: 80, cholesterol: 100 });
  assert.equal(r.brain, 0);
  assert.equal(r.heart, 0);
  assert.equal(r.vessels, 0);
  assert.equal(r.liver, 0);
});

test('나트륨 150%면 뇌와 신장 부담이 최대 근처가 된다', () => {
  const r = organRisks({ ...zero, sodium: 150 });
  assert.equal(r.brain, 0.9);
  assert.equal(r.kidneys, 0.6);
});

test('단백질이 부족하면 전신 음영이 약하게 나온다', () => {
  const r = organRisks({ ...zero, protein: 0 });
  assert.equal(r.body, 0.35);
  assert.equal(organRisks({ ...zero, protein: 120 }).body, 0);
});

test('값이 모두 0~1 범위 안에 있다', () => {
  const r = organRisks({ ...zero, sodium: 999, saturatedFat: 999, cholesterol: 999 });
  for (const v of Object.values(r)) {
    assert.ok(v >= 0 && v <= 1, String(v));
  }
});
