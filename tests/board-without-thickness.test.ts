import { test, expect } from "bun:test"
import {
  convertCircuitJsonToSimple3dScene,
  convertCircuitJsonToSimple3dSvg,
} from "lib"

// pcb_board.thickness is optional in circuit-json (it defaults to 1.4), so
// circuit json from other tools can leave it out
const circuitJson: any[] = [
  {
    type: "pcb_board",
    pcb_board_id: "pcb_board_0",
    center: { x: 0, y: 0 },
    width: 20,
    height: 10,
  },
  {
    type: "source_component",
    source_component_id: "source_component_0",
    name: "U1",
    ftype: "simple_chip",
  },
  {
    type: "pcb_component",
    pcb_component_id: "pcb_component_0",
    source_component_id: "source_component_0",
    center: { x: 5, y: 0 },
    width: 3,
    height: 3,
    rotation: 0,
    layer: "top",
  },
]

test("board without thickness falls back to the default thickness", async () => {
  const { boxes } = await convertCircuitJsonToSimple3dScene(circuitJson)
  const boardBox = boxes.find((box) => box.faceImages?.top)

  expect(boardBox?.size).toEqual({ x: 20, y: 1.4, z: 10 })

  const svg = await convertCircuitJsonToSimple3dSvg(circuitJson)

  expect(svg).not.toContain("NaN")
  expect(svg).toMatchSvgSnapshot(import.meta.path)
})
