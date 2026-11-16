// Logical pixels / second. Phase-one street width, scale, baseline and zones stay unchanged.
export const TOWN_MOTION = {
  streetSpeed: 46,
  parallaxRatio: 0.2,
  maxDeltaMs: 250, // Ignore long suspension stalls; ordinary refresh rates use exact delta time.
  playerX: 600,
  playerFeetY: 346,
  playerScale: 0.41, // ~84px visible height, with the same fixed foot baseline.
  frameWidth: 128,
  frameHeight: 224,
  walkTexture: "/pixel-town/characters/player-walk.png",
  frameCount: 6,
  frameRate: 9,
  // Original gait: compensate its one-pixel foot-edge variation without rescaling poses.
  walkingFeet: [215, 215, 214, 214, 215, 215],
  idleFeet: 215,
} as const
