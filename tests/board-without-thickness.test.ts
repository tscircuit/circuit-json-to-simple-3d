import { expect, test } from "bun:test"
import { convertCircuitJsonToSimple3dScene } from "lib"

const circuitJson = [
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
    center: { x: 0, y: 0 },
    width: 2,
    height: 2,
    layer: "top",
  },
] as any

test("a board without thickness still gets a finite board box", async () => {
  const scene = await convertCircuitJsonToSimple3dScene(circuitJson)
  const board = scene.boxes.find(
    (box: any) => box.projectionSubdivision !== undefined,
  ) as any

  expect(board).toBeDefined()
  expect(board.size.y).toBe(1.4)
})
