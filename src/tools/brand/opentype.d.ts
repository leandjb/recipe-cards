// Minimal types for the parts of opentype.js that the brand tool uses. The package ships no types.
declare module 'opentype.js' {
  export interface BoundingBox {
    readonly x1: number;
    readonly y1: number;
    readonly x2: number;
    readonly y2: number;
  }

  export interface Path {
    toPathData(decimalPlaces?: number): string;
    getBoundingBox(): BoundingBox;
  }

  export interface Font {
    getPath(text: string, x: number, y: number, fontSize: number): Path;
    getAdvanceWidth(text: string, fontSize: number): number;
  }

  interface OpenType {
    parse(buffer: ArrayBuffer): Font;
  }

  const opentype: OpenType;
  export default opentype;
}
