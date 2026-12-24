import { it, expect } from 'vitest';

it('adds two numbers', () => {
  // Arrange
  const a = 1;
  const b = 2;
  const expected = 3;

  // Assert
  expect(a + b).toBe(expected);

  // Act
  const sum = a + b;
  expect(sum).toBe(expected);
});
