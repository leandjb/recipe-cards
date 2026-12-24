import { it, expect } from 'vitest';

it('adds two numbers', () => {
  const a = 1;
  const b = 2;

  // Act
  const sum = a + b;

  // Assert
  expect(sum).toBe(3);
});
