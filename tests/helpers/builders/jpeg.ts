// Builds minimal JPEG byte streams: SOI, optional APPn segments, one SOF segment, SOS and EOI.
export interface JpegSpec {
  readonly sof?: number;
  readonly width?: number;
  readonly height?: number;
  readonly appMarkers?: readonly number[];
}

const segment = (marker: number, payload: readonly number[]): number[] => {
  const length = payload.length + 2;
  return [0xff, marker, length >> 8, length & 0xff, ...payload];
};

export function buildJpeg({
  sof = 0xc0,
  width = 600,
  height = 315,
  appMarkers = [0xe0],
}: JpegSpec = {}): Uint8Array {
  const frame = [8, height >> 8, height & 0xff, width >> 8, width & 0xff, 1, 1, 0x11, 0];
  return Uint8Array.from([
    0xff,
    0xd8,
    ...appMarkers.flatMap((marker) => segment(marker, [0x4a, 0x46, 0x49, 0x46, 0])),
    ...segment(sof, frame),
    ...segment(0xda, [1, 1, 0, 0, 0x3f, 0]),
    0x12,
    0x34,
    0xff,
    0xd9,
  ]);
}
