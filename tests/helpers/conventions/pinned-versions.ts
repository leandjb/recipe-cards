import type { ConventionViolation } from './violation';

type DependencyField = 'dependencies' | 'devDependencies' | 'optionalDependencies';
type Manifest = Partial<Record<DependencyField, Record<string, string>>>;

const DEPENDENCY_FIELDS: readonly DependencyField[] = [
  'dependencies',
  'devDependencies',
  'optionalDependencies',
];

// Range operators and the `latest` tag. The `engines` field is not checked.
const isRange = (version: string): boolean => version === 'latest' || /[\^~><*]/.test(version);

export function checkPinnedVersions(packageJsonText: string): ConventionViolation[] {
  const manifest = JSON.parse(packageJsonText) as Manifest;
  return DEPENDENCY_FIELDS.flatMap((field) =>
    Object.entries(manifest[field] ?? {})
      .filter(([, version]) => isRange(version))
      .map(([name, version]) => ({
        file: 'package.json',
        message: `dependency "${name}" must be pinned to an exact version, found "${version}"`,
      })),
  );
}
