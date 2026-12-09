import type { ArgumentsHost } from "@nestjs/common"
import { BadRequestException, Logger } from "@nestjs/common"
import { FoodCatalogUnavailableError } from "src/modules/food/application/errors/food-catalog-unavailable.error"
import { HttpExceptionFilter } from "./http-exception.filter"

const makeSut = (exception: unknown) => {
  const response = { status: jest.fn().mockReturnThis(), send: jest.fn() }
  const host = { switchToHttp: () => ({ getResponse: () => response }) } as unknown as ArgumentsHost

  new HttpExceptionFilter().catch(exception, host)

  return response
}

describe("HttpExceptionFilter", () => {
  let errorSpy: jest.SpyInstance

  beforeEach(() => {
    errorSpy = jest.spyOn(Logger.prototype, "error").mockImplementation()
  })

  afterEach(() => jest.restoreAllMocks())

  it("logs the cause of a 500-mapped error without changing the response", () => {
    const cause = new TypeError("fetch failed: socket hang up")
    const response = makeSut(new FoodCatalogUnavailableError({ cause }))

    expect(response.status).toHaveBeenCalledWith(500)
    expect(response.send).toHaveBeenCalledWith({
      error: "INTERNAL_SERVER_ERROR",
      status: 500,
      message: "Não foi possível consultar o catálogo de alimentos agora. Tente novamente.",
      code: "FOOD_CATALOG_UNAVAILABLE",
    })
    expect(errorSpy).toHaveBeenCalledTimes(1)
    const logged = errorSpy.mock.calls.flat().join(" ")
    expect(logged).toContain("FOOD_CATALOG_UNAVAILABLE")
    expect(logged).toContain("fetch failed: socket hang up")
  })

  it("keeps logging unexpected errors and answering with the generic 500", () => {
    const response = makeSut(new Error("boom"))

    expect(response.send).toHaveBeenCalledWith(expect.objectContaining({ status: 500, code: "UNKNOWN_SERVER_ERROR" }))
    expect(errorSpy).toHaveBeenCalledTimes(1)
  })

  it("does not log client errors", () => {
    makeSut(new BadRequestException("invalid"))

    expect(errorSpy).not.toHaveBeenCalled()
  })
})
