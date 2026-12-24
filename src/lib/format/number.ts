export interface FormatWords {
  units: {
    g: { singular: string; plural: string };
    ml: { singular: string; plural: string };
  };
  connectors: {
    of: string;
    pinch: string;
    toTaste: string;
  };
}

export interface Ingredient {
  quantity?: number | undefined;
  unit: string;
  name: string;
  preparation?: string | undefined;
  household?: string | undefined;
}

export const formatNumber = (value: number): string =>
  new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 }).format(value);

export const formatCount = (value: number): string => {
  const whole = Math.floor(value);
  const fraction = Number((value - whole).toFixed(2));
  const fractionWord =
    fraction === 0.25 ? '\u00bc' : fraction === 0.5 ? '\u00bd' : fraction === 0.75 ? '\u00be' : '';

  if (!fractionWord) {
    return formatNumber(value);
  }

  return `${whole > 0 ? `${String(whole)} ` : ''}${fractionWord}`;
};

const capitalize = (value: string): string =>
  value.length === 0 ? value : `${(value[0] ?? '').toLocaleUpperCase('es-CO')}${value.slice(1)}`;

export const formatIngredient = (ingredient: Ingredient, words: FormatWords): string => {
  if (ingredient.unit === 'pinch') {
    return `${capitalize(ingredient.name)}: ${words.connectors.pinch}`;
  }

  if (ingredient.unit === 'to-taste') {
    const preparation = ingredient.preparation ? `, ${ingredient.preparation}` : '';
    return `${capitalize(ingredient.name)}: ${words.connectors.toTaste}${preparation}`;
  }

  if (ingredient.unit === 'unit') {
    const preparation = ingredient.preparation ? `, ${ingredient.preparation}` : '';
    return `${formatCount(ingredient.quantity ?? 0)} ${ingredient.name}${preparation}`;
  }

  const quantity = formatNumber(ingredient.quantity ?? 0);
  const metricUnit = ingredient.unit === 'g' ? 'g' : 'ml';
  const unit =
    ingredient.quantity === 1 ? words.units[metricUnit].singular : words.units[metricUnit].plural;
  const preparation = ingredient.preparation ? `, ${ingredient.preparation}` : '';
  const household = ingredient.household ? ` (${ingredient.household})` : '';

  return `${quantity} ${unit} ${words.connectors.of} ${ingredient.name}${preparation}${household}`;
};
