import { createIntegrationPrisma } from "../../../../../test/support/create-integration-prisma"
import { createIntegrationUser } from "../../../../../test/support/create-integration-user"
import { PrismaWeightLogRepository } from "./prisma-weight-log.repository"

describe("PrismaWeightLogRepository (integration)", () => {
  const { prisma, transactionContext } = createIntegrationPrisma()
  const repository = new PrismaWeightLogRepository(prisma, transactionContext)
  let userId: string

  beforeAll(() => prisma.$connect())

  beforeEach(async () => {
    userId = (await createIntegrationUser(prisma, "weight")).id
  })

  afterEach(() => prisma.user.deleteMany({ where: { id: userId } }))

  afterAll(() => prisma.$disconnect())

  it("keeps one log per day and updates the profile weight only for the latest day", async () => {
    await repository.upsert({ userId, date: new Date("2026-01-02"), weightInKg: 81 })
    await repository.upsert({ userId, date: new Date("2026-01-01"), weightInKg: 79 })
    await repository.upsert({ userId, date: new Date("2026-01-02"), weightInKg: 82 })

    const profile = await prisma.profile.findUniqueOrThrow({ where: { userId } })

    expect(await prisma.weightLog.count({ where: { userId } })).toBe(2)
    expect(profile.currentWeightInKg).toBe(82)
    expect((await repository.findLatestByUserId({ userId }))?.weightInKg).toBe(82)
  })

  it("lists logs inside the range in date order", async () => {
    for (const day of ["2026-01-03", "2026-01-01", "2026-01-02"]) {
      await repository.upsert({ userId, date: new Date(day), weightInKg: 80 })
    }

    const logs = await repository.findManyByUserId({
      userId,
      range: { from: new Date("2026-01-02"), to: new Date("2026-01-03") },
    })

    expect(logs.map(log => log.date.toISOString().slice(0, 10))).toEqual(["2026-01-02", "2026-01-03"])
  })

  it("accepts concurrent writes for the same day without failing", async () => {
    const results = await Promise.allSettled(
      [80, 81, 82, 83].map(weightInKg => repository.upsert({ userId, date: new Date("2026-01-05"), weightInKg })),
    )

    expect(results.filter(result => result.status === "rejected")).toHaveLength(0)
    expect(await prisma.weightLog.count({ where: { userId } })).toBe(1)
  })
})
