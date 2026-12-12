import { createIntegrationPrisma } from "../../../../../../test/support/create-integration-prisma"
import { createIntegrationUser } from "../../../../../../test/support/create-integration-user"
import { PrismaMealRepository } from "./prisma-meal.repository"

describe("PrismaMealRepository (integration)", () => {
  const { prisma, transactionContext } = createIntegrationPrisma()
  const repository = new PrismaMealRepository(prisma, transactionContext)
  let userId: string
  let dietId: string
  let mealId: string
  let foodId: string

  beforeAll(() => prisma.$connect())

  beforeEach(async () => {
    userId = (await createIntegrationUser(prisma, "meal")).id
    foodId = (
      await prisma.food.create({
        data: {
          name: { "pt-BR": ["Arroz"] },
          source: "GENERIC",
          caloriesPer100g: 130,
          proteinsPer100g: 2.5,
          carbohydratesPer100g: 28,
          fatsPer100g: 0.3,
        },
      })
    ).id
    const macroTarget = await prisma.macroTarget.create({
      data: {
        userId,
        calories: 2000,
        proteinsInGrams: 150,
        carbohydratesInGrams: 200,
        fatsInGrams: 60,
        fibersInGrams: 30,
        totalSugarsInGrams: 50,
        addedSugarsInGrams: 25,
      },
    })
    const diet = await prisma.diet.create({
      data: {
        userId,
        macroTargetId: macroTarget.id,
        goal: "MAINTENANCE",
        meals: {
          create: [
            { userId, name: "Dinner", scheduledTimeInSeconds: 72000 },
            { userId, name: "Breakfast", scheduledTimeInSeconds: 28800 },
          ],
        },
      },
      include: { meals: true },
    })
    dietId = diet.id
    mealId = diet.meals.find(meal => meal.name === "Breakfast")?.id ?? ""
  })

  afterEach(async () => {
    await prisma.user.deleteMany({ where: { id: userId } })
    await prisma.food.deleteMany({ where: { id: foodId } })
  })

  afterAll(() => prisma.$disconnect())

  const macros = (value: number) => ({
    totalCalories: value,
    totalProteinsInGrams: 0,
    totalCarbohydratesInGrams: 0,
    totalFatsInGrams: 0,
    totalFibersInGrams: 0,
    totalAddedSugarsInGrams: 0,
    totalSugarsInGrams: 0,
  })

  const buildNewRecipe = () => ({
    name: "Bowl",
    description: null,
    coverImageUrl: null,
    category: null,
    ingredientFoods: [
      {
        foodId,
        amountInGrams: 100,
        calories: 130,
        proteinsInGrams: 2,
        carbohydratesInGrams: 28,
        fatsInGrams: 0,
        fibersInGrams: null,
        addedSugarsInGrams: null,
        totalSugarsInGrams: null,
      },
    ],
  })

  it("lists meals of a diet by schedule and finds by id only for the owner", async () => {
    const meals = await repository.findManyByDietId({ language: "pt-BR", userId, dietId })

    expect(meals.map(meal => meal.name)).toEqual(["Breakfast", "Dinner"])
    expect(await repository.findById({ userId, mealId })).not.toBeNull()
    expect(await repository.findById({ userId: crypto.randomUUID(), mealId })).toBeNull()
  })

  it("adds a new recipe to a meal and increments the diet totals, then removes it", async () => {
    const mealRecipe = await repository.createRecipe({
      userId,
      mealId,
      source: { newRecipe: buildNewRecipe() },
      dietTotalMacrosIncrement: macros(130),
    })

    expect((await prisma.diet.findUniqueOrThrow({ where: { id: dietId } })).totalCalories).toBe(130)

    await repository.deleteRecipe({
      userId,
      mealId,
      recipeId: mealRecipe.recipeId,
      dietTotalMacrosIncrement: macros(-130),
    })

    expect((await prisma.diet.findUniqueOrThrow({ where: { id: dietId } })).totalCalories).toBe(0)
    expect(await prisma.mealRecipe.count({ where: { mealId } })).toBe(0)
  })

  it("rolls back the recipe when the meal belongs to another user", async () => {
    await expect(
      repository.createRecipe({
        userId: crypto.randomUUID(),
        mealId,
        source: { newRecipe: buildNewRecipe() },
        dietTotalMacrosIncrement: macros(130),
      }),
    ).rejects.toThrow()

    expect(await prisma.recipe.count({ where: { userId } })).toBe(0)
  })
})
