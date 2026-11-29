import Color from "color"
import type { BackgroundOptions } from "../types"
import { isValidColor } from "./is-valid-color"

export function getColorFromBackgroundOptions(
  background?: BackgroundOptions,
): string {
  if (!background) return "white"

  const candidateColor = background.color || "white"
  if (!isValidColor(candidateColor)) {
    return "white"
  }

  if (background.opacity !== undefined && Number.isFinite(background.opacity)) {
    const clampedOpacity = Math.max(0, Math.min(1, background.opacity))
    return Color(candidateColor).alpha(clampedOpacity).string()
  }

  return candidateColor
}
