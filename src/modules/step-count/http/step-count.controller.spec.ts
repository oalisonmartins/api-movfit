import { RequestMethod } from "@nestjs/common"
import { METHOD_METADATA, PATH_METADATA } from "@nestjs/common/constants"
import { StepCountController } from "./step-count.controller"

describe("StepCountController", () => {
  it.each([
    ["upsertDailyStepCounts", RequestMethod.PUT, "step-counts/me"],
    ["deleteDailyStepCounts", RequestMethod.DELETE, "step-counts/me"],
  ] as const)("routes %s to %s %s", (handler, method, path) => {
    const route = StepCountController.prototype[handler]

    expect(Reflect.getMetadata(METHOD_METADATA, route)).toBe(method)
    expect(Reflect.getMetadata(PATH_METADATA, route)).toBe(path)
  })
})
