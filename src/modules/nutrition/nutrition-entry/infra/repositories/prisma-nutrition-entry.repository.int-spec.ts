import { createIntegrationPrisma } from "../../../../../../test/support/create-integration-prisma"
import { createIntegrationUser } from "../../../../../../test/support/create-integration-user"
import { PrismaNutritionEntryRepository } from "./prisma-nutrition-entry.repository"

describe("PrismaNutritionEntryRepository (integration)", () => {
  const { prisma, transactionContext } = createIntegrationPrisma()
  const repository = new PrismaNutritionEntryRepository(prisma, transactionContext)
  const logDate = new Date("2026-01-10")
  let userId: string
  let foodId: string
  let dietId: string
  let mealId: string

  beforeAll(() => prisma.$connect())

  beforeEach(async () => {
    userId = (await createIntegrationUser(prisma, "nutrition-entry")).id
    foodId = (
      await prisma.food.create({
        data: {
          name: { "pt-BR": ["Arroz"], "en-US": ["Rice"] },
          source: "TACO",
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
        user: { connect: { id: userId } },
        macroTarget: { connect: { id: macroTarget.id } },
        name: "Diet",
        goal: "MAINTENANCE",
        meals: { create: { userId, name: "Lunch", scheduledTimeInSeconds: 43200 } },
      },
      include: { meals: true },
    })
    dietId = diet.id
    mealId = diet.meals[0].id
  })

  afterEach(async () => {
    await prisma.user.deleteMany({ where: { id: userId } })
    await prisma.food.deleteMany({ where: { id: foodId } })
  })

  afterAll(() => prisma.$disconnect())

  const input = (calories: number) => ({
    userId,
    language: "pt-BR",
    consumedAt: new Date("2026-01-10T12:00:00.000Z"),
    logDate,
    amountConsumedInGrams: 100,
    foodId,
    dietId,
    mealId,
    calories,
    carbohydratesInGrams: 10,
    proteinsInGrams: 2,
    fatsInGrams: 1,
    fibersInGrams: null,
    addedSugarsInGrams: null,
    totalSugarsInGrams: null,
  })

  it("creates an entry with the resolved food name and the day totals", async () => {
    const entry = await repository.create(input(100))

    expect(entry.food.name).toBe("Arroz")

    const log = await prisma.nutritionLog.findUniqueOrThrow({ where: { userId_date: { userId, date: logDate } } })

    expect(log.totalCalories).toBe(100)
    expect(log.totalProteinsInGrams).toBe(2)
  })

  it("keeps the day totals equal to the sum of concurrent entries", async () => {
    const results = await Promise.allSettled([10, 20, 30, 40].map(calories => repository.create(input(calories))))

    expect(results.filter(result => result.status === "rejected")).toHaveLength(0)

    const log = await prisma.nutritionLog.findUniqueOrThrow({ where: { userId_date: { userId, date: logDate } } })

    expect(log.totalCalories).toBe(100)
    expect(await prisma.nutritionLog.count({ where: { userId } })).toBe(1)
  })

  it("lists entries newest first", async () => {
    await repository.create({ ...input(10), consumedAt: new Date("2026-01-10T08:00:00.000Z") })
    await repository.create({ ...input(20), consumedAt: new Date("2026-01-10T18:00:00.000Z") })

    const entries = await repository.findMany({
      userId,
      consumedAt: { gte: new Date("2026-01-10T00:00:00.000Z"), lt: new Date("2026-01-11T00:00:00.000Z") },
    })

    expect(entries.map(entry => entry.calories)).toEqual([20, 10])
  })
})
