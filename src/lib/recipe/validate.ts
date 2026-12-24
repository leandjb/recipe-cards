import { contentRules } from './rules/index.ts';
import type { RecipeSchema } from './schema.ts';
import type { Snapshot } from './snapshot.ts';

export interface Issue {
  readonly slug: string;
  readonly path: string;
  readonly message: string;
}

export interface ValidationContext {
  readonly slug: string;
  readonly snapshot: Snapshot;
  readonly schema: RecipeSchema;
}

const ROOT_PATH = '(root)';

const formatPath = (path: readonly PropertyKey[]): string =>
  path.length === 0 ? ROOT_PATH : path.map(String).join('.');

// Validates one parsed recipe file: first the schema (structure and references), then the
// content rules against its snapshot. The checker, the tests and the build report the same
// slug and field paths.
export function validateRecipe(raw: unknown, context: ValidationContext): Issue[] {
  const result = context.schema.safeParse(raw);
  if (!result.success) {
    return result.error.issues.map((issue) => ({
      slug: context.slug,
      path: formatPath(issue.path),
      message:
        issue.code === 'unrecognized_keys'
          ? `Unknown field(s): ${issue.keys.join(', ')}`
          : issue.message,
    }));
  }
  return contentRules.flatMap((rule) => rule(result.data, context));
}
