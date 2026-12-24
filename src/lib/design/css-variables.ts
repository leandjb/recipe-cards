// Emits nested token objects as CSS custom properties.
export interface TokenTree {
  readonly [key: string]: string | TokenTree;
}

export type TokenEntry = readonly [name: string, value: string];

const kebab = (key: string): string =>
  key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

// `['color', 'onAccent']` becomes `--color-on-accent`.
export const cssVariableName = (path: readonly string[]): string =>
  `--${path.map(kebab).join('-')}`;

// Every leaf of the tree as [custom property name, value], in key order.
export const tokenEntries = (tree: TokenTree, path: readonly string[] = []): TokenEntry[] =>
  Object.entries(tree).flatMap(([key, value]): TokenEntry[] =>
    typeof value === 'string'
      ? [[cssVariableName([...path, key]), value]]
      : tokenEntries(value, [...path, key]),
  );

export const toCssVariables = (tree: TokenTree): string =>
  tokenEntries(tree)
    .map(([name, value]) => `${name}: ${value};`)
    .join(' ');

export type ThemeRecord = Readonly<Record<string, { readonly color: TokenTree }>>;

// One block per theme. The attribute selector also matches nested elements, such as the style guide swatches.
export const toThemeCss = (themes: ThemeRecord): string =>
  Object.entries(themes)
    .map(([name, theme]) => {
      const selector = `:root[data-theme='${name}'], [data-theme='${name}']`;
      const declarations = tokenEntries({ color: theme.color })
        .map(([property, value]) => `${property}: ${value};`)
        .join(' ');
      return `${selector} { ${declarations} }`;
    })
    .join('\n');
