import type { Recipe } from '../schema.ts';
import type { Snapshot } from '../snapshot.ts';
import type { Issue } from '../validate.ts';

export interface RuleContext {
  readonly slug: string;
  readonly snapshot: Snapshot;
}

// A content rule inspects one parsed recipe and its snapshot, and returns its issues.
export type ContentRule = (recipe: Recipe, context: RuleContext) => Issue[];
