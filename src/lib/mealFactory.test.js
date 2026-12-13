import test from 'node:test';
import assert from 'node:assert/strict';
import { createMealItem } from './mealFactory.js';

const rice = {
  name: '밥',
  per100g: { kcal: 130, protein: 2.7, fat: 0.3, saturatedFat: 0.1, cholesterol: 0, sodium: 1 },
};

test('100g 기준 영양성분을 입력한 양에 맞게 계산해 기록을 만든다', () => {
  const item = createMealItem({ food: rice, amount: 200, mealType: 'lunch' });
  assert.equal(item.name, '밥');
  assert.equal(item.mealType, 'lunch');
  assert.equal(item.amount, 200);
  assert.equal(item.nutrients.kcal, 260);
});

test('잘못된 양이나 알 수 없는 식사 종류는 거부한다', () => {
  assert.throws(() => createMealItem({ food: rice, amount: 0, mealType: 'lunch' }));
  assert.throws(() => createMealItem({ food: rice, amount: 100, mealType: 'brunch' }));
});
