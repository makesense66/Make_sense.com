export const THEME_TRANSITION_MS = 1000
export const NIGHT_SHADE = { color: 0x101c42, maxAlpha: 0.24, top: 0 } as const
export const themeDuration = (reducedMotion: boolean) =>
  reducedMotion ? 0 : THEME_TRANSITION_MS
// Actual glass interiors, not building or hit-area bounding boxes.
export const NIGHT_WINDOW_RECTS = [
  { id: "bookstore-left", x: 83, y: 339, width: 53, height: 50 },
  { id: "bookstore-right", x: 231, y: 339, width: 52, height: 50 },
  { id: "bookstore-display-left", x: 68, y: 469, width: 76, height: 60 },
  { id: "bookstore-display-right", x: 237, y: 469, width: 59, height: 60 },
  { id: "cafe-left", x: 1210, y: 477, width: 43, height: 47 },
  { id: "cafe-right", x: 1262, y: 477, width: 75, height: 47 },
  { id: "studio-left", x: 1689, y: 456, width: 33, height: 66 },
  { id: "studio-center", x: 1730, y: 456, width: 36, height: 66 },
  { id: "studio-right", x: 1771, y: 456, width: 26, height: 66 },
] as const
