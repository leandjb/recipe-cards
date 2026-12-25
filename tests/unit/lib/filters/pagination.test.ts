import { describe, expect, it } from 'vitest';
import { CATALOG_PAGE_SIZE, paginate } from '../../../../src/lib/filters/pagination';

describe('catalog pagination', () => {
  it('uses 12 recipes per page', () => {
    // Arrange
    // Act
    const size = CATALOG_PAGE_SIZE;

    // Assert
    expect(size).toBe(12);
  });

  it('returns the first page range', () => {
    // Arrange
    const matches = 238;

    // Act
    const result = paginate(matches, 1);

    // Assert
    expect(result).toEqual({ page: 1, pageCount: 20, start: 0, end: 12 });
  });

  it('returns a short last page', () => {
    // Arrange
    const matches = 238;

    // Act
    const result = paginate(matches, 20);

    // Assert
    expect(result).toMatchObject({ page: 20, start: 228, end: 238 });
  });

  it('clamps pages outside the valid range', () => {
    // Arrange
    const matches = 238;

    // Act
    const high = paginate(matches, 999);
    const zero = paginate(matches, 0);
    const negative = paginate(matches, -3);

    // Assert
    expect(high.page).toBe(20);
    expect(zero.page).toBe(1);
    expect(negative.page).toBe(1);
  });

  it('returns one empty page for no matches', () => {
    // Arrange
    const matches = 0;

    // Act
    const result = paginate(matches, 5);

    // Assert
    expect(result).toEqual({ page: 1, pageCount: 1, start: 0, end: 0 });
  });

  it('counts pages at the page size boundary', () => {
    // Arrange
    // Act
    const exact = paginate(12, 1);
    const over = paginate(13, 1);

    // Assert
    expect(exact.pageCount).toBe(1);
    expect(over.pageCount).toBe(2);
  });
});
