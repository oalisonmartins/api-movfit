import { METHOD_METADATA, PATH_METADATA } from "@nestjs/common/constants"
import { HydrationLogController } from "./hydration-log.controller"

describe("HydrationLogController", () => {
  it("declares the static progress route before the dynamic date route", () => {
    const paths = Object.getOwnPropertyNames(HydrationLogController.prototype)
      .filter(name => name !== "constructor")
      .map(name => Reflect.getMetadata(PATH_METADATA, HydrationLogController.prototype[name as "getHydrationLog"]))

    expect(paths.indexOf("hydration-logs/me/progress")).toBeLessThan(paths.indexOf("hydration-logs/me/:date"))
    expect(Reflect.getMetadata(METHOD_METADATA, HydrationLogController.prototype.getHydrationLog)).toBe(0)
  })
})
