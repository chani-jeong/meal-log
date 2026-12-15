// 기준치 대비 섭취 비율(percentOfDaily 결과)을 장기별 부담(0~1)으로 바꿉니다.
// 앱이 추적하는 영양소(나트륨, 포화지방, 콜레스테롤, 단백질, 지방)만 사용합니다.
// 참고용 시각화 기준이며 진단이 아닙니다.

const clamp = (x) => Math.min(1, Math.max(0, x));

// 기준치를 넘긴 만큼: 100%에서 0, 150%에서 1
const excess = (percent) => clamp((percent / 100 - 1) / 0.5);

// 기준치에 못 미친 만큼: 0%에서 1, 50%에서 0 (단백질처럼 충분히 먹는 것이 좋은 영양소)
const shortfall = (percent) => clamp((1 - percent / 100) / 0.5);

export function organRisks(percent) {
  const sodium = excess(percent.sodium ?? 0);
  const satFat = excess(percent.saturatedFat ?? 0);
  const chol = excess(percent.cholesterol ?? 0);
  const protein = shortfall(percent.protein ?? 0);

  return {
    brain: sodium * 0.9,
    heart: Math.max(sodium * 0.7, chol * 0.8, satFat * 0.5),
    vessels: Math.max(satFat, chol, sodium * 0.6),
    liver: satFat * 0.9,
    kidneys: sodium * 0.6,
    stomach: sodium * 0.3,
    // 근육은 별도 장기가 없어 전신 음영으로 표시합니다. 강도는 낮게 둡니다.
    body: protein * 0.35,
  };
}
