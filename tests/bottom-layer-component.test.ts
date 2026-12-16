import { test, expect } from "bun:test"
import { convertCircuitJsonToSimple3dScene } from "lib"

const circuitJson = [
  {
    type: "pcb_board",
    pcb_board_id: "pcb_board_0",
    center: { x: 0, y: 0 },
    width: 20,
    height: 10,
    thickness: 1.6,
  },
  {
    type: "source_component",
    source_component_id: "source_component_0",
    name: "U1",
    ftype: "simple_chip",
  },
  {
    type: "source_component",
    source_component_id: "source_component_1",
    name: "U2",
    ftype: "simple_chip",
  },
  {
    type: "pcb_component",
    pcb_component_id: "pcb_component_0",
    source_component_id: "source_component_0",
    center: { x: -5, y: 0 },
    width: 3,
    height: 3,
    rotation: 0,
    layer: "top",
  },
  {
    type: "pcb_component",
    pcb_component_id: "pcb_component_1",
    source_component_id: "source_component_1",
    center: { x: 5, y: 0 },
    width: 3,
    height: 3,
    rotation: 0,
    layer: "bottom",
  },
] as any

test("bottom layer components are placed below the board", async () => {
  const { boxes } = await convertCircuitJsonToSimple3dScene(circuitJson)
  const top = boxes.find((b) => b.topLabel === "U1")!
  const bottom = boxes.find((b) => b.topLabel === "U2")!

  // Board spans y = -0.8..0.8 (thickness 1.6 centered at 0)
  expect(top.center.y - top.size.y / 2).toBeCloseTo(0.8)
  expect(bottom.center.y + bottom.size.y / 2).toBeCloseTo(-0.8)
})
