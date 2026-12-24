import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { cookingMethods } from '../../../src/lib/domain/cooking-methods';
import { noteTypes } from '../../../src/lib/domain/note-types';
import { tagsOf } from '../../helpers/html';

const iconsDir = fileURLToPath(new URL('../../../src/assets/icons/', import.meta.url));

const UI_ICONS = [
  'star-filled',
  'star-outline',
  'timer',
  'clock',
  'chevron-left',
  'chevron-right',
  'check',
  'plus',
  'minus',
  'close',
  'external-link',
  'flag',
];

const PAINT_ATTRIBUTES = ['fill', 'stroke', 'color', 'stop-color'];
const ALLOWED_PAINT = ['none', 'currentColor'];

const iconFiles = (): string[] => readdirSync(iconsDir).filter((name) => name.endsWith('.svg'));
const readIcon = (file: string): string => readFileSync(`${iconsDir}${file}`, 'utf8');

describe('icon set', () => {
  it('has a file for every catalog and UI icon name', () => {
    // Arrange
    const names = [
      ...cookingMethods.map((method) => method.icon),
      ...noteTypes.map((noteType) => noteType.icon),
      ...UI_ICONS,
    ];

    // Act
    const missing = names.filter((name) => !existsSync(`${iconsDir}${name}.svg`));

    // Assert
    expect(missing).toEqual([]);
  });

  it('draws every icon on the 24 x 24 grid with a 2 px round stroke', () => {
    // Arrange
    const files = iconFiles();

    // Act
    const wrong = files.filter((file) => {
      const root = tagsOf(readIcon(file), 'svg')[0] ?? {};
      return (
        root['viewBox'] !== '0 0 24 24' ||
        root['stroke-width'] !== '2' ||
        root['stroke-linecap'] !== 'round' ||
        root['stroke-linejoin'] !== 'round'
      );
    });

    // Assert
    expect(files.length).toBeGreaterThan(0);
    expect(wrong).toEqual([]);
  });

  it('draws every icon with currentColor and no hard-coded color', () => {
    // Arrange
    const files = iconFiles();

    // Act
    const wrong = files.filter((file) => {
      const svg = readIcon(file);
      const paints = [...svg.matchAll(/\b([\w-]+)="([^"]*)"/g)]
        .filter((match) => PAINT_ATTRIBUTES.includes(match[1] ?? ''))
        .map((match) => match[2] ?? '');
      return (
        !svg.includes('currentColor') ||
        paints.some((paint) => !ALLOWED_PAINT.includes(paint)) ||
        /style=|#[0-9a-f]{3,8}\b|rgba?\(|hsl\(/i.test(svg)
      );
    });

    // Assert
    expect(wrong).toEqual([]);
  });

  it('contains no script or event handler', () => {
    // Arrange
    const files = iconFiles();

    // Act
    const unsafe = files.filter((file) => /<script|\son[a-z]+=|javascript:/i.test(readIcon(file)));

    // Assert
    expect(unsafe).toEqual([]);
  });
});
