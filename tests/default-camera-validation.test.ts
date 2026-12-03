import { expect, test } from "bun:test"
import type { PcbBoard, PcbComponent } from "circuit-json"
import { convertCircuitJsonToSimple3dSvg } from "lib"
import { getDefaultCameraForComponents } from "lib/getDefaultCameraForComponents"
import { getDefaultCameraForPcbBoard } from "lib/getDefaultCameraForPcbBoard"

test("default cameras guard non-finite zoom multipliers and degenerate bounds", async () => {
  const board: PcbBoard = {
    type: "pcb_board",
    pcb_board_id: "board_0",
    center: { x: 0, y: 0 },
    width: 20,
    height: 10,
    thickness: 1.6,
    num_layers: 2,
    material: "fr4",
  }

  const component: PcbComponent = {
    type: "pcb_component",
    pcb_component_id: "comp_0",
    source_component_id: "src_0",
    center: { x: 2, y: 4 },
    width: 4,
    height: 2,
    layer: "top",
    rotation: 0,
  }

  // 1. Infinity zoom multiplier on PCB board does not collapse camera or throw.
  const defaultBoardCam = getDefaultCameraForPcbBoard(board, "angle1")
  const infZoomBoardCam = getDefaultCameraForPcbBoard(
    board,
    "angle1",
    Number.POSITIVE_INFINITY,
  )
  expect(infZoomBoardCam).toEqual(defaultBoardCam)
  expect(infZoomBoardCam.focalLength).toBe(2)
  expect(Number.isFinite(infZoomBoardCam.position.x)).toBe(true)

  const defaultBoardSvg = await convertCircuitJsonToSimple3dSvg([board])
  const infZoomBoardSvg = await convertCircuitJsonToSimple3dSvg([board], {
    defaultZoomMultiplier: Number.POSITIVE_INFINITY,
  })
  expect(infZoomBoardSvg).toBe(defaultBoardSvg)
  expect(infZoomBoardSvg).not.toMatch(/NaN|Infinity/)

  // 2. Infinity zoom multiplier on components does not emit blank scene.
  const defaultCompCam = getDefaultCameraForComponents([component], "angle1")
  const infZoomCompCam = getDefaultCameraForComponents(
    [component],
    "angle1",
    Number.POSITIVE_INFINITY,
  )
  expect(infZoomCompCam).toEqual(defaultCompCam)
  expect(infZoomCompCam.focalLength).toBe(2)

  const defaultCompSvg = await convertCircuitJsonToSimple3dSvg([component])
  const infZoomCompSvg = await convertCircuitJsonToSimple3dSvg([component], {
    defaultZoomMultiplier: Number.POSITIVE_INFINITY,
  })
  expect(infZoomCompSvg).toBe(defaultCompSvg)
  expect(infZoomCompSvg.length).toBeGreaterThan(1000)

  // 3. Outline-only PCB board (missing width/height/center) uses outline bounds.
  const outlineBoard: PcbBoard = JSON.parse(
    JSON.stringify({
      type: "pcb_board",
      pcb_board_id: "outline_board",
      thickness: 1.6,
      num_layers: 2,
      material: "fr4",
      outline: [
        { x: 10, y: 5 },
        { x: 30, y: 5 },
        { x: 30, y: 20 },
        { x: 10, y: 20 },
      ],
    }),
  )
  expect(getDefaultCameraForPcbBoard(outlineBoard, "angle1")).toEqual({
    position: { x: -10, y: 30, z: -17.5 },
    lookAt: { x: 20, y: 0, z: 12.5 },
    focalLength: 2,
  })

  // 4. Zero-sized board without outline falls back to boardSize = 5 (dist = 7.5).
  const zeroBoard: PcbBoard = {
    ...board,
    pcb_board_id: "zero_board",
    width: 0,
    height: 0,
  }
  expect(getDefaultCameraForPcbBoard(zeroBoard, "angle1")).toEqual({
    position: { x: -7.5, y: 7.5, z: -7.5 },
    lookAt: { x: 0, y: 0, z: 0 },
    focalLength: 2,
  })
  const zeroBoardSvg = await convertCircuitJsonToSimple3dSvg([zeroBoard])
  expect(zeroBoardSvg).not.toMatch(/NaN|Infinity/)

  // 5. Components with non-finite coordinates or dimensions are safely skipped / guarded.
  const invalidCenterComp: PcbComponent = {
    ...component,
    pcb_component_id: "comp_bad_center",
    center: { x: Number.NaN, y: 0 },
  }
  expect(
    getDefaultCameraForComponents([component, invalidCenterComp], "angle1"),
  ).toEqual(defaultCompCam)
  expect(getDefaultCameraForComponents([invalidCenterComp], "angle1")).toEqual({
    position: { x: 10, y: 10, z: 10 },
    lookAt: { x: 0, y: 0, z: 0 },
    focalLength: 2,
  })
  const nonFiniteDimComp: PcbComponent = {
    ...component,
    pcb_component_id: "comp_bad_dim",
    center: { x: 4, y: 6 },
    width: Number.NaN,
    height: Number.NaN,
  }
  expect(getDefaultCameraForComponents([nonFiniteDimComp], "angle1")).toEqual({
    position: { x: -3.5, y: 7.5, z: -1.5 },
    lookAt: { x: 4, y: 0, z: 6 },
    focalLength: 2,
  })

  // 6. Existing small positive boards and valid finite zoom multipliers stay unchanged.
  const smallBoard: PcbBoard = {
    ...board,
    pcb_board_id: "small_board",
    width: 2,
    height: 2,
  }
  expect(getDefaultCameraForPcbBoard(smallBoard, "angle1")).toEqual({
    position: { x: -3, y: 3, z: -3 },
    lookAt: { x: 0, y: 0, z: 0 },
    focalLength: 2,
  })
  expect(getDefaultCameraForPcbBoard(board, "angle1", 2)).toEqual({
    position: { x: -15, y: 15, z: -15 },
    lookAt: { x: 0, y: 0, z: 0 },
    focalLength: 4,
  })
})
