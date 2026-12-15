import { ConfigService } from "@nestjs/config"
import { FoodCatalogUnavailableError } from "../../application/errors/food-catalog-unavailable.error"
import { REQUESTED_FIELDS } from "../constants/open-food-facts.constant"
import { makeProductBody, productBarcode, productNutriments } from "./fixtures/open-food-facts-product.fixture"
import { OpenFoodFactsFoodCatalog } from "./open-food-facts.provider"

const productUrl = "https://catalog.test/api/v2/product"
const userAgent = "MovfitTest/1.0"

const makeSut = () => {
  const configService = new ConfigService({
    OPEN_FOOD_FACTS_PRODUCT_URL: productUrl,
    OPEN_FOOD_FACTS_USER_AGENT: userAgent,
  })

  const fetchSpy = jest.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Unexpected fetch call"))
  const sut = new OpenFoodFactsFoodCatalog(configService)

  return { sut, fetchSpy }
}

const findWithBody = (body: unknown) => {
  const { sut, fetchSpy } = makeSut()
  fetchSpy.mockResolvedValueOnce(Response.json(body))

  return sut.findByBarcode(productBarcode)
}

const getProductRequest = async (barcode = productBarcode): Promise<Request> => {
  const { sut, fetchSpy } = makeSut()
  fetchSpy.mockResolvedValueOnce(new Response(null, { status: 404 }))

  await sut.findByBarcode(barcode)

  expect(fetchSpy).toHaveBeenCalledTimes(1)
  const [call] = fetchSpy.mock.calls

  if (!call) {
    throw new Error("Expected a request to Open Food Facts")
  }

  return new Request(...call)
}

describe("OpenFoodFactsFoodCatalog", () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  describe("findByBarcode", () => {
    describe("request", () => {
      it("should request the product by barcode with the configured fields", async () => {
        const request = await getProductRequest()
        const { origin, pathname, searchParams } = new URL(request.url)

        expect(request.method).toBe("GET")
        expect(origin + pathname).toBe(`${productUrl}/${productBarcode}`)
        expect(searchParams.get("fields")).toBe(REQUESTED_FIELDS.join(","))
      })

      it("should encode the barcode as a single path segment", async () => {
        const request = await getProductRequest("12/34?56#78")

        expect(new URL(request.url).pathname).toBe("/api/v2/product/12%2F34%3F56%2378")
      })

      it("should send the configured user agent and accept JSON", async () => {
        const request = await getProductRequest()

        expect(request.headers.get("User-Agent")).toBe(userAgent)
        expect(request.headers.get("Accept")).toBe("application/json")
      })
    })

    describe("product details", () => {
      it("should map a product with nutrients per 100 g", async () => {
        await expect(findWithBody(makeProductBody())).resolves.toEqual({
          barcode: productBarcode,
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
      })

      it("should use the barcode returned by the catalog when available", async () => {
        const body = { ...makeProductBody(), code: "07891000100103" }

        await expect(findWithBody(body)).resolves.toMatchObject({ barcode: body.code })
      })

      it("should use the requested barcode when the response omits the code", async () => {
        const { product } = makeProductBody()

        await expect(findWithBody({ product })).resolves.toMatchObject({ barcode: productBarcode })
      })

      it("should use the localized name when the default name is missing", async () => {
        const body = makeProductBody({ product_name: null })

        await expect(findWithBody(body)).resolves.toMatchObject({ name: "Creme de avelã Nutella" })
      })

      it("should return null when the product has no name", async () => {
        const body = makeProductBody({ product_name: null, product_name_pt: null })

        await expect(findWithBody(body)).resolves.toBeNull()
      })

      it("should use the general image when the front image is missing", async () => {
        const imageUrl = "https://images.openfoodfacts.org/product.jpg"
        const body = makeProductBody({ image_front_url: null, image_url: imageUrl })

        await expect(findWithBody(body)).resolves.toMatchObject({ coverImageUrl: imageUrl })
      })
    })

    describe("serving size", () => {
      it.each([
        { quantity: 25, unit: "g" },
        { quantity: 25, unit: "ml" },
        { quantity: 1000, unit: "g" },
      ])("should accept a serving of $quantity $unit", async ({ quantity, unit }) => {
        const body = makeProductBody({ serving_quantity: quantity, serving_quantity_unit: unit })

        await expect(findWithBody(body)).resolves.toMatchObject({ servingSizeInGrams: quantity })
      })

      it.each([
        { quantity: 2, unit: "oz" },
        { quantity: 0, unit: "g" },
        { quantity: 1001, unit: "g" },
      ])("should ignore a serving of $quantity $unit", async ({ quantity, unit }) => {
        const body = makeProductBody({ serving_quantity: quantity, serving_quantity_unit: unit })

        await expect(findWithBody(body)).resolves.toMatchObject({ servingSizeInGrams: null })
      })
    })

    describe("nutrients", () => {
      it("should convert kilojoules when kilocalories are missing", async () => {
        const nutriments = { ...productNutriments }
        delete nutriments["energy-kcal_100g"]
        nutriments["energy-kj_100g"] = 418.4

        await expect(findWithBody(makeProductBody({ nutriments }))).resolves.toMatchObject({ caloriesPer100g: 100 })
      })

      it("should prefer kilocalories when both energy units are present", async () => {
        const nutriments = { ...productNutriments, "energy-kj_100g": 418.4 }

        await expect(findWithBody(makeProductBody({ nutriments }))).resolves.toMatchObject({ caloriesPer100g: 539 })
      })

      it("should keep a product with zero calories and zero macronutrients", async () => {
        const body = makeProductBody({
          nutriments: { "energy-kcal_100g": 0, proteins_100g: 0, carbohydrates_100g: 0, fat_100g: 0 },
        })

        await expect(findWithBody(body)).resolves.toMatchObject({
          caloriesPer100g: 0,
          proteinsPer100g: 0,
          carbohydratesPer100g: 0,
          fatsPer100g: 0,
          fibersPer100g: null,
          totalSugarsPer100g: null,
          addedSugarsPer100g: null,
        })
      })

      it.each([
        "energy-kcal_100g",
        "proteins_100g",
        "carbohydrates_100g",
        "fat_100g",
      ])("should return null when %s is missing and has no fallback", async field => {
        const nutriments = { ...productNutriments }
        delete nutriments[field]

        await expect(findWithBody(makeProductBody({ nutriments }))).resolves.toBeNull()
      })

      it.each([-1, "abc"])("should return null when the protein value is %p", async value => {
        const nutriments = { ...productNutriments, proteins_100g: value }

        await expect(findWithBody(makeProductBody({ nutriments }))).resolves.toBeNull()
      })

      it("should return null when the product has no macronutrients", async () => {
        const body = makeProductBody({ nutriments: { "energy-kcal_100g": 539 } })

        await expect(findWithBody(body)).resolves.toBeNull()
      })
    })

    describe("missing products", () => {
      it("should return null when the response contains no product", async () => {
        await expect(findWithBody({ status: 0, status_verbose: "product not found" })).resolves.toBeNull()
      })

      it("should return null on HTTP 404 even if the response body is empty", async () => {
        const { sut, fetchSpy } = makeSut()
        fetchSpy.mockResolvedValueOnce(new Response(null, { status: 404 }))

        await expect(sut.findByBarcode("0000000000000")).resolves.toBeNull()
      })
    })

    describe("catalog errors", () => {
      it.each([400, 429, 500, 503])("should throw FoodCatalogUnavailableError on HTTP %i", async status => {
        const { sut, fetchSpy } = makeSut()
        fetchSpy.mockResolvedValueOnce(Response.json({}, { status }))

        await expect(sut.findByBarcode(productBarcode)).rejects.toBeInstanceOf(FoodCatalogUnavailableError)
      })

      it("should throw FoodCatalogUnavailableError when fetch rejects", async () => {
        const { sut, fetchSpy } = makeSut()
        fetchSpy.mockRejectedValueOnce(new TypeError("fetch failed"))

        await expect(sut.findByBarcode(productBarcode)).rejects.toBeInstanceOf(FoodCatalogUnavailableError)
      })

      it("should throw FoodCatalogUnavailableError when the response is not valid JSON", async () => {
        const { sut, fetchSpy } = makeSut()
        fetchSpy.mockResolvedValueOnce(new Response("<html>bad gateway</html>", { status: 200 }))

        await expect(sut.findByBarcode(productBarcode)).rejects.toBeInstanceOf(FoodCatalogUnavailableError)
      })
    })
  })
})
