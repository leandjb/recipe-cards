import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { parse } from 'yaml';
import type { ConventionViolation } from './violation';

const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const MAX_NAME_LENGTH = 64;
const MAX_DESCRIPTION_LENGTH = 1024;
const MAX_COMPATIBILITY_LENGTH = 500;
const MAX_BODY_LINES = 500;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

// Checks one skill directory against the Agent Skills specification.
export function checkSkillDirectory(skillDir: string): ConventionViolation[] {
  const file = join(skillDir, 'SKILL.md');
  if (!existsSync(file)) {
    return [{ file, message: 'SKILL.md is missing' }];
  }

  const text = readFileSync(file, 'utf8');
  const match = FRONTMATTER.exec(text);
  if (match === null) {
    return [{ file, message: 'SKILL.md must start with YAML frontmatter' }];
  }

  const parsed: unknown = parse(match[1] ?? '');
  const fields = isRecord(parsed) ? parsed : {};
  const problems: string[] = [
    ...checkName(fields['name'], basename(skillDir)),
    ...checkText('description', fields['description'], 1, MAX_DESCRIPTION_LENGTH, true),
    ...checkText('compatibility', fields['compatibility'], 1, MAX_COMPATIBILITY_LENGTH, false),
    ...checkBody(text.slice(match[0].length)),
  ];

  return problems.map((message) => ({ file, message }));
}

const checkName = (value: unknown, directoryName: string): string[] => {
  if (typeof value !== 'string') {
    return ['name is required and must be a string'];
  }
  const problems: string[] = [];
  if (value.length < 1 || value.length > MAX_NAME_LENGTH) {
    problems.push(
      `name must be 1-${String(MAX_NAME_LENGTH)} characters, found ${String(value.length)}`,
    );
  }
  if (!NAME_PATTERN.test(value)) {
    problems.push(
      `name "${value}" must use lowercase letters, digits and single hyphens, without leading or trailing hyphens`,
    );
  }
  if (value !== directoryName) {
    problems.push(`name "${value}" must equal the directory name "${directoryName}"`);
  }
  return problems;
};

const checkText = (
  field: string,
  value: unknown,
  min: number,
  max: number,
  required: boolean,
): string[] => {
  if (value === undefined) {
    return required ? [`${field} is required`] : [];
  }
  if (typeof value !== 'string' || value.length < min || value.length > max) {
    const found = typeof value === 'string' ? String(value.length) : typeof value;
    return [`${field} must be ${String(min)}-${String(max)} characters, found ${found}`];
  }
  return [];
};

const checkBody = (body: string): string[] => {
  const trimmed = body.trim();
  const lines = trimmed === '' ? 0 : trimmed.split(/\r?\n/).length;
  return lines > MAX_BODY_LINES
    ? [`body must have at most ${String(MAX_BODY_LINES)} lines, found ${String(lines)}`]
    : [];
};
