import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { ConventionViolation } from './violation';

export interface AgentsMdContext {
  // Repository root against which architecture paths are resolved.
  readonly root: string;
  // Script names defined in package.json.
  readonly scripts: readonly string[];
  // Skill directory names found under .agents/skills/.
  readonly skills: readonly string[];
}

const FILE = 'AGENTS.md';

const SECTIONS = [
  'Overview',
  'Rules',
  'Glossary',
  'Architecture',
  'Commands',
  'Testing',
  'Skills',
  'Gotchas',
  'OpenSpec',
] as const;

const RFC_2119_KEYWORD = /\b(?:MUST NOT|MUST|SHOULD NOT|SHOULD|MAY)\b/;

const RULE_TOPICS: readonly { readonly name: string; readonly pattern: RegExp }[] = [
  { name: 'English', pattern: /english/i },
  { name: 'Spanish (es-CO)', pattern: /spanish|es-CO/i },
  { name: 'test-driven development', pattern: /test-driven|\bTDD\b/i },
  { name: 'Arrange-Act-Assert', pattern: /arrange-act-assert|\bAAA\b/i },
  { name: 'DRY', pattern: /\bDRY\b/ },
  { name: 'KISS', pattern: /\bKISS\b/ },
  { name: 'YAGNI', pattern: /\bYAGNI\b/ },
  { name: 'automated verification', pattern: /automated/i },
  { name: 'AI-generated images', pattern: /images?\b/i },
  { name: 'container', pattern: /container/i },
];

// pnpm built-in commands are not project scripts.
const PNPM_BUILT_INS = new Set(['install', 'dlx', 'exec', 'add', 'run']);

const isTableLine = (line: string): boolean => /^\s*\|/.test(line);

const parseCells = (line: string): string[] =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());

// Body rows of a Markdown table: the header and the separator row are dropped.
const tableRows = (lines: readonly string[]): string[][] =>
  lines
    .filter(isTableLine)
    .map(parseCells)
    .filter((cells) => !cells.every((cell) => /^:?-+:?$/.test(cell)))
    .slice(1);

// Splits the document into level-2 sections, ignoring headings inside code fences.
const parseSections = (text: string): { headings: string[]; sections: Map<string, string[]> } => {
  const headings: string[] = [];
  const sections = new Map<string, string[]>();
  let current: string[] | undefined;
  let insideFence = false;

  for (const line of text.split('\n')) {
    if (/^\s*```/.test(line)) {
      insideFence = !insideFence;
    }
    const heading = insideFence ? null : /^## (.+?)\s*$/.exec(line);
    if (heading !== null) {
      const name = heading[1] ?? '';
      headings.push(name);
      current = [];
      sections.set(name, current);
    } else if (current !== undefined) {
      current.push(line);
    }
  }
  return { headings, sections };
};

const inlineCode = (cell: string | undefined): string | undefined =>
  /`([^`]+)`/.exec(cell ?? '')?.[1];

export function checkAgentsMd(text: string, context: AgentsMdContext): ConventionViolation[] {
  const { headings, sections } = parseSections(text);
  const section = (name: string): string[] => sections.get(name) ?? [];
  const problems: string[] = [];

  for (const name of SECTIONS) {
    if (!headings.includes(name)) {
      problems.push(`missing section "## ${name}"`);
    }
  }
  const expectedOrder = SECTIONS.filter((name) => headings.includes(name));
  const actualOrder = headings.filter((name) => (SECTIONS as readonly string[]).includes(name));
  if (expectedOrder.join('|') !== actualOrder.join('|')) {
    problems.push(`sections must appear in this order: ${SECTIONS.join(', ')}`);
  }

  const rules = section('Rules').filter((line) => line.startsWith('- '));
  for (const rule of rules) {
    if (!RFC_2119_KEYWORD.test(rule)) {
      problems.push(`rule line has no RFC 2119 keyword: "${rule}"`);
    }
  }
  const ruleText = rules.join('\n');
  for (const topic of RULE_TOPICS) {
    if (!topic.pattern.test(ruleText)) {
      problems.push(`rules do not cover the mandatory topic "${topic.name}"`);
    }
  }

  for (const row of tableRows(section('Glossary'))) {
    const [term = '', label = '', definition = ''] = row;
    if (row.length !== 3 || term === '' || label === '' || definition === '') {
      problems.push(`glossary row for "${term || '(unnamed)'}" is incomplete`);
    } else if (inlineCode(label) === undefined) {
      problems.push(`glossary label for "${term}" must be in inline code`);
    }
  }

  for (const row of tableRows(section('Architecture'))) {
    const path = inlineCode(row[0]);
    if (path === undefined) {
      problems.push(`architecture row must name its path in inline code: "${row[0] ?? ''}"`);
    } else if (!existsSync(join(context.root, path))) {
      problems.push(`architecture path "${path}" does not exist`);
    }
  }

  const referencedScripts = new Set(
    [...text.matchAll(/\bpnpm\s+([a-z][\w:-]*)/g)].map((match) => match[1] ?? ''),
  );
  for (const script of referencedScripts) {
    if (!PNPM_BUILT_INS.has(script) && !context.scripts.includes(script)) {
      problems.push(`unknown pnpm script "${script}"`);
    }
  }

  const listedSkills = tableRows(section('Skills'))
    .map((row) => inlineCode(row[0]))
    .filter((name): name is string => name !== undefined);
  for (const skill of context.skills) {
    if (!listedSkills.includes(skill)) {
      problems.push(`skill "${skill}" has a directory but is not listed in the Skills index`);
    }
  }
  for (const skill of listedSkills) {
    if (!context.skills.includes(skill)) {
      problems.push(`Skills index lists "${skill}" but no such skill directory exists`);
    }
  }

  return problems.map((message) => ({ file: FILE, message }));
}
