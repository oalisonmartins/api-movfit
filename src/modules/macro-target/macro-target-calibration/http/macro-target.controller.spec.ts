import { RequestMethod } from "@nestjs/common"
import { METHOD_METADATA, PATH_METADATA } from "@nestjs/common/constants"
import { MacroTargetController } from "./macro-target.controller"

describe("MacroTargetController", () => {
  it.each([
    ["getMacroTarget", RequestMethod.GET, "macro-targets/me"],
    ["updateMacroTargetSettings", RequestMethod.PATCH, "macro-targets/me/settings"],
    ["acceptMacroTargetSuggestion", RequestMethod.POST, "macro-targets/me/suggestions/:suggestionId/accept"],
    ["rejectMacroTargetSuggestion", RequestMethod.POST, "macro-targets/me/suggestions/:suggestionId/reject"],
  ] as const)("routes %s to %s %s", (handler, method, path) => {
    const route = MacroTargetController.prototype[handler]

    expect(Reflect.getMetadata(METHOD_METADATA, route)).toBe(method)
    expect(Reflect.getMetadata(PATH_METADATA, route)).toBe(path)
  })
})
