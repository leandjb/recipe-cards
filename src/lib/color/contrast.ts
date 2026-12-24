// WCAG 2.x relative luminance and contrast ratio for hex colors.
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

const toChannels = (hex: string): [number, number, number] => {
  if (!HEX.test(hex)) {
    throw new Error(`Invalid hex color "${hex}": expected #RGB or #RRGGBB`);
  }
  const digits = hex.slice(1);
  const full =
    digits.length === 3
      ? digits
          .split('')
          .map((digit) => digit + digit)
          .join('')
      : digits;
  return [0, 2, 4].map((start) => Number.parseInt(full.slice(start, start + 2), 16)) as [
    number,
    number,
    number,
  ];
};

const linearize = (channel: number): number => {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

export function relativeLuminance(hex: string): number {
  const [red, green, blue] = toChannels(hex).map(linearize) as [number, number, number];
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (lighter + 0.05) / (darker + 0.05);
}
