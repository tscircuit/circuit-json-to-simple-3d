import { expect, test } from "bun:test"
import type { CircuitJson } from "circuit-json"
import {
  convertCircuitJsonToSimple3dScene,
  convertCircuitJsonToSimple3dSvg,
} from "../lib"

test("maps cad_component size from Z-up Circuit JSON to Y-up simple-3d-svg axes", async () => {
  const circuitJson = [
    {
      type: "pcb_board",
      pcb_board_id: "board_1",
      center: { x: 0, y: 0 },
      width: 20,
      height: 15,
      thickness: 1.6,
      num_layers: 2,
      material: "fr4",
    },
    {
      type: "source_component",
      source_component_id: "src_1",
      name: "U1",
      ftype: "simple_chip",
    },
    {
      type: "pcb_component",
      pcb_component_id: "pcb_comp_1",
      source_component_id: "src_1",
      center: { x: 2, y: 3 },
      width: 10,
      height: 6,
      layer: "top",
      rotation: 0,
    },
    {
      type: "cad_component",
      cad_component_id: "cad_1",
      pcb_component_id: "pcb_comp_1",
      source_component_id: "src_1",
      model_obj_url: "https://example.com/u1.obj",
      // Circuit JSON Z-up: width=10 (x), pcb depth=6 (y), height=2.5 (z)
      size: { x: 10, y: 6, z: 2.5 },
    },
  ] as unknown as CircuitJson

  const scene = await convertCircuitJsonToSimple3dScene(circuitJson)
  const cadBox = scene.boxes.find(
    (b) => b.objUrl === "https://example.com/u1.obj",
  )
  expect(cadBox).toBeDefined()
  // simple-3d-svg Y-up: x=width (10), y=height (2.5), z=pcb depth (6)
  expect(cadBox!.size).toEqual({ x: 10, y: 2.5, z: 6 })
  // Default center when cad.position is omitted must sit on top of the board using height (2.5)
  expect(cadBox!.center.y).toBeCloseTo(1.6 / 2 + 2.5 / 2, 6)
})

test("derives board box size and finite camera from pcb_board.outline when width/height are omitted", async () => {
  const circuitJson = [
    {
      type: "pcb_board",
      pcb_board_id: "board_outline_only",
      center: { x: 5, y: -2 },
      thickness: 1.6,
      num_layers: 2,
      material: "fr4",
      outline: [
        { x: -5, y: -8 },
        { x: 15, y: -8 },
        { x: 15, y: 4 },
        { x: -5, y: 4 },
      ],
    },
  ] as unknown as CircuitJson

  const scene = await convertCircuitJsonToSimple3dScene(circuitJson)
  const boardBox = scene.boxes.find((b) => Boolean(b.faceImages?.top))
  expect(boardBox).toBeDefined()
  expect(boardBox!.size).toEqual({ x: 20, y: 1.6, z: 12 })
  expect(boardBox!.center).toEqual({ x: 5, y: 0, z: -2 })

  expect(Number.isFinite(scene.camera.position.x)).toBe(true)
  expect(Number.isFinite(scene.camera.position.y)).toBe(true)
  expect(Number.isFinite(scene.camera.position.z)).toBe(true)

  const svg = await convertCircuitJsonToSimple3dSvg(circuitJson)
  expect(svg).toContain("<svg")
  expect(svg).not.toContain("NaN")
})
