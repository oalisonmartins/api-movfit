import { RequestMethod } from "@nestjs/common"
import { METHOD_METADATA, PATH_METADATA } from "@nestjs/common/constants"
import { NutritionLogController } from "./nutrition-log.controller"

describe("NutritionLogController", () => {
  it.each([
    ["getNutritionProgress", RequestMethod.GET, "nutrition-logs/me/progress"],
  ] as const)("routes %s to %s %s", (handler, method, path) => {
    const route = NutritionLogController.prototype[handler]

    expect(Reflect.getMetadata(METHOD_METADATA, route)).toBe(method)
    expect(Reflect.getMetadata(PATH_METADATA, route)).toBe(path)
  })
})
