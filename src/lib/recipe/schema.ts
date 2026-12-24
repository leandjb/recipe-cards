import type { z as Zod, ZodType } from 'zod';
import { cookingMethods } from '../domain/cooking-methods.ts';
import { diets } from '../domain/diets.ts';
import { flavors, isBasicTaste } from '../domain/flavors.ts';
import { mealTypes } from '../domain/meal-types.ts';
import { noteTypes } from '../domain/note-types.ts';
import { units } from '../domain/units.ts';

type Z = typeof Zod;

const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const SPANISH_WIKIPEDIA = /^https:\/\/es\.wikipedia\.org\/wiki\/.+/u;
const MEDLINEPLUS_RECIPE = /^https:\/\/medlineplus\.gov\/spanish\/recetas\/[a-z0-9-]+\/$/u;
const MAX_TEXT = 300;

const idsOf = <T extends { readonly id: string }>(catalog: readonly T[]) =>
  catalog.map((entry) => entry.id) as unknown as readonly [T['id'], ...T['id'][]];

const duplicatesOf = (values: readonly string[]): string[] => [
  ...new Set(values.filter((value, index) => values.indexOf(value) !== index)),
];

// Quantity rules per unit, from the recipe-schema spec.
const isMetricQuantity = (quantity: number): boolean =>
  (Number.isInteger(quantity) && quantity >= 1 && quantity <= 1000) ||
  (quantity > 0 && quantity < 10 && Number.isInteger(quantity * 2));
const isUnitQuantity = (quantity: number): boolean =>
  quantity > 0 && Number.isInteger(quantity * 4);

// Builds the recipe schema. Zod and the photo file schema are injected, so this module never
// imports Astro: the content collection passes image(), the checker and tests a string schema.
export function createRecipeSchema<P extends ZodType>(z: Z, photoFile: P) {
  const catalogId = <T extends string>(ids: readonly [T, ...T[]], label: string) =>
    z.enum(ids, { error: (issue) => `Unknown ${label} "${String(issue.input)}"` });

  const uniqueList = <T extends ZodType>(item: T, minimum: number) =>
    z
      .array(item)
      .min(minimum)
      .superRefine((values, ctx) => {
        for (const duplicate of duplicatesOf(values as string[])) {
          ctx.addIssue({ code: 'custom', message: `Repeated id "${duplicate}"` });
        }
      });

  const text = (max: number) => z.string().trim().min(1).max(max);
  const note = z.strictObject({
    type: catalogId(idsOf(noteTypes), 'note type'),
    text: text(MAX_TEXT),
  });
  const minutes = (max: number) => z.int().min(1).max(max);

  const ingredient = z
    .strictObject({
      id: z.string().regex(KEBAB_CASE, 'Ingredient id must be kebab-case ASCII'),
      quantity: z.number().optional(),
      unit: catalogId(idsOf(units), 'unit'),
      name: text(120),
      preparation: text(120).optional(),
      household: text(120).optional(),
    })
    .superRefine((item, ctx) => {
      const quantityIssue = (message: string): void => {
        ctx.addIssue({ code: 'custom', path: ['quantity'], message });
      };
      if (item.unit === 'g' || item.unit === 'ml') {
        if (item.quantity === undefined || !isMetricQuantity(item.quantity)) {
          quantityIssue('Use an integer from 1 to 1000, or a multiple of 0.5 below 10');
        }
        if (item.household === undefined) {
          ctx.addIssue({
            code: 'custom',
            path: ['household'],
            message: `A quantity in ${item.unit} needs a household measure`,
          });
        }
      } else if (item.unit === 'unit') {
        if (item.quantity === undefined || !isUnitQuantity(item.quantity)) {
          quantityIssue('Use a multiple of 0.25 greater than 0');
        }
      } else if (item.quantity !== undefined) {
        quantityIssue(`A ${item.unit} ingredient takes no quantity`);
      }
    });

  const method = catalogId(idsOf(cookingMethods), 'cooking method');

  return z
    .strictObject({
      title: text(80).min(3),
      summary: text(200),
      photo: z.strictObject({
        file: photoFile,
        alt: text(150).min(10),
        source: z.url({ protocol: /^https$/u }),
        credit: text(120),
      }),
      difficulty: z.int().min(1).max(5),
      flavors: uniqueList(catalogId(idsOf(flavors), 'flavor'), 1).refine(
        (values) => values.length === 0 || values.some((value) => isBasicTaste(value)),
        'Include at least one basic taste: sweet, salty, sour, bitter or umami',
      ),
      times: z
        .strictObject({
          prepMinutes: z.int().min(0).max(600),
          cookMinutes: z.int().min(0).max(600),
        })
        .refine(
          ({ prepMinutes, cookMinutes }) => prepMinutes + cookMinutes > 0,
          'The total time must be greater than 0',
        ),
      methods: uniqueList(method, 1),
      alternatives: z
        .array(
          z.strictObject({
            replaces: method,
            method,
            minutes: minutes(600).optional(),
            text: text(MAX_TEXT),
          }),
        )
        .optional(),
      mealTypes: uniqueList(catalogId(idsOf(mealTypes), 'meal type'), 1),
      diets: uniqueList(catalogId(idsOf(diets), 'diet'), 0),
      origin: z
        .strictObject({
          country: text(80),
          region: text(80),
          city: text(80).optional(),
          wikipedia: z.string().regex(SPANISH_WIKIPEDIA, 'Use a Spanish Wikipedia article URL'),
        })
        .optional(),
      ingredients: z.array(ingredient).min(1),
      steps: z
        .array(
          z.strictObject({
            text: text(MAX_TEXT),
            minutes: minutes(240).optional(),
            uses: z.array(z.string()).optional(),
            note: note.optional(),
          }),
        )
        .min(1),
      notes: z.array(note).optional(),
      source: z.strictObject({
        publisher: z.literal('MedlinePlus'),
        author: text(120),
        url: z
          .string()
          .regex(MEDLINEPLUS_RECIPE, 'Use a page URL under medlineplus.gov/spanish/recetas/'),
        // YAML loaders may parse an unquoted date into a Date, so both forms are accepted.
        retrievedAt: z.preprocess(
          (value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value),
          z.iso.date(),
        ),
      }),
    })
    .superRefine(
      (recipe, ctx) => {
        const ingredientIds = recipe.ingredients.map((item) => item.id);
        const duplicates = new Set(duplicatesOf(ingredientIds));
        const seen = new Set<string>();
        recipe.ingredients.forEach(({ id }, index) => {
          if (duplicates.has(id) && seen.has(id)) {
            ctx.addIssue({
              code: 'custom',
              path: ['ingredients', index, 'id'],
              message: `Repeated ingredient id "${id}"`,
            });
          }
          seen.add(id);
        });

        const used = new Set<string>();
        recipe.steps.forEach((step, index) => {
          for (const id of step.uses ?? []) {
            used.add(id);
            if (!seen.has(id)) {
              ctx.addIssue({
                code: 'custom',
                path: ['steps', index, 'uses'],
                message: `Unknown ingredient "${id}"`,
              });
            }
          }
        });
        recipe.ingredients.forEach(({ id }, index) => {
          if (!used.has(id)) {
            ctx.addIssue({
              code: 'custom',
              path: ['ingredients', index, 'id'],
              message: `No step uses ingredient "${id}"`,
            });
          }
        });

        const methods = new Set<string>(recipe.methods);
        recipe.alternatives?.forEach((alternative, index) => {
          if (!methods.has(alternative.replaces)) {
            ctx.addIssue({
              code: 'custom',
              path: ['alternatives', index, 'replaces'],
              message: `"${alternative.replaces}" is not one of the recipe methods`,
            });
          }
          if (methods.has(alternative.method)) {
            ctx.addIssue({
              code: 'custom',
              path: ['alternatives', index, 'method'],
              message: `"${alternative.method}" is already one of the recipe methods`,
            });
          }
        });
      },
      // Cross-field checks run only on structurally valid fields, so one bad value does not
      // cascade into reference errors.
      { when: (payload) => payload.issues.length === 0 },
    );
}

export type RecipeSchema = ReturnType<typeof createRecipeSchema>;
export type Recipe = Zod.output<RecipeSchema>;
