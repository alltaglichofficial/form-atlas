// 내장 Math.hypot은 느려서, 모양 계산에는 바로 푼 식을 씀 (값은 같음, 인수 3개까지)
export const hypot = (a, b = 0, c = 0) => Math.sqrt(a * a + b * b + c * c);
