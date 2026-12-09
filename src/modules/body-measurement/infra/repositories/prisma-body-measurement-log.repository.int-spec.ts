import { createIntegrationPrisma } from "../../../../../test/support/create-integration-prisma"
import { createIntegrationUser } from "../../../../../test/support/create-integration-user"
import { PrismaBodyMeasurementLogRepository } from "./prisma-body-measurement-log.repository"

describe("PrismaBodyMeasurementLogRepository (integration)", () => {
  const { prisma, transactionContext } = createIntegrationPrisma()
  const repository = new PrismaBodyMeasurementLogRepository(prisma, transactionContext)
  const date = new Date("2026-01-10")
  let userId: string

  beforeAll(() => prisma.$connect())

  beforeEach(async () => {
    userId = (await createIntegrationUser(prisma, "body")).id
  })

  afterEach(() => prisma.user.deleteMany({ where: { id: userId } }))

  afterAll(() => prisma.$disconnect())

  it("stores measurements of a day and updates a site in place", async () => {
    await repository.upsert({ userId, date, measurements: [{ site: "NECK", valueInCm: 38 }] })
    await repository.upsert({ userId, date, measurements: [{ site: "NECK", valueInCm: 39 }] })

    const log = await repository.findOneByDate({ userId, date })

    expect(log?.bodyMeasurementEntries).toHaveLength(1)
    expect(log?.bodyMeasurementEntries[0].valueInCm).toBe(39)
    expect((await repository.findLatestByUserId({ userId }))?.id).toBe(log?.id)
  })

  it("accepts concurrent writes for the same day", async () => {
    const results = await Promise.allSettled(
      [38, 39, 40, 41].map(valueInCm =>
        repository.upsert({ userId, date, measurements: [{ site: "NECK", valueInCm }] }),
      ),
    )

    expect(results.filter(result => result.status === "rejected")).toHaveLength(0)
    expect(await prisma.bodyMeasurementLog.count({ where: { userId } })).toBe(1)
    expect(await prisma.bodyMeasurementEntry.count({ where: { userId } })).toBe(1)
  })
})
