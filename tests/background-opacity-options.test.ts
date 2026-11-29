import { expect, test } from "bun:test"
import { convertCircuitJsonToSimple3dSvg } from "lib"
import { getColorFromBackgroundOptions } from "../lib/utils/get-background-color-from-options"

test("applies opacity to default white background and ignores non-finite opacity", async () => {
  expect(getColorFromBackgroundOptions({ opacity: 0 })).toBe(
    "rgba(255, 255, 255, 0)",
  )
  expect(getColorFromBackgroundOptions({ opacity: 0.5 })).toBe(
    "rgba(255, 255, 255, 0.5)",
  )
  expect(
    getColorFromBackgroundOptions({ color: "#ff0000", opacity: Number.NaN }),
  ).toBe("#ff0000")
  expect(getColorFromBackgroundOptions({ opacity: Number.NaN })).toBe("white")

  const transparentSvg = await convertCircuitJsonToSimple3dSvg([], {
    background: { opacity: 0 },
  })
  expect(transparentSvg).toContain('fill="rgba(255, 255, 255, 0)"')

  const nanOpacitySvg = await convertCircuitJsonToSimple3dSvg([], {
    background: { color: "#ff0000", opacity: Number.NaN },
  })
  expect(nanOpacitySvg).toContain('fill="#ff0000"')
  expect(nanOpacitySvg).not.toContain("NaN")
})
