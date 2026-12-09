import type { ConfigService } from "@nestjs/config"
import { FoodCatalogUnavailableError } from "../../application/errors/food-catalog-unavailable.error"
import { OpenFoodFactsFoodCatalog } from "./open-food-facts.provider"

const productBody = {
  code: "7891000100103",
  status: 1,
  product: {
    product_name: "Nutella",
    product_name_pt: "Creme de avelã Nutella",
    brands: "Ferrero, Nutella",
    image_front_url: "https://images.openfoodfacts.org/front.jpg",
    nutriscore_grade: "E",
    serving_quantity: "15",
    serving_quantity_unit: "g",
    nutriments: {
      "energy-kcal_100g": 539,
      proteins_100g: "6.3",
      carbohydrates_100g: 57.5,
      fat_100g: 30.9,
      fiber_100g: 3.4,
      sugars_100g: 56.3,
    },
  },
}

const makeResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

const makeSut = () => {
  const configService = { get: jest.fn().mockReturnValue("MovfitTest/1.0") } as unknown as ConfigService
  const fetchSpy = jest.spyOn(global, "fetch")

  return { sut: new OpenFoodFactsFoodCatalog(configService), fetchSpy }
}

describe("OpenFoodFactsFoodCatalog", () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("maps a product with nutrients per 100 g", async () => {
    const { sut, fetchSpy } = makeSut()
    fetchSpy.mockResolvedValue(makeResponse(200, productBody))

    await expect(sut.findByBarcode("7891000100103")).resolves.toEqual({
      barcode: "7891000100103",
      name: "Nutella",
      localizedNames: { pt: "Creme de avelã Nutella" },
      brand: "Ferrero",
      coverImageUrl: "https://images.openfoodfacts.org/front.jpg",
      nutriScore: "e",
      caloriesPer100g: 539,
      proteinsPer100g: 6.3,
      carbohydratesPer100g: 57.5,
      fatsPer100g: 30.9,
      fibersPer100g: 3.4,
      totalSugarsPer100g: 56.3,
      addedSugarsPer100g: null,
      servingSizeInGrams: 15,
    })

    const [requestedUrl, requestInit] = fetchSpy.mock.calls[0]
    expect(String(requestedUrl)).toContain("/api/v2/product/7891000100103")
    expect(requestInit?.headers).toMatchObject({ "User-Agent": "MovfitTest/1.0" })
  })

  it("ignores servings that are not measured in grams or milliliters", async () => {
    const { sut, fetchSpy } = makeSut()
    fetchSpy.mockResolvedValue(
      makeResponse(200, {
        ...productBody,
        product: { ...productBody.product, serving_quantity: 2, serving_quantity_unit: "oz" },
      }),
    )

    await expect(sut.findByBarcode("7891000100103")).resolves.toEqual(
      expect.objectContaining({ servingSizeInGrams: null }),
    )
  })

  it("converts kilojoules when the product has no kilocalories", async () => {
    const { sut, fetchSpy } = makeSut()
    const { "energy-kcal_100g": _kilocalories, ...nutriments } = productBody.product.nutriments
    fetchSpy.mockResolvedValue(
      makeResponse(200, {
        ...productBody,
        product: { ...productBody.product, nutriments: { ...nutriments, "energy-kj_100g": 418.4 } },
      }),
    )

    await expect(sut.findByBarcode("7891000100103")).resolves.toMatchObject({ caloriesPer100g: 100 })
  })

  it("treats a product without macros as not found", async () => {
    const { sut, fetchSpy } = makeSut()
    fetchSpy.mockResolvedValue(
      makeResponse(200, {
        ...productBody,
        product: { ...productBody.product, nutriments: { "energy-kcal_100g": 539 } },
      }),
    )

    await expect(sut.findByBarcode("7891000100103")).resolves.toBeNull()
  })

  it("returns null when the product does not exist", async () => {
    const { sut, fetchSpy } = makeSut()
    fetchSpy.mockResolvedValue(makeResponse(404, { status: 0, status_verbose: "product not found" }))

    await expect(sut.findByBarcode("0000000000000")).resolves.toBeNull()
  })

  it("throws when the catalog fails or cannot be reached", async () => {
    const { sut, fetchSpy } = makeSut()
    fetchSpy.mockResolvedValueOnce(makeResponse(503, {}))
    fetchSpy.mockRejectedValueOnce(new TypeError("fetch failed"))

    await expect(sut.findByBarcode("7891000100103")).rejects.toBeInstanceOf(FoodCatalogUnavailableError)
    await expect(sut.findByBarcode("7891000100103")).rejects.toBeInstanceOf(FoodCatalogUnavailableError)
  })

  it("throws FoodCatalogUnavailableError when the response is not valid JSON", async () => {
    const { sut, fetchSpy } = makeSut()
    fetchSpy.mockResolvedValue(new Response("<html>bad gateway</html>", { status: 200 }))

    await expect(sut.findByBarcode("7891000100103")).rejects.toBeInstanceOf(FoodCatalogUnavailableError)
  })
})
