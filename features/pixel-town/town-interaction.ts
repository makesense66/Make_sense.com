import type { INTERACTIVE_ZONES, SourceRect } from "./interactive-zones"

export type BuildingId = (typeof INTERACTIVE_ZONES)[number]["id"]
export type InteractionTarget = { buildingId: BuildingId; copyIndex: number }
export type TownInteraction = {
  phase: "WALKING" | "HOVERING" | "INTERACTING" | "RECOVERING"
  target: InteractionTarget | null
}
export type InteractionEvent =
  | { type: "HOVER"; target: InteractionTarget | null }
  | { type: "CLICK"; target: InteractionTarget }
  | { type: "COMPLETE"; target: InteractionTarget }
  | { type: "RECOVER" }
export const WALKING: TownInteraction = { phase: "WALKING", target: null }
export const interactionLocked = (state: TownInteraction) =>
  state.phase === "INTERACTING" || state.phase === "RECOVERING"

export function transitionInteraction(
  state: TownInteraction,
  event: InteractionEvent
): TownInteraction {
  switch (event.type) {
    case "HOVER":
      return interactionLocked(state)
        ? state
        : { phase: event.target ? "HOVERING" : "WALKING", target: event.target }
    case "CLICK":
      return interactionLocked(state)
        ? state
        : { phase: "INTERACTING", target: event.target }
    case "COMPLETE":
      return state.phase === "INTERACTING" &&
        state.target?.buildingId === event.target.buildingId &&
        state.target.copyIndex === event.target.copyIndex
        ? { phase: "RECOVERING", target: state.target }
        : state
    case "RECOVER":
      return WALKING
  }
}

// Original-image coordinates, shared projection with the existing hit areas.
export const BUILDING_EFFECTS: Record<
  BuildingId,
  { rect: SourceRect; hint: string; durationMs: number }
> = {
  bookstore: {
    rect: { x: 174, y: 453, width: 40, height: 104 },
    hint: "点击打开书店的门",
    durationMs: 1800,
  },
  cafe: {
    rect: { x: 1200, y: 468, width: 133, height: 66 },
    hint: "点击来杯热咖啡",
    durationMs: 1800,
  },
  studio: {
    rect: { x: 1684, y: 449, width: 105, height: 80 },
    hint: "点击打开代码气泡",
    durationMs: 1800,
  },
}

// Facade landmarks, independent of click rectangles. Resolve through
// projectSourceRect once into STREET-LOCAL coordinates before drawing.
export const EFFECT_ANCHORS = {
  cafe: { x: 1380, y: 535 }, // Cup baseline by the doorway, clear of the painted coffee machine.
  studio: { x: 1727, y: 335 }, // Bubble tail above this studio's own roof/sign.
} as const

// Existing resource catalog. Scene light alpha is driven by the shared site theme.
export const NIGHT_LIGHTING_RESERVE = {
  enabled: true,
  assets: [
    ["night-moon", "/pixel-town/effects/moon.png"],
    ["night-lamp", "/pixel-town/effects/lights/street-lamp.png"],
    ["night-cone", "/pixel-town/effects/lights/light-cone.png"],
    ["night-window-small", "/pixel-town/effects/lights/window-small.png"],
    ["night-window-wide", "/pixel-town/effects/lights/window-wide.png"],
  ],
  // Future night illumination belongs to the moving strip; moon belongs to sky.
  windowAnchors: [BUILDING_EFFECTS.cafe.rect, BUILDING_EFFECTS.studio.rect],
  lampPropId: "street-lamp",
} as const
