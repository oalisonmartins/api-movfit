import { ConfigService } from "@nestjs/config"
import { FoodCatalogUnavailableError } from "../../application/errors/food-catalog-unavailable.error"
import {
  chickenBreast,
  foodWithoutMacros,
  riceNoodles,
  type UsdaFoodFixture,
} from "./fixtures/usda-food-data-central.fixture"
import { USDAFoodDataCentralCatalog } from "./usda-food-data-central.provider"

const searchUrl = "https://api.nal.usda.gov/fdc/v1/foods/search"
const searchInput = {
  query: "rice",
  limit: 5,
}

const makeSut = (apiKey = "usda-key") => {
  const configService = new ConfigService({
    USDA_API_KEY: apiKey,
    USDA_FOOD_SEARCH_URL: searchUrl,
  })

  const fetchSpy = jest.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Unexpected fetch call"))
  const sut = new USDAFoodDataCentralCatalog(configService)

  return { sut, fetchSpy }
}

const searchWithFoods = (...foods: UsdaFoodFixture[]) => {
  const { sut, fetchSpy } = makeSut()
  fetchSpy.mockResolvedValueOnce(Response.json({ foods }))

  return sut.search(searchInput)
}

const getSearchRequest = async (): Promise<Request> => {
  const { sut, fetchSpy } = makeSut()
  fetchSpy.mockResolvedValueOnce(Response.json({ foods: [] }))

  await sut.search(searchInput)

  expect(fetchSpy).toHaveBeenCalledTimes(1)
  const [call] = fetchSpy.mock.calls
  if (!call) throw new Error("Expected a request to the USDA API")

  return new Request(...call)
}

describe("USDAFoodDataCentralCatalog", () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  describe("search", () => {
    it("should map nutrients per 100 g", async () => {
      await expect(searchWithFoods(riceNoodles)).resolves.toEqual([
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
      ])
    })

    it("should skip foods without macronutrients and preserve the order of valid foods", async () => {
      const foods = await searchWithFoods(riceNoodles, foodWithoutMacros, chickenBreast)

      expect(foods).toMatchObject([
        { externalId: "168914", name: "Rice noodles, cooked" },
        { externalId: "2727569", name: "Chicken, breast, meat and skin, raw" },
      ])
    })

    it("should return an empty list when the API returns no foods", async () => {
      await expect(searchWithFoods()).resolves.toEqual([])
    })

    it("should clamp negative carbohydrates to zero and preserve the other macros", async () => {
      await expect(searchWithFoods(chickenBreast)).resolves.toMatchObject([
        { carbohydratesPer100g: 0, proteinsPer100g: 21.4, fatsPer100g: 4.78 },
      ])
    })

    it("should distinguish missing fiber from zero sugar", async () => {
      await expect(searchWithFoods(chickenBreast)).resolves.toMatchObject([
        { fibersPer100g: null, totalSugarsPer100g: 0 },
      ])
    })

    it("should use kcal even when kJ appears after it", async () => {
      const food = { ...riceNoodles, foodNutrients: [...riceNoodles.foodNutrients].reverse() }

      await expect(searchWithFoods(food)).resolves.toMatchObject([{ caloriesPer100g: 108 }])
    })

    it("should prefer nutrient 2048 over 2047", async () => {
      await expect(searchWithFoods(chickenBreast)).resolves.toMatchObject([{ caloriesPer100g: 133 }])
    })

    it("should still prefer 2048 when it appears first and has a lower value", async () => {
      const food = {
        ...chickenBreast,
        foodNutrients: [
          ...chickenBreast.foodNutrients.filter(nutrient => nutrient.unitName !== "KCAL"),
          { nutrientId: 2048, unitName: "KCAL", value: 120 },
          { nutrientId: 2047, unitName: "KCAL", value: 127 },
        ],
      }

      await expect(searchWithFoods(food)).resolves.toMatchObject([{ caloriesPer100g: 120 }])
    })

    it("should send the query and page size as search parameters", async () => {
      const request = await getSearchRequest()
      const { origin, pathname, searchParams } = new URL(request.url)

      expect(origin + pathname).toBe(searchUrl)
      expect(searchParams.get("query")).toBe(searchInput.query)
      expect(searchParams.get("pageSize")).toBe(String(searchInput.limit))
    })

    it("should use the default USDA search URL when no URL override is configured", async () => {
      const configService = new ConfigService({ USDA_API_KEY: "usda-key" })
      const fetchSpy = jest.spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json({ foods: [] }))
      const sut = new USDAFoodDataCentralCatalog(configService)

      await sut.search(searchInput)

      const [call] = fetchSpy.mock.calls
      if (!call) throw new Error("Expected a request to the USDA API")

      const request = new Request(...call)
      const { origin, pathname } = new URL(request.url)

      expect(origin + pathname).toBe(searchUrl)
    })

    it("should prefer a configured USDA search URL", async () => {
      const configuredSearchUrl = "https://api.example.test/custom/search"
      const configService = new ConfigService({
        USDA_API_KEY: "usda-key",
        USDA_FOOD_SEARCH_URL: configuredSearchUrl,
      })
      const fetchSpy = jest.spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json({ foods: [] }))
      const sut = new USDAFoodDataCentralCatalog(configService)

      await sut.search(searchInput)

      const [call] = fetchSpy.mock.calls
      if (!call) throw new Error("Expected a request to the USDA API")

      const request = new Request(...call)
      const { origin, pathname } = new URL(request.url)

      expect(origin + pathname).toBe(configuredSearchUrl)
    })

    it("should send the API key only in the X-Api-Key header", async () => {
      const request = await getSearchRequest()

      expect(request.headers.get("X-Api-Key")).toBe("usda-key")
      expect(new URL(request.url).searchParams.has("api_key")).toBe(false)
      expect(request.url).not.toContain("usda-key")
    })

    it("should skip the request and return an empty list when the API key is empty", async () => {
      const { sut, fetchSpy } = makeSut("")

      await expect(sut.search(searchInput)).resolves.toEqual([])
      expect(fetchSpy).not.toHaveBeenCalled()
    })

    it("should skip the request and return an empty list when the API key is missing", async () => {
      const configService = new ConfigService({ USDA_FOOD_SEARCH_URL: searchUrl })
      const fetchSpy = jest.spyOn(globalThis, "fetch")
      const sut = new USDAFoodDataCentralCatalog(configService)

      await expect(sut.search(searchInput)).resolves.toEqual([])
      expect(fetchSpy).not.toHaveBeenCalled()
    })

    it.each([
      400, 401, 429, 500, 503,
    ])("should throw FoodCatalogUnavailableError when the API returns HTTP %i", async status => {
      const { sut, fetchSpy } = makeSut()
      fetchSpy.mockResolvedValueOnce(Response.json({}, { status }))

      await expect(sut.search(searchInput)).rejects.toBeInstanceOf(FoodCatalogUnavailableError)
    })

    it("should throw FoodCatalogUnavailableError when fetch rejects", async () => {
      const { sut, fetchSpy } = makeSut()
      fetchSpy.mockRejectedValueOnce(new Error("timeout"))

      await expect(sut.search(searchInput)).rejects.toBeInstanceOf(FoodCatalogUnavailableError)
    })
  })
})
