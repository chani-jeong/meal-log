// 식사 기록 한 건을 만드는 공장 (Factory 패턴: 기록 객체를 만드는 규칙을 한곳에 모음)
import { nutrientsForAmount, validateAmount } from './nutrition.js';
import { MEAL_TYPES } from './mealLog.js';

// 음식 정보(100g 기준)와 양, 식사 종류를 받아 기록 객체를 만듭니다.
export function createMealItem({ food, amount, mealType }) {
  const amountError = validateAmount(amount);
  if (amountError) throw new Error(amountError);
  if (!MEAL_TYPES.some((meal) => meal.key === mealType)) {
    throw new Error('알 수 없는 식사 종류입니다.');
  }
  return {
    name: food.name,
    mealType,
    amount,
    nutrients: nutrientsForAmount(food.per100g, amount),
  };
}
