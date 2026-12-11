import { createIntegrationPrisma } from "../../../../../test/support/create-integration-prisma"
import { createIntegrationUser } from "../../../../../test/support/create-integration-user"
import { PrismaDietRepository } from "./prisma-diet.repository"

describe("PrismaDietRepository (integration)", () => {
  const { prisma, transactionContext } = createIntegrationPrisma()
  const repository = new PrismaDietRepository(prisma, transactionContext)
  let userId: string

  beforeAll(() => prisma.$connect())

  beforeEach(async () => {
    userId = (await createIntegrationUser(prisma, "diet")).id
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

    for (let index = 0; index < 5; index++) {
      await prisma.diet.create({
        data: {
          userId,
          macroTargetId: macroTarget.id,
          goal: "MAINTENANCE",
          name: `Diet ${index}`,
          isActive: index === 0,
          createdAt: new Date(Date.UTC(2026, 0, 10 + index)),
        },
      })
    }
  })

  afterEach(() => prisma.user.deleteMany({ where: { id: userId } }))

  afterAll(() => prisma.$disconnect())

  it("pages diets newest first without overlap", async () => {
    const first = await repository.findMany(userId, undefined, { limit: 2, offset: 0 })
    const second = await repository.findMany(userId, undefined, { limit: 2, offset: 2 })
    const third = await repository.findMany(userId, undefined, { limit: 2, offset: 4 })

    expect([...first, ...second, ...third].map(diet => diet.name)).toEqual([
      "Diet 4",
      "Diet 3",
      "Diet 2",
      "Diet 1",
      "Diet 0",
    ])
  })

  it("filters by active state", async () => {
    expect(await repository.findMany(userId, true)).toHaveLength(1)
    expect(await repository.findMany(userId, false)).toHaveLength(4)
  })

  it("updates only the name and keeps the meals when no meals are given", async () => {
    const diet = await prisma.diet.findFirstOrThrow({ where: { userId, isActive: true } })
    await prisma.meal.create({ data: { userId, dietId: diet.id, name: "Almoço", scheduledTimeInSeconds: 43200 } })

    const updatedDiet = await repository.update(userId, diet.id, { name: "Renamed" })

    expect(updatedDiet.name).toBe("Renamed")
    expect(updatedDiet.totalCalories).toBe(diet.totalCalories)
    expect(await prisma.meal.count({ where: { dietId: diet.id } })).toBe(1)
  })
})
