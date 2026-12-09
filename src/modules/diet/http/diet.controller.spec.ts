import { RequestMethod } from "@nestjs/common"
import { METHOD_METADATA, PATH_METADATA } from "@nestjs/common/constants"
import { DietController } from "./diet.controller"

describe("DietController", () => {
  it.each([
    ["delete", RequestMethod.DELETE, "diets/me/:dietId"],
    ["activate", RequestMethod.PUT, "diets/me/:dietId/activation"],
    ["deactivate", RequestMethod.DELETE, "diets/me/active"],
  ] as const)("routes %s to %s %s", (handler, method, path) => {
    const route = DietController.prototype[handler]

    expect(Reflect.getMetadata(METHOD_METADATA, route)).toBe(method)
    expect(Reflect.getMetadata(PATH_METADATA, route)).toBe(path)
  })

  it("registers the active deactivation before the dietId delete so active is not captured as an id", () => {
    const handlers = Object.getOwnPropertyNames(DietController.prototype)
    const deleteRoutes = handlers.filter(
      name => Reflect.getMetadata(METHOD_METADATA, DietController.prototype[name as "delete"]) === RequestMethod.DELETE,
    )

    expect(deleteRoutes.indexOf("deactivate")).toBeLessThan(deleteRoutes.indexOf("delete"))
  })
})
