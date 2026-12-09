import { createIntegrationPrisma } from "../../../../../../test/support/create-integration-prisma"
import { PrismaHydrationLogRepository } from "../../../hydration-log/infra/repositories/prisma-hydration-log.repository"
import { PrismaHydrationEntryRepository } from "./prisma-hydration-entry.repository"

describe("PrismaHydrationEntryRepository (integration)", () => {
  const { prisma, transactionContext } = createIntegrationPrisma()
  const entries = new PrismaHydrationEntryRepository(prisma, transactionContext)
  const logs = new PrismaHydrationLogRepository(prisma, transactionContext)
  const date = new Date("2026-01-10T00:00:00.000Z")
  let userId: string

  beforeAll(() => prisma.$connect())

  beforeEach(async () => {
    const user = await prisma.user.create({
      data: { name: "Hydration Int", email: `hydration-${crypto.randomUUID()}@test.dev` },
    })
    userId = user.id
  })

  afterEach(() => prisma.user.deleteMany({ where: { id: userId } }))

  afterAll(() => prisma.$disconnect())

  const createLog = (day = date) =>
    logs.create({ userId, data: { date: day, dailyGoalInMl: 2000 } } as Parameters<typeof logs.create>[0])

  const total = async (id: string) => (await prisma.hydrationLog.findUniqueOrThrow({ where: { id } })).totalConsumedInMl

  it("concurrent first writes of a day return the same log", async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => createLog()))

    expect(new Set(results.map(log => log.id)).size).toBe(1)
    expect(await prisma.hydrationLog.count({ where: { userId } })).toBe(1)
  })

  it("concurrent updates keep totalConsumedInMl equal to the sum of entries", async () => {
    const log = await createLog()
    const created = await Promise.all(
      [100, 200, 300].map(amountInMl =>
        entries.create({ userId, hydrationLogId: log.id, amountInMl, consumedAt: new Date() }),
      ),
    )

    await Promise.all(
      created.map((entry, index) =>
        entries.update({
          userId,
          hydrationEntryId: entry.id,
          fromHydrationLogId: log.id,
          toHydrationLogId: log.id,
          amountInMl: 500 + index,
          consumedAt: new Date(),
        }),
      ),
    )

    const sum = await prisma.hydrationEntry.aggregate({ where: { hydrationLogId: log.id }, _sum: { amountInMl: true } })
    expect(await total(log.id)).toBe(sum._sum.amountInMl)
  })

  it("moving entries between logs concurrently keeps both totals consistent", async () => {
    const first = await createLog()
    const second = await createLog(new Date("2026-01-11T00:00:00.000Z"))
    const entry = await entries.create({ userId, hydrationLogId: first.id, amountInMl: 250, consumedAt: new Date() })

    await entries.update({
      userId,
      hydrationEntryId: entry.id,
      fromHydrationLogId: first.id,
      toHydrationLogId: second.id,
      consumedAt: new Date(),
    })

    expect(await total(first.id)).toBe(0)
    expect(await total(second.id)).toBe(250)
  })

  it("delete decrements the log total", async () => {
    const log = await createLog()
    const entry = await entries.create({ userId, hydrationLogId: log.id, amountInMl: 400, consumedAt: new Date() })

    await entries.delete({ userId, hydrationEntryId: entry.id, hydrationLogId: log.id })

    expect(await total(log.id)).toBe(0)
  })
})
