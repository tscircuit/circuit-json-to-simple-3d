import type { PcbBoard, Point3 } from "circuit-json"
import type { Camera } from "@tscircuit/simple-3d-svg"

export type AnglePreset =
  | "angle1"
  | "angle2"
  | "left"
  | "right"
  | "left-raised"
  | "right-raised"

export function getDefaultCameraForPcbBoard(
  pcbBoard: PcbBoard,
  anglePreset: AnglePreset = "angle1",
  defaultZoomMultiplier?: number,
): Camera {
  let outlineMinX = Number.POSITIVE_INFINITY
  let outlineMaxX = Number.NEGATIVE_INFINITY
  let outlineMinY = Number.POSITIVE_INFINITY
  let outlineMaxY = Number.NEGATIVE_INFINITY
  if (Array.isArray(pcbBoard.outline)) {
    for (const point of pcbBoard.outline) {
      if (Number.isFinite(point?.x) && Number.isFinite(point?.y)) {
        outlineMinX = Math.min(outlineMinX, point.x)
        outlineMaxX = Math.max(outlineMaxX, point.x)
        outlineMinY = Math.min(outlineMinY, point.y)
        outlineMaxY = Math.max(outlineMaxY, point.y)
      }
    }
  }
  const hasOutlineBounds = Number.isFinite(outlineMinX)
  const w =
    Number.isFinite(pcbBoard.width) && pcbBoard.width > 0
      ? pcbBoard.width
      : hasOutlineBounds
        ? outlineMaxX - outlineMinX
        : 0
  const h =
    Number.isFinite(pcbBoard.height) && pcbBoard.height > 0
      ? pcbBoard.height
      : hasOutlineBounds
        ? outlineMaxY - outlineMinY
        : 0

  const rawCx = Number.isFinite(pcbBoard.center?.x)
    ? pcbBoard.center.x
    : hasOutlineBounds
      ? (outlineMinX + outlineMaxX) / 2
      : 0
  const rawCz = Number.isFinite(pcbBoard.center?.y)
    ? pcbBoard.center.y
    : hasOutlineBounds
      ? (outlineMinY + outlineMaxY) / 2
      : 0
  const cx = rawCx || 0
  const cz = rawCz || 0

  const maxDimension = Math.max(w, h)
  const boardSize = maxDimension > 0 ? maxDimension : 5
  let baseDist = boardSize * 1.5
  let effectiveZoomLevel: number | undefined

  if (
    defaultZoomMultiplier !== undefined &&
    Number.isFinite(defaultZoomMultiplier) &&
    defaultZoomMultiplier > 0
  ) {
    effectiveZoomLevel = defaultZoomMultiplier
    baseDist = baseDist / effectiveZoomLevel
  }

  const dist = baseDist

  let position: Point3
  if (anglePreset === "angle1") {
    position = { x: cx - dist, y: dist, z: cz - dist }
  } else if (anglePreset === "angle2") {
    position = { x: cx + dist, y: dist, z: cz - dist }
  } else if (anglePreset === "left") {
    position = { x: cx - dist, y: 0, z: cz }
  } else if (anglePreset === "right") {
    position = { x: cx + dist, y: 0, z: cz }
  } else if (anglePreset === "left-raised") {
    position = { x: cx - dist, y: dist, z: cz }
  } else if (anglePreset === "right-raised") {
    position = { x: cx + dist, y: dist, z: cz }
  } else {
    throw new Error(`Unknown angle preset: ${anglePreset}`)
  }

  const focalLength = effectiveZoomLevel
    ? Math.max(1, 2 * effectiveZoomLevel)
    : 2

  return {
    position,
    lookAt: { x: cx, y: 0, z: cz },
    focalLength,
  }
}
