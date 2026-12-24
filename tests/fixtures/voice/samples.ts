// Spanish sample texts for the voice checker tests. Fixtures are exempt from the English-only rule.
export const informal = 'Si tienes horno, puedes hornearlo';
export const informalUppercase = 'SI TIENES HORNO';
export const formal = 'Si tiene horno, puede hornearlo';
export const nonColombianTerm = 'Agregue el elote desgranado';

// Each deny term of the lexicon with the Colombian replacement the checker must suggest.
export const lexiconCases: readonly {
  readonly text: string;
  readonly term: string;
  readonly suggestion: string;
}[] = [
  { text: 'Pique una calabacita.', term: 'calabacita', suggestion: 'calabacín' },
  { text: 'Agregue cacahuate tostado.', term: 'cacahuate', suggestion: 'maní' },
  { text: 'Cocine el chícharo.', term: 'chícharo', suggestion: 'arveja' },
  { text: 'Cocine el chicharo.', term: 'chicharo', suggestion: 'arveja' },
  { text: 'Corte el ejote.', term: 'ejote', suggestion: 'habichuela' },
  { text: 'Ase el elote.', term: 'elote', suggestion: 'mazorca' },
  { text: 'Ralle el betabel.', term: 'betabel', suggestion: 'remolacha' },
  { text: 'Pele el jitomate.', term: 'jitomate', suggestion: 'tomate' },
  { text: 'Hornee el camote.', term: 'camote', suggestion: 'batata' },
  { text: 'Corte el pimiento morrón.', term: 'pimiento morrón', suggestion: 'pimentón' },
  { text: 'Remoje el frijol.', term: 'frijol', suggestion: 'fríjol' },
  { text: 'Lleve un bocadillo para la tarde.', term: 'bocadillo', suggestion: 'refrigerio' },
  { text: 'Un plátano en rodajas.', term: 'plátano', suggestion: 'banano' },
];

export const plantainGreen = 'Pele el plátano verde.';
export const plantainRipe = 'Ase el plátano maduro.';
export const plantainHarton = 'Cocine el plátano hartón.';
export const bananaMeaning = 'un plátano en rodajas';
export const colombianBean = 'Remoje el fríjol toda la noche.';
export const guavaPaste = 'Sirva con bocadillo de guayaba.';

export const tropes = '¡Ups! Algo salió mal';
export const tropeMatches = ['ups', 'algo salió mal'];
export const hype = '¡Wow! Un sabor increíble.';

// 26 and 25 words, without punctuation inside the sentence.
export const sentenceOf26Words =
  'Ponga el agua en la olla y espere con calma a que hierva bien antes de agregar el arroz lavado con una pizca de sal fina.';
export const sentenceOf25Words =
  'Ponga el agua en la olla y espere con calma a que hierva bien antes de agregar el arroz lavado con una pizca de sal.';

export const cleanText =
  'Lave bien las verduras. Córtelas en trozos pequeños; así se cocinan parejo. ¿Tiene horno? Puede hornearlas 20 minutos a 180 °C. Sirva caliente.';
export const decimalQuantity = 'Agregue 1.5 tazas de agua.';
