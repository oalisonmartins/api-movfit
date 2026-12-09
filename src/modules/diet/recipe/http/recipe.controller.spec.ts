import { RequestMethod } from "@nestjs/common"
import { METHOD_METADATA, PATH_METADATA } from "@nestjs/common/constants"
import { RecipeController } from "./recipe.controller"

describe("RecipeController", () => {
  it.each([
    ["archive", RequestMethod.PUT, "recipes/me/:recipeId/archival"],
    ["unarchive", RequestMethod.DELETE, "recipes/me/:recipeId/archival"],
  ] as const)("routes %s to %s %s", (handler, method, path) => {
    const route = RecipeController.prototype[handler]

    expect(Reflect.getMetadata(METHOD_METADATA, route)).toBe(method)
    expect(Reflect.getMetadata(PATH_METADATA, route)).toBe(path)
  })
})
