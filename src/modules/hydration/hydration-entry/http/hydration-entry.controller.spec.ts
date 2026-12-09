import { RequestMethod } from "@nestjs/common"
import { METHOD_METADATA, PATH_METADATA } from "@nestjs/common/constants"
import { HydrationEntryController } from "./hydration-entry.controller"

describe("HydrationEntryController", () => {
  it.each([
    ["createHydrationEntry", RequestMethod.POST, "hydration-entries"],
    ["getHydrationEntries", RequestMethod.GET, "hydration-entries/me"],
    ["updateHydrationEntry", RequestMethod.PATCH, "hydration-logs/me/:hydrationLogId/entries/:hydrationEntryId"],
    ["deleteHydrationEntry", RequestMethod.DELETE, "hydration-logs/me/:hydrationLogId/entries/:hydrationEntryId"],
  ] as const)("routes %s to %s %s", (handler, method, path) => {
    const route = HydrationEntryController.prototype[handler]

    expect(Reflect.getMetadata(METHOD_METADATA, route)).toBe(method)
    expect(Reflect.getMetadata(PATH_METADATA, route)).toBe(path)
  })

  it("takes the entry and log ids of an update from the path, not the body", async () => {
    const execute = jest.fn().mockResolvedValue(undefined)
    const sut = new HydrationEntryController(
      undefined as never,
      undefined as never,
      { execute } as never,
      undefined as never,
    )

    await sut.updateHydrationEntry({ hydrationLogId: "log-1", hydrationEntryId: "entry-1" }, { amount: 300 })

    expect(execute).toHaveBeenCalledWith({ hydrationLogId: "log-1", hydrationEntryId: "entry-1", amount: 300 })
  })
})
