import type { ConfigService } from "@nestjs/config"
import { FoodCatalogUnavailableError } from "../../application/errors/food-catalog-unavailable.error"
import { UsdaFoodDataCentralCatalog } from "./usda-food-data-central.provider"

const searchBody = {
  foods: [
    {
      fdcId: 168914,
      description: "Rice noodles, cooked",
      foodNutrients: [
        { nutrientId: 1003, unitName: "G", value: 1.79 },
        { nutrientId: 1004, unitName: "G", value: 0.2 },
        { nutrientId: 1005, unitName: "G", value: 24 },
        { nutrientId: 1062, unitName: "kJ", value: 454 },
        { nutrientId: 1008, unitName: "KCAL", value: 108 },
        { nutrientId: 1079, unitName: "G", value: 1 },
        { nutrientId: 2000, unitName: "G", value: 0.03 },
      ],
    },
    {
      fdcId: 2727569,
      description: "Chicken, breast, meat and skin, raw",
      foodNutrients: [
        { nutrientId: 1003, unitName: "G", value: 21.4 },
        { nutrientId: 1004, unitName: "G", value: 4.78 },
        { nutrientId: 1005, unitName: "G", value: -0.428 },
        { nutrientId: 2047, unitName: "KCAL", value: 127 },
        { nutrientId: 2048, unitName: "KCAL", value: 133 },
        { nutrientId: 1063, unitName: "G", value: 0 },
      ],
    },
    {
      fdcId: 1,
      description: "Food without macros",
      foodNutrients: [{ nutrientId: 1008, unitName: "KCAL", value: 50 }],
    },
  ],
}

const makeResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

const makeSut = (apiKey = "usda-key") => {
  const configService = { get: jest.fn().mockReturnValue(apiKey) } as unknown as ConfigService
  const fetchSpy = jest.spyOn(global, "fetch")

  return { sut: new UsdaFoodDataCentralCatalog(configService), fetchSpy }
}

describe("UsdaFoodDataCentralCatalog", () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("maps foods with nutrients per 100 g", async () => {
    const { sut, fetchSpy } = makeSut()
    fetchSpy.mockResolvedValue(makeResponse(200, searchBody))

    await expect(sut.search({ query: "rice", limit: 5 })).resolves.toEqual([
      {
        externalId: "168914",
        name: "Rice noodles, cooked",
        caloriesPer100g: 108,
        proteinsPer100g: 1.79,
        carbohydratesPer100g: 24,
        fatsPer100g: 0.2,
        fibersPer100g: 1,
        totalSugarsPer100g: 0.03,
      },
      {
        externalId: "2727569",
        name: "Chicken, breast, meat and skin, raw",
        caloriesPer100g: 133,
        proteinsPer100g: 21.4,
        carbohydratesPer100g: 0,
        fatsPer100g: 4.78,
        fibersPer100g: null,
        totalSugarsPer100g: 0,
      },
    ])

    const [url, init] = fetchSpy.mock.calls[0]
    const requestUrl = new URL(String(url))
    expect(requestUrl.searchParams.get("query")).toBe("rice")
    expect(requestUrl.searchParams.get("pageSize")).toBe("5")
    expect(requestUrl.searchParams.get("api_key")).toBeNull()
    expect(init?.headers).toMatchObject({ "X-Api-Key": "usda-key" })
  })

  it("returns no foods without an api key", async () => {
    const { sut, fetchSpy } = makeSut("")

    await expect(sut.search({ query: "rice", limit: 5 })).resolves.toEqual([])
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it("throws when the api fails", async () => {
    const { sut, fetchSpy } = makeSut()
    fetchSpy.mockResolvedValue(makeResponse(429, {}))

    await expect(sut.search({ query: "rice", limit: 5 })).rejects.toBeInstanceOf(FoodCatalogUnavailableError)
  })

  it("throws when the request does not complete", async () => {
    const { sut, fetchSpy } = makeSut()
    fetchSpy.mockRejectedValue(new Error("timeout"))

    await expect(sut.search({ query: "rice", limit: 5 })).rejects.toBeInstanceOf(FoodCatalogUnavailableError)
  })
})
