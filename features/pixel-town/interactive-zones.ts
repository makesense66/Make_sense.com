/** Coordinates traced from the CURRENT 2172 × 724 original lianxu-street.png.
 * Facade joints: bookstore ends before the first apartment; cafe between the
 * convenience store and second apartment; studio between that apartment and cinema.
 * Use original-image coordinates so transparent trimming never shifts the zones.
 */
export type SourceRect = { x: number; y: number; width: number; height: number }
export const STREET_SOURCE_SIZE = { width: 2172, height: 724 } as const
export const INTERACTIVE_ZONES = [
  { id: "bookstore", label: "书店", x: 22, y: 246, width: 313, height: 319 },
  { id: "cafe", label: "咖啡馆", x: 1177, y: 285, width: 246, height: 279 },
  { id: "studio", label: "工作室", x: 1630, y: 318, width: 194, height: 244 },
] as const

export function projectSourceRect(
  area: SourceRect,
  street: {
    x: number
    baseline: number
    width: number
    sourceCrop: SourceRect
  }
): SourceRect {
  const scale = street.width / street.sourceCrop.width
  return {
    x: street.x + (area.x - street.sourceCrop.x) * scale,
    y:
      street.baseline -
      street.sourceCrop.height * scale +
      (area.y - street.sourceCrop.y) * scale,
    width: area.width * scale,
    height: area.height * scale,
  }
}

// Door/sign effects use this same projection in the selected street container.
export type LocalOverlaySpec = SourceRect & {
  zoneId: (typeof INTERACTIVE_ZONES)[number]["id"]
  kind: "door" | "sign"
  src: string
}
