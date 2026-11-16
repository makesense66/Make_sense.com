import "server-only"

import { access, readFile } from "node:fs/promises"
import path from "node:path"

import { INTERACTIVE_ZONES } from "./interactive-zones"
import type { TownManifest, TownSprite } from "./town-types"

const root = path.join(process.cwd(), "public", "pixel-town")
const isAsset = (value: unknown): value is string =>
  typeof value === "string" &&
  /^\/pixel-town\/[a-zA-Z0-9_./-]+\.(?:png|webp)$/.test(value) &&
  !value.includes("..")
const isSprite = (value: unknown): value is TownSprite => {
  if (!value || typeof value !== "object") return false
  const s = value as TownSprite
  const b = s.visibleBounds
  if (
    b &&
    (![b.x, b.y, b.width, b.height].every(Number.isFinite) ||
      b.x < 0 ||
      b.y < 0 ||
      b.width <= 0 ||
      b.height <= 0)
  )
    return false
  if (
    s.interactionId &&
    (!["bookstore", "cafe", "studio"].includes(s.interactionId) ||
      s.interactionId !== s.id)
  )
    return false
  return (
    typeof s.id === "string" &&
    isAsset(s.src) &&
    [s.x, s.baseline, s.width].every(Number.isFinite) &&
    s.width > 0
  )
}

export async function readTownManifest(): Promise<{
  manifest: TownManifest | null
  issue: string | null
}> {
  try {
    const data = JSON.parse(
      await readFile(path.join(root, "scene.json"), "utf8")
    ) as TownManifest | null
    if (
      !data ||
      !isAsset(data.background) ||
      !isSprite(data.road) ||
      !isSprite(data.street) ||
      !data.street.sourceCrop ||
      !Array.isArray(data.props) ||
      data.props.length !== 8 ||
      !data.props.every(isSprite)
    ) {
      return {
        manifest: null,
        issue:
          "场景配置不完整：需要白天背景、道路、连续街区、三份区域配置和八个小物件。",
      }
    }
    const manifest = data as TownManifest
    const sprites = [manifest.road, manifest.street, ...manifest.props]
    const crop = manifest.street.sourceCrop
    if (
      ![crop.x, crop.y, crop.width, crop.height].every(Number.isFinite) ||
      crop.x < 0 ||
      crop.y < 0 ||
      crop.width <= 0 ||
      crop.height <= 0 ||
      INTERACTIVE_ZONES.some(
        (a) =>
          a.x < crop.x ||
          a.y < crop.y ||
          a.x + a.width > crop.x + crop.width ||
          a.y + a.height > crop.y + crop.height
      )
    ) {
      return {
        manifest: null,
        issue: "街区裁切范围与交互区域不匹配，请重新检查新图。",
      }
    }
    if (
      new Set(sprites.map((s) => s.id)).size !== sprites.length ||
      sprites.some((s) => s.id === "town-background")
    ) {
      return {
        manifest: null,
        issue: "场景配置需要唯一素材 ID 和三个独立区域。",
      }
    }
    await Promise.all(
      [manifest.background, ...sprites.map((s) => s.src)].map((src) =>
        access(path.join(process.cwd(), "public", src.slice(1)))
      )
    )
    return { manifest, issue: null }
  } catch (error) {
    const missing = (error as NodeJS.ErrnoException).code === "ENOENT"
    return {
      manifest: null,
      issue: missing
        ? "尚未找到真实场景素材与配置。请将素材放入 public/pixel-town/ 后继续搭建。"
        : "场景配置读取失败，请检查素材与 scene.json。",
    }
  }
}
