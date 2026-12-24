import {
  cssVariableName,
  tokenEntries,
  type ThemeRecord,
  type TokenTree,
} from './css-variables.ts';

const row = (name: string, value: string): string => `| \`${name}\` | \`${value}\` |`;
const table = (rows: readonly string[]): string =>
  ['| Token | Value |', '| --- | --- |', ...rows].join('\n');

// Markdown reference of every token, read by agents through the apply-design-system skill.
export const renderTokensReference = (
  tree: TokenTree,
  media: Readonly<Record<string, string>>,
  themes: ThemeRecord = {},
): string => {
  const groups = Object.entries(tree).map(([group, value]) => {
    const rows =
      typeof value === 'string'
        ? [row(cssVariableName([group]), value)]
        : tokenEntries(value, [group]).map(([name, entry]) => row(name, entry));
    return `## ${group}\n\n${table(rows)}`;
  });
  const themeTables = Object.entries(themes).map(
    ([name, theme]) =>
      `## theme: ${name}\n\n${table(tokenEntries({ color: theme.color }).map(([entry, value]) => row(entry, value)))}`,
  );
  const mediaRows = Object.entries(media).map(([name, condition]) => row(name, condition));
  const sections = [
    '# Design tokens',
    'Generated from `src/lib/design/tokens.ts` by `pnpm design:reference`. Do not edit by hand.',
    ...groups,
    ...themeTables,
    ...(mediaRows.length > 0 ? [`## media\n\n${table(mediaRows)}`] : []),
  ];
  return `${sections.join('\n\n')}\n`;
};
