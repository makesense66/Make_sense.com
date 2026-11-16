"use client"

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import type { Game } from "phaser"

import { INTERACTIVE_ZONES, projectSourceRect } from "./interactive-zones"
import styles from "./pixel-town.module.css"
import { loadPhaser, townAsset } from "./load-town-resources"
import {
  NIGHT_SHADE,
  NIGHT_WINDOW_RECTS,
  themeDuration,
} from "./town-environment"
import {
  BUILDING_EFFECTS,
  EFFECT_ANCHORS,
  interactionLocked,
  NIGHT_LIGHTING_RESERVE,
  transitionInteraction,
  WALKING,
  type InteractionEvent,
  type InteractionTarget,
  type TownInteraction,
} from "./town-interaction"
import { TOWN_MOTION } from "./town-motion"
import {
  TOWN_HEIGHT,
  TOWN_WIDTH,
  type TownManifest,
  type TownSprite,
} from "./town-types"
import { useTownTheme } from "./use-town-theme"
import type { ResolvedTheme } from "./use-town-theme"

const effectAnchorFor = (
  id: keyof typeof EFFECT_ANCHORS,
  street: TownManifest["street"]
) => projectSourceRect({ ...EFFECT_ANCHORS[id], width: 0, height: 0 }, street)

export default function PixelTown({
  manifest,
  issue,
}: {
  manifest: TownManifest | null
  issue: string | null
}) {
  const { ready: themeReady, resolvedTheme, reducedMotion } = useTownTheme()
  const themeRef = useRef({ resolvedTheme, reducedMotion })
  const applySceneTheme = useRef<
    ((theme: ResolvedTheme, reduced: boolean) => void) | null
  >(null)
  const gameGeneration = useRef(0)
  const sceneGeometry = useMemo(
    () => ({
      copyCount: manifest
        ? Math.ceil(TOWN_WIDTH / manifest.street.width) + 1
        : 0,
      zoneRects: manifest
        ? INTERACTIVE_ZONES.map((zone) =>
            projectSourceRect(zone, manifest.street)
          )
        : [],
    }),
    [manifest]
  )
  useLayoutEffect(() => {
    themeRef.current = { resolvedTheme, reducedMotion }
    applySceneTheme.current?.(resolvedTheme, reducedMotion)
  }, [resolvedTheme, reducedMotion])
  const viewport = useRef<HTMLDivElement>(null)
  const visibleRange = useRef({ left: 0, right: TOWN_WIDTH })
  const host = useRef<HTMLDivElement>(null)
  const loadMetrics = useRef<Record<string, number>>({})
  const markLoad = useCallback((name: string) => {
    if (name === "mounted") loadMetrics.current = {}
    loadMetrics.current[name] = performance.now()
    if (host.current) {
      host.current.dataset.loadTimings = JSON.stringify(loadMetrics.current)
      if (name === "firstFrame" || name === "optionalReady")
        host.current.dataset[
          name === "firstFrame" ? "loadResources" : "backgroundResources"
        ] = JSON.stringify(
          performance.getEntriesByType("resource").map((entry) => {
            const item = entry as PerformanceResourceTiming
            return {
              path: new URL(item.name).pathname,
              start: item.startTime,
              duration: item.duration,
              transfer: item.transferSize,
              encoded: item.encodedBodySize,
            }
          })
        )
    }
  }, [])
  useLayoutEffect(() => {
    markLoad("mounted")
  }, [markLoad])
  useLayoutEffect(() => {
    let active = true
    markLoad("importStarted")
    void loadPhaser()
      .then(() => {
        if (active) markLoad("importReady")
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [markLoad])
  const copyLayers = useRef<(HTMLDivElement | null)[]>([])
  const pauseReasons = useRef(new Set<string>())
  const interactionRef = useRef<TownInteraction>(WALKING)
  const [interaction, setInteraction] = useState<TownInteraction>(WALKING)
  const startInteraction = useRef<((target: InteractionTarget) => void) | null>(
    null
  )
  const send = useCallback((event: InteractionEvent) => {
    const next = transitionInteraction(interactionRef.current, event)
    interactionRef.current = next // Synchronous lock, including rapid clicks before React renders.
    setInteraction(next)
    return next
  }, [])
  const syncHover = useCallback(() => {
    const reason = Array.from(pauseReasons.current).at(-1)
    const parts = reason?.split(":")
    const zone = INTERACTIVE_ZONES.find((item) => item.id === parts?.at(-1))
    send({
      type: "HOVER",
      target: zone
        ? {
            buildingId: zone.id,
            copyIndex: Number(parts?.at(-2)),
          }
        : null,
    })
  }, [send])
  const [status, setStatus] = useState<string | null>(
    manifest ? "正在加载小镇素材…" : issue
  )
  const [canvasBox, setCanvasBox] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
  })
  const { copyCount, zoneRects } = sceneGeometry

  useEffect(() => {
    if (!manifest || !host.current || !themeReady) return
    const diagnosticHost = host.current
    diagnosticHost.dataset.effectBuilding = ""
    diagnosticHost.dataset.effectCopy = ""
    diagnosticHost.dataset.effectStage = ""
    diagnosticHost.dataset.effectAnchorLocal = ""
    let disposed = false
    let game: Game | undefined
    let observer: ResizeObserver | undefined
    let frame = 0
    let removeScaleListener: (() => void) | undefined
    let stopClickAnimation: (() => void) | undefined
    let stopSceneTheme: (() => void) | undefined
    let stopVisibility: (() => void) | undefined
    let cancelOptionalLoad: (() => void) | undefined
    const activePauseReasons = pauseReasons.current
    activePauseReasons.clear()
    send({ type: "RECOVER" })
    setStatus("正在加载小镇素材…")
    // Phaser accesses window at import time; keep it entirely on the client.
    void loadPhaser()
      .then(({ default: Phaser }) => {
        if (disposed || !host.current) return
        const initialTheme = themeRef.current.resolvedTheme
        class TownScene extends Phaser.Scene {
          private failed = false
          private frameShown = false
          private environmentLoad?: Promise<boolean>
          private environmentRequest = 0
          private environmentReady(theme: ResolvedTheme) {
            return (
              this.textures.exists(
                theme === "dark" ? "town-background-night" : "town-background"
              ) &&
              (theme !== "dark" || this.textures.exists("night-moon"))
            )
          }
          private prepareEnvironment(): Promise<boolean> {
            if (disposed) return Promise.resolve(false)
            if (this.environmentReady("light") && this.environmentReady("dark"))
              return Promise.resolve(true)
            if (this.environmentLoad) return this.environmentLoad
            markLoad("optionalStarted")
            this.environmentLoad = new Promise((resolve) => {
              for (const [key, url] of [
                ["town-background", manifest!.background],
                ["town-background-night", "/pixel-town/backgrounds/night.png"],
                ["night-moon", "/pixel-town/effects/moon.png"],
              ]) {
                if (!this.textures.exists(key))
                  this.load.image(key, townAsset(url))
              }
              this.load.once(Phaser.Loader.Events.COMPLETE, () => {
                if (disposed) {
                  resolve(false)
                  return
                }
                this.environmentLoad = undefined
                const ready =
                  this.environmentReady("light") &&
                  this.environmentReady("dark")
                if (ready) {
                  const day = this.textures
                    .get("town-background")
                    .getSourceImage()
                  const night = this.textures
                    .get("town-background-night")
                    .getSourceImage()
                  if (
                    day.width !== night.width ||
                    day.height !== night.height
                  ) {
                    diagnosticHost.dataset.optionalLoadError =
                      "background-dimensions"
                    resolve(false)
                    return
                  }
                  if (initialTheme === "dark")
                    this.background
                      .setTexture("town-background")
                      .setTileScale(this.backgroundScale)
                  if (initialTheme === "light")
                    this.nightBackground
                      .setTexture("town-background-night")
                      .setTileScale(this.backgroundScale)
                  this.moon.setTexture("night-moon").setVisible(true)
                  markLoad("optionalReady")
                }
                resolve(ready)
              })
              this.load.start()
            })
            return this.environmentLoad
          }
          private copies: Phaser.GameObjects.Container[] = []
          private player!: Phaser.GameObjects.Sprite
          private background!: Phaser.GameObjects.TileSprite
          private nightBackground!: Phaser.GameObjects.TileSprite
          private moon!: Phaser.GameObjects.Image
          private environmentShade!: Phaser.GameObjects.Rectangle
          private nightLayers: Phaser.GameObjects.Container[] = []
          private themeBlend = { mix: 0 }
          private themeTween?: Phaser.Tweens.Tween
          private road!: Phaser.GameObjects.TileSprite
          private backgroundScale = 1
          private roadScale = 1
          private distance = 0
          private wasPaused = false
          private nextDiagnostic = 0
          private clickEffect?: Phaser.GameObjects.Container
          private clickTween?: Phaser.Tweens.Tween
          private paintEnvironment() {
            const mix = this.themeBlend.mix
            // Keep an opaque day base to prevent a mid-crossfade brightness dip.
            this.nightBackground.setAlpha(mix)
            this.moon.setAlpha(mix)
            this.environmentShade.setAlpha(NIGHT_SHADE.maxAlpha * mix)
            this.nightLayers.forEach((layer) => layer.setAlpha(mix))
            diagnosticHost.dataset.nightMix = mix.toFixed(4)
            diagnosticHost.dataset.moonAlpha = this.moon.alpha.toFixed(4)
            diagnosticHost.dataset.shadeAlpha =
              this.environmentShade.alpha.toFixed(4)
            diagnosticHost.dataset.lightAlpha = mix.toFixed(4)
            diagnosticHost.dataset.nightLighting = mix > 0 ? "active" : "off"
          }
          private applyEnvironment(
            theme: ResolvedTheme,
            reduced: boolean,
            immediate = false
          ) {
            const request = ++this.environmentRequest
            if (!this.environmentReady(theme)) {
              diagnosticHost.dataset.themeRequested = theme
              void this.prepareEnvironment().then((ready) => {
                if (!disposed && ready && request === this.environmentRequest) {
                  this.applyEnvironment(
                    themeRef.current.resolvedTheme,
                    themeRef.current.reducedMotion,
                    !this.frameShown
                  )
                }
              })
              return
            }
            this.themeTween?.stop()
            this.themeTween = undefined
            const mix = theme === "dark" ? 1 : 0
            diagnosticHost.dataset.themeTarget = theme
            diagnosticHost.dataset.reducedMotion = String(reduced)
            const duration =
              immediate || !this.frameShown ? 0 : themeDuration(reduced)
            if (!duration || Math.abs(this.themeBlend.mix - mix) < 0.0001) {
              this.themeBlend.mix = mix
              this.paintEnvironment()
              diagnosticHost.dataset.themeTransitioning = "false"
              return
            }
            diagnosticHost.dataset.themeTransitioning = "true"
            this.themeTween = this.tweens.add({
              targets: this.themeBlend,
              mix,
              duration,
              ease: "Sine.easeInOut",
              onUpdate: () => this.paintEnvironment(),
              onComplete: () => {
                this.paintEnvironment()
                diagnosticHost.dataset.themeTransitioning = "false"
                this.themeTween = undefined
              },
            })
          }
          private pausePlayer(paused: boolean) {
            if (paused === this.wasPaused) return
            this.wasPaused = paused
            if (paused) {
              this.player.anims.stop()
              this.player
                .setTexture("player-idle")
                .setOrigin(0.5, TOWN_MOTION.idleFeet / TOWN_MOTION.frameHeight)
            } else {
              this.player
                .setTexture("player-walk", 0)
                .setOrigin(
                  0.5,
                  TOWN_MOTION.walkingFeet[0] / TOWN_MOTION.frameHeight
                )
                .play("town-walk")
            }
            if (host.current) {
              host.current.dataset.paused = String(paused)
              host.current.dataset.distance = this.distance.toFixed(3)
              host.current.dataset.playerFrame = String(this.player.frame.name)
            }
          }
          preload() {
            markLoad("preloadStarted")
            this.load.once(Phaser.Loader.Events.COMPLETE, () =>
              markLoad("assetsReady")
            )
            this.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, () => {
              if (!this.frameShown) {
                this.failed = true
                if (!disposed) setStatus("小镇暂时无法互动，请稍后刷新重试。")
              } else diagnosticHost.dataset.optionalLoadError = "true"
            })
            this.load.image(
              initialTheme === "dark"
                ? "town-background-night"
                : "town-background",
              townAsset(
                initialTheme === "dark"
                  ? "/pixel-town/backgrounds/night.png"
                  : manifest!.background
              )
            )
            if (initialTheme === "dark")
              this.load.image(
                "night-moon",
                townAsset("/pixel-town/effects/moon.png")
              )
            this.load.spritesheet(
              "player-walk",
              townAsset(TOWN_MOTION.walkTexture),
              {
                frameWidth: TOWN_MOTION.frameWidth,
                frameHeight: TOWN_MOTION.frameHeight,
              }
            )
            // Keep these small, immediately interactive textures in the first batch.
            this.load.image(
              "player-idle",
              townAsset("/pixel-town/characters/player-idle.png")
            )
            this.load.spritesheet(
              "bookstore-door-matched",
              townAsset(
                "/pixel-town/effects/matched/bookstore-door-interior-v1.png"
              ),
              { frameWidth: 40, frameHeight: 104 }
            )
            for (const item of [
              manifest!.road,
              manifest!.street,
              ...manifest!.props,
            ]) {
              this.load.image(item.id, townAsset(item.src))
            }
          }
          create() {
            if (this.failed) return
            markLoad("createStarted")
            const initialBackground =
              initialTheme === "dark"
                ? "town-background-night"
                : "town-background"
            const backgroundSource = this.textures
              .get(initialBackground)
              .getSourceImage()
            this.backgroundScale = Math.max(
              TOWN_WIDTH / backgroundSource.width,
              TOWN_HEIGHT / backgroundSource.height
            )
            this.background = this.add
              .tileSprite(0, 0, TOWN_WIDTH, TOWN_HEIGHT, initialBackground)
              .setOrigin(0, 0)
              .setTileScale(this.backgroundScale)
              .setDepth(0)
            this.background.tilePositionY =
              (backgroundSource.height - TOWN_HEIGHT / this.backgroundScale) / 2
            this.nightBackground = this.add
              .tileSprite(0, 0, TOWN_WIDTH, TOWN_HEIGHT, initialBackground)
              .setOrigin(0, 0)
              .setTileScale(this.backgroundScale)
              .setDepth(1)
              .setAlpha(0)
            this.nightBackground.tilePositionY = this.background.tilePositionY
            this.moon = this.add
              .image(
                850,
                48,
                this.textures.exists("night-moon") ? "night-moon" : "__WHITE"
              )
              .setVisible(this.textures.exists("night-moon"))
              .setScale(0.32)
              .setDepth(51)
              .setAlpha(0)
            const place = (item: TownSprite, depth: number) => {
              const image = this.add
                .image(item.x, item.baseline, item.id)
                .setOrigin(0, 1)
              const bounds = item.visibleBounds ?? {
                x: 0,
                y: 0,
                width: image.width,
                height: image.height,
              }
              const scale = item.width / bounds.width
              image.setScale(scale).setDepth(depth).setName(item.id)
              image.setPosition(
                item.x - bounds.x * scale,
                item.baseline +
                  (image.height - bounds.y - bounds.height) * scale
              )
              return image
            }
            const roadSource = this.textures
              .get(manifest!.road.id)
              .getSourceImage()
            this.roadScale = manifest!.road.width / roadSource.width
            const roadHeight = roadSource.height * this.roadScale
            this.road = this.add
              .tileSprite(
                0,
                manifest!.road.baseline - roadHeight,
                TOWN_WIDTH,
                roadHeight,
                manifest!.road.id
              )
              .setOrigin(0, 0)
              .setTileScale(this.roadScale)
              .setDepth(10)
            this.road.tilePositionX = -manifest!.road.x / this.roadScale
            // One street texture, a fixed pool of strip instances. Each strip owns its
            // decorations and its matching HTML hit-layer copy. No legacy buildings.
            const orderedProps = [...manifest!.props].sort(
              (a, b) => a.baseline - b.baseline
            )
            for (let index = 0; index < copyCount; index++) {
              const strip = this.add
                .container(index * manifest!.street.width, 0)
                .setDepth(20)
              strip.add(place(manifest!.street, 0))
              for (const prop of orderedProps) strip.add(place(prop, 1))
              const lighting = this.add
                .container(0, 0)
                .setName("night-lights")
                .setAlpha(0)
              const glow = this.add.graphics()
              for (const source of NIGHT_WINDOW_RECTS) {
                const glass = projectSourceRect(source, manifest!.street)
                glow
                  .fillStyle(0xffc264, 0.42)
                  .fillRect(glass.x, glass.y, glass.width, glass.height)
                glow
                  .fillStyle(0xffe2aa, 0.18)
                  .fillRect(
                    glass.x + 2,
                    glass.y + 2,
                    Math.max(1, glass.width - 4),
                    Math.max(1, glass.height - 4)
                  )
              }
              const lamp = manifest!.props.find(
                (prop) => prop.id === NIGHT_LIGHTING_RESERVE.lampPropId
              )
              if (lamp) {
                const image = this.textures.get(lamp.id).getSourceImage()
                const bounds = lamp.visibleBounds ?? {
                  x: 0,
                  y: 0,
                  width: image.width,
                  height: image.height,
                }
                const scale = lamp.width / bounds.width
                const x = lamp.x + (20 - bounds.x) * scale
                const y =
                  lamp.baseline + (52 - bounds.y - bounds.height) * scale
                const w = 62 * scale,
                  h = 62 * scale
                glow
                  .fillStyle(0xffd58a, 0.08)
                  .fillRect(x - 3, y - 3, w + 6, h + 6)
                glow.fillStyle(0xffd58a, 0.65).fillRect(x, y, w, h)
                glow
                  .fillStyle(0xfff2c5, 0.4)
                  .fillRect(
                    x + 2,
                    y + 2,
                    Math.max(1, w - 4),
                    Math.max(1, h - 4)
                  )
                glow.fillStyle(0xffd58a, 0.05).fillRect(x - 4, y + h, w + 8, 8)
              }
              lighting.add(glow)
              strip.add(lighting)
              this.nightLayers.push(lighting)
              this.copies.push(strip)
            }
            this.anims.create({
              key: "town-walk",
              frames: this.anims.generateFrameNumbers("player-walk", {
                start: 0,
                end: TOWN_MOTION.frameCount - 1,
              }),
              frameRate: TOWN_MOTION.frameRate,
              repeat: -1,
            })
            this.player = this.add
              .sprite(
                TOWN_MOTION.playerX,
                TOWN_MOTION.playerFeetY,
                "player-walk"
              )
              .setScale(TOWN_MOTION.playerScale)
              .setOrigin(
                0.5,
                TOWN_MOTION.walkingFeet[0] / TOWN_MOTION.frameHeight
              )
              .setFlipX(false)
              .setDepth(40)
            this.player.on(
              Phaser.Animations.Events.ANIMATION_UPDATE,
              (
                _animation: Phaser.Animations.Animation,
                animationFrame: Phaser.Animations.AnimationFrame
              ) => {
                const foot =
                  TOWN_MOTION.walkingFeet[
                    Number(animationFrame.textureFrame)
                  ] ?? TOWN_MOTION.walkingFeet[0]
                this.player.setOrigin(0.5, foot / TOWN_MOTION.frameHeight)
              }
            )
            this.player.play("town-walk")
            this.environmentShade = this.add
              .rectangle(
                0,
                NIGHT_SHADE.top,
                TOWN_WIDTH,
                TOWN_HEIGHT - NIGHT_SHADE.top,
                NIGHT_SHADE.color
              )
              .setOrigin(0)
              .setDepth(50)
              .setAlpha(0)
            diagnosticHost.dataset.nightLightCount = String(
              this.nightLayers.length * (NIGHT_WINDOW_RECTS.length + 1)
            )
            applySceneTheme.current = (theme, reduced) =>
              this.applyEnvironment(theme, reduced)
            this.applyEnvironment(
              initialTheme,
              themeRef.current.reducedMotion,
              true
            )
            if (themeRef.current.resolvedTheme !== initialTheme) {
              this.applyEnvironment(
                themeRef.current.resolvedTheme,
                themeRef.current.reducedMotion,
                true
              )
            }
            stopSceneTheme = () => {
              applySceneTheme.current = null
              this.themeTween?.stop()
              this.themeTween = undefined
            }
            startInteraction.current = (target) => {
              if (disposed || interactionLocked(interactionRef.current)) return
              const strip = this.copies[target.copyIndex]
              const zone = INTERACTIVE_ZONES.find(
                (item) => item.id === target.buildingId
              )
              if (!strip || !zone) return
              send({ type: "CLICK", target })
              this.pausePlayer(true) // Freeze immediately, not on the following update.
              const rect = projectSourceRect(
                BUILDING_EFFECTS[target.buildingId].rect,
                manifest!.street
              )
              const layer = this.add
                .container(0, 0)
                .setName(`interaction:${target.buildingId}`)
              strip.add(layer)
              this.clickEffect = layer
              let render: (progress: number) => void
              if (target.buildingId === "bookstore") {
                const door = this.add
                  .sprite(rect.x, rect.y, "bookstore-door-matched", 0)
                  .setOrigin(0)
                  .setDisplaySize(rect.width, rect.height)
                layer.add(door)
                render = (progress) => {
                  const frame =
                    progress < 0.25
                      ? Math.min(3, Math.floor(progress / 0.0625))
                      : progress < 0.65
                        ? 3
                        : Math.max(
                            0,
                            3 - Math.floor((progress - 0.65) / 0.0875)
                          )
                  door.setFrame(frame)
                  diagnosticHost.dataset.doorFrame = String(frame)
                }
              } else if (target.buildingId === "cafe") {
                const effectAnchor = effectAnchorFor("cafe", manifest!.street)
                const baseX = Math.round(effectAnchor.x),
                  baseY = Math.round(effectAnchor.y)
                const cup = this.add.graphics().setPosition(baseX, baseY)
                // Pixel rectangles only: no sign texture, scaled window or blurred glow.
                cup
                  .fillStyle(0x654736)
                  .fillRect(-11, -1, 26, 2)
                  .fillRect(-9, -16, 18, 15)
                  .fillRect(9, -13, 5, 10)
                cup
                  .fillStyle(0xffeed1)
                  .fillRect(-7, -14, 14, 11)
                  .fillRect(9, -11, 3, 6)
                cup
                  .fillStyle(0x654736)
                  .fillRect(9, -10, 1, 4)
                  .fillRect(-6, -15, 12, 3)
                cup.fillStyle(0xfffae7).fillRect(-7, -17, 14, 2)
                cup.fillStyle(0xcb9466).fillRect(-6, -5, 12, 2)
                const steam = this.add.graphics()
                layer.add([cup, steam])
                diagnosticHost.dataset.effectAnchorLocal = `${baseX},${baseY}`
                render = (progress) => {
                  const opacity = Math.max(
                    0,
                    Math.min(1, progress / 0.08, (1 - progress) / 0.14)
                  )
                  const bounce = Math.round(
                    -Math.sin(Math.min(1, progress / 0.22) * Math.PI) * 5
                  )
                  cup.setY(baseY + bounce).setAlpha(opacity)
                  steam.setPosition(baseX, baseY + bounce - 17)
                  steam.clear()
                  for (let puff = 0; puff < 3; puff++) {
                    const life = (progress * 1.6 + puff / 3) % 1
                    const x = Math.round(
                      -5 + puff * 4 + Math.sin(life * Math.PI * 2)
                    )
                    const y = -Math.round(life * 20)
                    steam.fillStyle(
                      0xfff1d7,
                      opacity * Math.sin(life * Math.PI) * 0.85
                    )
                    steam
                      .fillRect(x, y, 2, 3)
                      .fillRect(x + 1, y - 2, 2, 2)
                      .fillRect(x, y - 4, 1, 2)
                  }
                  diagnosticHost.dataset.effectStage =
                    progress < 0.22
                      ? "cup-pop"
                      : progress < 0.86
                        ? "cup-steam"
                        : "cup-fade"
                }
              } else {
                const effectAnchor = effectAnchorFor("studio", manifest!.street)
                const baseX = Math.round(effectAnchor.x),
                  baseY = Math.round(effectAnchor.y)
                const bubble = this.add.container(baseX, baseY)
                layer.add(bubble)
                const panel = this.add.graphics()
                panel
                  .fillStyle(0x334c46)
                  .fillRect(-44, -60, 88, 54)
                  .fillRect(-5, -7, 10, 3)
                  .fillRect(-3, -4, 6, 3)
                  .fillRect(-1, -1, 2, 2)
                panel
                  .fillStyle(0xfff1d4)
                  .fillRect(-42, -58, 84, 50)
                  .fillRect(-3, -7, 6, 2)
                  .fillRect(-1, -5, 2, 3)
                panel.fillStyle(0x38564f).fillRect(-42, -58, 84, 9)
                panel.fillStyle(0xde997b).fillRect(-38, -55, 3, 3)
                panel.fillStyle(0xf0cd88).fillRect(-33, -55, 3, 3)
                panel.fillStyle(0x9ac4a2).fillRect(-28, -55, 3, 3)
                panel.fillStyle(0x29423e).fillRect(-40, -47, 80, 36)
                bubble.add(panel)
                const lines = ["> init();", "> build();", "> done"].map(
                  (text, index) => {
                    const line = this.add
                      .text(-35, -45 + index * 11, text, {
                        fontFamily: "monospace",
                        fontSize: "9px",
                        color: ["#f5dca5", "#a6dfe0", "#a6dca9"][index],
                      })
                      .setResolution(1)
                      .setVisible(false)
                    bubble.add(line)
                    return line
                  }
                )
                const check = this.add
                  .graphics()
                  .fillStyle(0xa6dca9)
                  .fillRect(20, -22, 2, 2)
                  .fillRect(22, -20, 2, 2)
                  .fillRect(24, -22, 2, 2)
                  .fillRect(26, -24, 2, 2)
                  .setVisible(false)
                bubble.add(check)
                diagnosticHost.dataset.effectAnchorLocal = `${baseX},${baseY}`
                render = (progress) => {
                  bubble.setAlpha(
                    Math.max(
                      0,
                      Math.min(1, progress / 0.1, (1 - progress) / 0.14)
                    )
                  )
                  lines.forEach((line, index) =>
                    line.setVisible(progress >= 0.14 + index * 0.18)
                  )
                  check.setVisible(progress >= 0.56)
                  diagnosticHost.dataset.effectStage = check.visible
                    ? "code-done"
                    : `code-${lines.filter((line) => line.visible).length}`
                }
              }
              if (host.current) {
                host.current.dataset.effectBuilding = target.buildingId
                host.current.dataset.effectCopy = String(target.copyIndex)
              }
              const clock = { progress: 0 }
              render(0)
              this.clickTween = this.tweens.add({
                targets: clock,
                progress: 1,
                duration: BUILDING_EFFECTS[target.buildingId].durationMs,
                ease: "Linear",
                onUpdate: () => {
                  render(clock.progress)
                  if (
                    clock.progress >= 0.7 &&
                    interactionRef.current.phase === "INTERACTING"
                  )
                    send({ type: "COMPLETE", target })
                },
                onComplete: () => {
                  layer.destroy()
                  this.clickEffect = undefined
                  this.clickTween = undefined
                  if (host.current) {
                    host.current.dataset.effectBuilding = ""
                    host.current.dataset.effectCopy = ""
                    host.current.dataset.doorFrame = ""
                    host.current.dataset.effectStage = ""
                    host.current.dataset.effectAnchorLocal = ""
                  }
                  if (!disposed) {
                    send({ type: "RECOVER" })
                    syncHover()
                    this.pausePlayer(pauseReasons.current.size > 0)
                  }
                },
              })
            }
            stopClickAnimation = () => {
              startInteraction.current = null
              this.clickTween?.stop()
              this.clickEffect?.destroy()
              this.clickTween = undefined
              this.clickEffect = undefined
              if (host.current) {
                host.current.dataset.effectBuilding = ""
                host.current.dataset.effectCopy = ""
                host.current.dataset.effectStage = ""
                host.current.dataset.effectAnchorLocal = ""
              }
              this.events.off(Phaser.Scenes.Events.SHUTDOWN, stopClickAnimation)
            }
            this.events.once(Phaser.Scenes.Events.SHUTDOWN, stopClickAnimation)
            markLoad("createReady")
            const showFirstFrame = () => {
              if (
                disposed ||
                !this.environmentReady(themeRef.current.resolvedTheme) ||
                diagnosticHost.dataset.themeTarget !==
                  themeRef.current.resolvedTheme
              )
                return
              this.game.events.off(
                Phaser.Core.Events.POST_RENDER,
                showFirstFrame
              )
              this.frameShown = true
              markLoad("firstFrame")
              setStatus(null)
              const loadOptional = () => {
                if (!disposed) void this.prepareEnvironment()
              }
              if (typeof window.requestIdleCallback === "function") {
                const task = window.requestIdleCallback(loadOptional, {
                  timeout: 1500,
                })
                cancelOptionalLoad = () => window.cancelIdleCallback(task)
              } else {
                const task = window.setTimeout(loadOptional, 0)
                cancelOptionalLoad = () => window.clearTimeout(task)
              }
            }
            this.game.events.on(Phaser.Core.Events.POST_RENDER, showFirstFrame)
          }

          update(time: number, delta: number) {
            if (this.failed || !this.player) return
            const paused =
              themeRef.current.reducedMotion ||
              pauseReasons.current.size > 0 ||
              interactionLocked(interactionRef.current)
            this.pausePlayer(paused)
            if (!paused) {
              const dx =
                (Math.min(delta, TOWN_MOTION.maxDeltaMs) / 1000) *
                TOWN_MOTION.streetSpeed
              this.distance += dx
              this.road.tilePositionX += dx / this.roadScale
              this.background.tilePositionX +=
                (dx * TOWN_MOTION.parallaxRatio) / this.backgroundScale
              this.nightBackground.tilePositionX = this.background.tilePositionX
              for (const strip of this.copies) {
                strip.x -= dx
                if (strip.x + manifest!.street.width <= 0)
                  strip.x += this.copies.length * manifest!.street.width
              }
            }
            for (let index = 0; index < this.copies.length; index++) {
              const layer = copyLayers.current[index]
              if (layer) {
                layer.style.transform = `translate3d(${(this.copies[index].x / TOWN_WIDTH) * 100}%,0,0)`
                for (let area = 0; area < zoneRects.length; area++) {
                  const button = layer.children[area] as HTMLButtonElement
                  const left = this.copies[index].x + zoneRects[area].x
                  button.tabIndex =
                    left >= visibleRange.current.left &&
                    left + zoneRects[area].width <= visibleRange.current.right
                      ? 0
                      : -1
                }
              }
            }
            // Inspectable DOM diagnostics for long-run QA, without React renders each frame.
            if (host.current && time >= this.nextDiagnostic) {
              this.nextDiagnostic = time + 100
              host.current.dataset.distance = this.distance.toFixed(3)
              host.current.dataset.cycles = String(
                Math.floor(this.distance / manifest!.street.width)
              )
              host.current.dataset.paused = String(paused)
              host.current.dataset.copyPositions = this.copies
                .map((strip) => strip.x.toFixed(3))
                .join(",")
              host.current.dataset.playerFrame = String(this.player.frame.name)
              host.current.dataset.playerX = String(this.player.x)
              host.current.dataset.playerY = String(this.player.y)
              host.current.dataset.playerOriginY = String(this.player.originY)
              host.current.dataset.gameObjects = String(
                this.copies.reduce(
                  (total, strip) => total + strip.length,
                  this.children.length
                )
              )
              host.current.dataset.dayOffset =
                this.background.tilePositionX.toFixed(4)
              host.current.dataset.nightOffset =
                this.nightBackground.tilePositionX.toFixed(4)
            }
          }
        }
        diagnosticHost.dataset.gameInstance = String(++gameGeneration.current)
        markLoad("gameStarted")
        game = new Phaser.Game({
          type: Phaser.AUTO,
          parent: host.current,
          width: TOWN_WIDTH,
          height: TOWN_HEIGHT,
          backgroundColor: "#b9dce3",
          pixelArt: true,
          roundPixels: true,
          antialias: false,
          audio: { noAudio: true },
          input: {
            keyboard: false,
            mouse: false,
            touch: false,
            gamepad: false,
          },
          scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH,
          },
          scene: TownScene,
        })
        markLoad("gameConstructed")
        const bindCanvas = () => {
          if (disposed || !game?.canvas || !host.current) return
          const syncVisibility = () => {
            if (document.hidden) game?.loop.sleep()
            else game?.loop.wake()
          }
          document.addEventListener("visibilitychange", syncVisibility)
          syncVisibility()
          stopVisibility = () =>
            document.removeEventListener("visibilitychange", syncVisibility)
          // FIT can introduce letterboxing. Anchor the accessible link zones to the
          // actual canvas rectangle, not the surrounding viewport's guessed size.
          const syncBounds = () => {
            if (disposed || !host.current || !game?.canvas) return
            const parent = viewport.current!.getBoundingClientRect()
            const canvas = game.canvas.getBoundingClientRect()
            const scale = canvas.width / TOWN_WIDTH
            visibleRange.current = {
              left: Math.max(0, (parent.left - canvas.left) / scale),
              right: Math.min(TOWN_WIDTH, (parent.right - canvas.left) / scale),
            }
            setCanvasBox({
              left: canvas.left - parent.left,
              top: canvas.top - parent.top,
              width: canvas.width,
              height: canvas.height,
            })
          }
          const scheduleBounds = () => {
            cancelAnimationFrame(frame)
            frame = requestAnimationFrame(syncBounds)
          }
          observer = new ResizeObserver(scheduleBounds)
          observer.observe(host.current)
          observer.observe(game.canvas)
          game.scale.on(Phaser.Scale.Events.RESIZE, scheduleBounds)
          removeScaleListener = () =>
            game?.scale.off(Phaser.Scale.Events.RESIZE, scheduleBounds)
          scheduleBounds()
        }
        if (game.canvas) bindCanvas()
        else game.events.once(Phaser.Core.Events.READY, bindCanvas)
      })
      .catch(() => {
        if (!disposed) setStatus("场景初始化失败，请刷新页面重试。")
      })
    return () => {
      disposed = true
      startInteraction.current = null
      cancelAnimationFrame(frame)
      observer?.disconnect()
      stopVisibility?.()
      cancelOptionalLoad?.()
      removeScaleListener?.()
      stopClickAnimation?.()
      stopSceneTheme?.()
      applySceneTheme.current = null
      diagnosticHost.dataset.effectBuilding = ""
      diagnosticHost.dataset.effectCopy = ""
      diagnosticHost.dataset.doorFrame = ""
      diagnosticHost.dataset.effectStage = ""
      diagnosticHost.dataset.effectAnchorLocal = ""
      game?.destroy(true)
      // React cleanup runs outside a Phaser frame. Flush pending destruction
      // even when visibility handling has put the frame loop to sleep.
      if (game?.isBooted) game.step(0, 0)
      activePauseReasons.clear()
    }
  }, [manifest, copyCount, zoneRects, send, syncHover, themeReady, markLoad])

  return (
    <div
      ref={viewport}
      className={styles.viewport}
      style={{ overflow: "clip" }}
      role="region"
      aria-label="1200 × 360 像素小镇行走场景"
    >
      <div
        ref={host}
        className={styles.canvas}
        aria-hidden="true"
        data-interaction-state={interaction.phase}
        data-building-id={interaction.target?.buildingId ?? ""}
        data-interaction-copy={interaction.target?.copyIndex ?? ""}
        data-click-animating={interactionLocked(interaction)}
        data-site-theme={themeReady ? resolvedTheme : undefined}
      />
      <div
        className={styles.preview}
        data-ready={status === null}
        aria-hidden="true"
      />
      {manifest && !status && canvasBox.width > 0 && (
        <div
          className={styles.hitLayer}
          aria-label="街区店铺"
          data-locked={interactionLocked(interaction)}
          style={{ ...canvasBox, overflow: "clip" }}
        >
          {Array.from({ length: copyCount }, (_, index) => (
            <div
              key={index}
              className={styles.hitCopy}
              ref={(node) => {
                copyLayers.current[index] = node
              }}
              data-town-copy={index}
              style={{
                transform: `translate3d(${((index * manifest.street.width) / TOWN_WIDTH) * 100}%,0,0)`,
              }}
            >
              {INTERACTIVE_ZONES.map((zone) => {
                const rect = projectSourceRect(zone, manifest.street)
                const reason = `${index}:${zone.id}`
                return (
                  <button
                    key={zone.id}
                    type="button"
                    className={styles.hitArea}
                    data-zone-id={zone.id}
                    aria-label={zone.label}
                    aria-disabled={interactionLocked(interaction)}
                    data-selected={
                      interaction.target?.buildingId === zone.id &&
                      interaction.target.copyIndex === index
                    }
                    onClick={() =>
                      startInteraction.current?.({
                        buildingId: zone.id,
                        copyIndex: index,
                      })
                    }
                    onPointerEnter={(event) => {
                      if (event.pointerType !== "touch") {
                        pauseReasons.current.add(reason)
                        syncHover()
                      }
                    }}
                    onPointerLeave={() => {
                      pauseReasons.current.delete(reason)
                      syncHover()
                    }}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) {
                        pauseReasons.current.add(`focus:${reason}`)
                        syncHover()
                      }
                    }}
                    onBlur={() => {
                      pauseReasons.current.delete(`focus:${reason}`)
                      syncHover()
                    }}
                    style={{
                      left: `${(rect.x / TOWN_WIDTH) * 100}%`,
                      top: `${(rect.y / TOWN_HEIGHT) * 100}%`,
                      width: `${(rect.width / TOWN_WIDTH) * 100}%`,
                      height: `${(rect.height / TOWN_HEIGHT) * 100}%`,
                    }}
                  />
                )
              })}
            </div>
          ))}
        </div>
      )}
      {status && status !== "正在加载小镇素材…" && (
        <div className={styles.status} role="status">
          <strong>小镇暂时无法互动</strong>
          <p>{status}</p>
        </div>
      )}
    </div>
  )
}
