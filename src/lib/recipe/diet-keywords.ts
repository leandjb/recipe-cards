import type { DietId } from '../domain/diets.ts';

// Ingredient keywords that contradict a diet label, with the exceptions that state an allowed
// alternative. Exceptions are removed from the ingredient name before keywords are matched.
// Matching is case-insensitive, accent-sensitive and whole-word. Accented letters are
// escapes so this file stays ASCII: \u00e1 a, \u00e9 e, \u00ed i, \u00f3 o, \u00fa u, \u00f1 n.
export interface DietKeywords {
  readonly diet: DietId;
  readonly keywords: readonly string[];
  readonly exceptions: readonly string[];
}

export const dietKeywords: readonly DietKeywords[] = Object.freeze([
  {
    diet: 'gluten-free',
    keywords: [
      'trigo',
      'harinas?',
      'pan(?:es)?',
      'pasta',
      'pastas',
      'fideos?',
      'espaguetis?',
      'macarrones',
      'tallarines',
      'cusc\u00fas',
      'cuscus',
      'cebada',
      'centeno',
      'galletas?',
      'salsa de soya',
      'salsa de soja',
      'avena',
      'cervezas?',
    ],
    exceptions: [
      '.*sin gluten.*',
      'harinas? de (?:ma\u00edz|arroz|almendras?|coco|garbanzos?|yuca|pl\u00e1tano)',
      'pasta de (?:tomate|man\u00ed|ajo|aj\u00edes?|ajonjol\u00ed)',
      'pan de yuca',
      'calabaza espagueti',
    ],
  },
  {
    diet: 'dairy-free',
    keywords: [
      'leches?',
      'quesos?',
      'yogur(?:t|es|ts)?',
      'cremas?',
      'mantequilla',
      'suero de leche',
      'suero coste\u00f1o',
      'kumis',
      'arequipe',
      'k\u00e9fir',
      'kefir',
      'cuajada',
      'reques\u00f3n',
    ],
    exceptions: [
      'leches? de (?:almendras?|coco|soya|soja|avena|arroz|mara\u00f1\u00f3n)',
      'leches? vegetal(?:es)?',
      '(?:mantequilla|crema) de (?:man\u00ed|almendras?|mara\u00f1\u00f3n|nueces|coco)',
    ],
  },
  {
    diet: 'vegetarian',
    keywords: [
      'pollo',
      'pechugas?',
      'carnes?',
      'res',
      'cerdo',
      'tocino',
      'tocineta',
      'jam\u00f3n',
      'salchichas?',
      'chorizos?',
      'pavo',
      'pescados?',
      'at\u00fan',
      'salm\u00f3n',
      'tilapia',
      'sardinas?',
      'anchoas?',
      'camar(?:\u00f3n|ones)',
      'langostinos?',
      'mariscos?',
      'calamar(?:es)?',
      'bacalao',
      'trucha',
      'caldo de (?:pollo|res|carne|pescado|cerdo)',
      'gelatina sin sabor',
      'salsa inglesa',
      'salsa worcestershire',
    ],
    exceptions: ['carne de (?:soya|soja)'],
  },
]);
