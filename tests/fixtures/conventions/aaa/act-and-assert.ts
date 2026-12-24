import { it, expect } from 'vitest';

const parse = (value: number): number => {
  if (value < 0) {
    throw new RangeError('negative');
  }
  return value;
};

it('rejects negative input', () => {
  // Arrange
  const input = -1;

  // Act & Assert
  expect(() => parse(input)).toThrow(RangeError);
});
