import { RequestMethod } from "@nestjs/common"
import { METHOD_METADATA, PATH_METADATA } from "@nestjs/common/constants"
import { HealthProfileController } from "./health-profile.controller"

describe("HealthProfileController", () => {
  it.each([
    ["getHealthProfile", RequestMethod.GET, "health-profiles/me"],
    ["upsertHealthProfile", RequestMethod.PUT, "health-profiles/me"],
    ["deleteHealthProfile", RequestMethod.DELETE, "health-profiles/me"],
  ] as const)("routes %s to %s %s", (handler, method, path) => {
    const route = HealthProfileController.prototype[handler]

    expect(Reflect.getMetadata(METHOD_METADATA, route)).toBe(method)
    expect(Reflect.getMetadata(PATH_METADATA, route)).toBe(path)
  })
})
