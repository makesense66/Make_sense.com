export const TOWN_WIDTH = 1200
export const TOWN_HEIGHT = 360

// Positions refer to alpha-trimmed images, without transparent margins.
export type TownSprite = {
  id: string
  src: string
  x: number
  baseline: number
  width: number
  visibleBounds?: { x: number; y: number; width: number; height: number }
  interactionId?: "bookstore" | "cafe" | "studio"
}

export type TownManifest = {
  background: string
  road: TownSprite
  street: TownSprite & {
    sourceCrop: { x: number; y: number; width: number; height: number }
  }
  props: TownSprite[]
}
