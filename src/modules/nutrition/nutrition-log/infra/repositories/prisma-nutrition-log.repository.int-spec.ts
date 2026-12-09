import { createIntegrationPrisma } from "../../../../../../test/support/create-integration-prisma"
import { createIntegrationUser } from "../../../../../../test/support/create-integration-user"
import { PrismaNutritionLogRepository } from "./prisma-nutrition-log.repository"

describe("PrismaNutritionLogRepository (integration)", () => {
  const { prisma, transactionContext } = createIntegrationPrisma()
  const repository = new PrismaNutritionLogRepository(prisma, transactionContext)
  const date = new Date("2026-01-10")
  let userId: string

  beforeAll(() => prisma.$connect())

  beforeEach(async () => {
    userId = (await createIntegrationUser(prisma, "nutrition-log")).id
  })

  afterEach(() => prisma.user.deleteMany({ where: { id: userId } }))

  afterAll(() => prisma.$disconnect())

  it("creates and finds the log of a day", async () => {
    const created = await repository.create(userId, date)

    expect((await repository.findOne(userId, date))?.id).toBe(created.id)
    expect(await repository.findOne(userId, new Date("2026-01-11"))).toBeNull()
  })

  it("keeps a single log when the same day is created concurrently", async () => {
    const results = await Promise.allSettled(Array.from({ length: 4 }, () => repository.create(userId, date)))

    expect(results.filter(result => result.status === "rejected")).toHaveLength(0)
    expect(await prisma.nutritionLog.count({ where: { userId } })).toBe(1)
  })
})
