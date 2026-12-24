import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it, expect, beforeAll } from 'vitest';
import StyleGuide from '../../../src/pages/guia-de-estilo.astro';
import { tokenEntries } from '../../../src/lib/design/css-variables';
import { themes, tokens } from '../../../src/lib/design/tokens';
import { cookingMethods } from '../../../src/lib/domain/cooking-methods';
import { noteTypes } from '../../../src/lib/domain/note-types';
import { metaContent, tagsOf, type Attributes } from '../../helpers/html';
import { renderComponent } from '../../helpers/render';

const iconsDir = fileURLToPath(new URL('../../../src/assets/icons/', import.meta.url));

const withClass = (tags: readonly Attributes[], className: string): Attributes[] =>
  tags.filter((tag) => (tag['class'] ?? '').split(/\s+/).includes(className));

const countAttribute = (html: string, name: string, value: string): number =>
  html.split(`${name}="${value}"`).length - 1;

// A theme section wraps the swatches of one color theme, so it is matched by its data-theme attribute.
const THEME_SECTION = /<section[^>]*data-theme="[^"]*"[^>]*>[\s\S]*?<\/section>/g;

const themeSection = (html: string, theme: string): string =>
  [...html.matchAll(THEME_SECTION)]
    .map((match) => match[0])
    .find((section) => section.includes(`data-theme="${theme}"`)) ?? '';

const outsideThemeSections = (html: string): string => html.replace(THEME_SECTION, '');

describe('style guide page', () => {
  let html = '';

  beforeAll(async () => {
    html = await renderComponent(StyleGuide);
  });

  it('asks search engines not to index it', () => {
    // Arrange
    const page = html;

    // Act
    const robots = metaContent(page, 'name', 'robots');

    // Assert
    expect(robots).toEqual(['noindex']);
  });

  it('shows every color, font-size and space token exactly once', () => {
    // Arrange
    const names = tokenEntries(tokens)
      .map(([name]) => name)
      .filter((name) => /^--(?:color|font-size|space)-/.test(name));

    // Act
    const outside = outsideThemeSections(html);
    const wrong = names.filter((name) => countAttribute(outside, 'data-token', name) !== 1);

    // Assert
    expect(names.length).toBeGreaterThan(20);
    expect(wrong).toEqual([]);
  });

  it('shows the value and the contrast ratio of every color swatch', () => {
    // Arrange
    const colors = tokenEntries(tokens).filter(([name]) => name.startsWith('--color-'));

    // Act
    const missing = colors.filter(([, value]) => !html.includes(`>${value}<`));

    // Assert
    expect(missing).toEqual([]);
    expect(outsideThemeSections(html).split(':1<').length - 1).toBe(colors.length);
  });

  it('renders one theme section with every color role and note color of the theme', () => {
    // Arrange
    const section = themeSection(html, 'solarized-light');
    const expected = tokenEntries({ color: themes['solarized-light'].color }).map(
      ([name, value]) => ({ name, value }),
    );

    // Act
    const names = [...section.matchAll(/data-token="([^"]+)"/g)].map((match) => match[1]);
    const missing = expected.filter(
      ({ name, value }) => !names.includes(name) || !section.includes(`>${value}<`),
    );

    // Assert
    expect(section).not.toBe('');
    expect(names.sort()).toEqual(expected.map(({ name }) => name).sort());
    expect(missing).toEqual([]);
    expect(section.split(':1<').length - 1).toBe(expected.length);
  });

  it('renders the five note types', () => {
    // Arrange
    const expected = noteTypes.length;

    // Act
    const notes = tagsOf(html, 'div').filter((tag) => tag['role'] === 'note');

    // Assert
    expect(notes).toHaveLength(expected);
  });

  it('renders the five difficulty levels', () => {
    // Arrange
    const expected = 5;

    // Act
    const ratings = withClass(tagsOf(html, 'span'), 'rating');

    // Assert
    expect(ratings).toHaveLength(expected);
  });

  it('renders the twelve cooking methods', () => {
    // Arrange
    const expected = cookingMethods.length;

    // Act
    const methods = withClass(tagsOf(html, 'span'), 'cooking-method');

    // Assert
    expect(methods).toHaveLength(expected);
  });

  it('renders one entry per icon file', () => {
    // Arrange
    const icons = readdirSync(iconsDir)
      .filter((file) => file.endsWith('.svg'))
      .map((file) => file.replace(/\.svg$/, ''));

    // Act
    const wrong = icons.filter((icon) => countAttribute(html, 'data-icon', icon) !== 1);

    // Assert
    expect(wrong).toEqual([]);
  });

  it('renders both button variants, enabled and disabled', () => {
    // Arrange
    const buttons = [...tagsOf(html, 'button'), ...tagsOf(html, 'a')];

    // Act
    const variants = ['primary', 'secondary'].map((variant) => {
      const tags = withClass(buttons, `button--${variant}`);
      const disabled = tags.filter((tag) => 'disabled' in tag || tag['aria-disabled'] === 'true');
      return { variant, enabled: tags.length - disabled.length, disabled: disabled.length };
    });

    // Assert
    for (const { enabled, disabled } of variants) {
      expect(enabled).toBeGreaterThanOrEqual(1);
      expect(disabled).toBeGreaterThanOrEqual(1);
    }
  });

  it('renders unchecked and checked chips and checklist items', () => {
    // Arrange
    const labels = tagsOf(html, 'label');

    // Act
    const counts = ['chip', 'checkbox'].map((className) => withClass(labels, className).length);
    const checked = tagsOf(html, 'input').filter((tag) => 'checked' in tag);

    // Assert
    expect(counts).toEqual([2, 2]);
    expect(checked).toHaveLength(2);
  });

  it('renders the lower third with one action', () => {
    // Arrange
    const divs = tagsOf(html, 'div');

    // Act
    const bars = withClass(divs, 'lower-third');
    const actions = withClass(divs, 'lower-third__actions');

    // Assert
    expect(bars).toHaveLength(1);
    expect(actions).toHaveLength(1);
  });
});
