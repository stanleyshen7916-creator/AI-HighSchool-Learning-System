'use strict';
const { stripLatex, remaining } = require('../services/latexClean');

test('常見幾何／代數 LaTeX 轉成 Unicode', () => {
  expect(stripLatex('若 $\\angle BOC = 30^\\circ$')).toBe('若 ∠BOC = 30°');
  expect(stripLatex('$\\overline{AB}=8$，$\\overline{BC}=3$')).toBe('AB=8，BC=3');
  expect(stripLatex('$\\frac{1}{\\sqrt{3}}$')).toBe('1/√(3)');
  expect(stripLatex('$\\frac{a+b}{2c}$')).toBe('(a+b)/(2c)');
  expect(stripLatex('$x_1^2 + y^{2}$')).toBe('x₁² + y²');
  expect(stripLatex('$\\theta \\leq 90^\\circ$')).toBe('θ ≤ 90°');
  expect(stripLatex('$\\tan 30^\\circ = \\frac{\\overline{BC}}{\\overline{OB}}$')).toBe('tan 30° = BC/OB');
});

test('沒有 LaTeX 的文字不被動到', () => {
  expect(stripLatex('價格是 5 元，答案：B')).toBe('價格是 5 元，答案：B');
  expect(remaining(stripLatex('$\\angle A$'))).toEqual([]);
});

test('轉不掉的指令回報殘留', () => {
  expect(remaining(stripLatex('$\\unknowncmd{x}$'))).toContain('\\unknowncmd');
});
