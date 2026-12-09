import { createIntegrationPrisma } from "../../../../../../test/support/create-integration-prisma"
import { PrismaCompletedWorkoutSessionRepository } from "./prisma-completed-workout-session.repository"

describe("PrismaCompletedWorkoutSessionRepository (integration)", () => {
  const { prisma, transactionContext } = createIntegrationPrisma()
  const repository = new PrismaCompletedWorkoutSessionRepository(prisma, transactionContext)
  let userId: string
  let workoutDayId: string

  beforeAll(() => prisma.$connect())

  beforeEach(async () => {
    const user = await prisma.user.create({
      data: {
        name: "Session Int",
        email: `session-${crypto.randomUUID()}@test.dev`,
        workoutPlans: {
          create: {
            name: "Plan",
            goal: "GAIN_MUSCLE",
            workoutDays: { create: { name: "Day", weekDay: "MONDAY", estimatedDurationInSeconds: 3600 } },
          },
        },
      },
      include: { workoutPlans: { include: { workoutDays: true } } },
    })

    userId = user.id
    workoutDayId = user.workoutPlans[0].workoutDays[0].id
  })

  afterEach(() => prisma.user.deleteMany({ where: { id: userId } }))

  afterAll(() => prisma.$disconnect())

  const input = (clientId: string | null) => ({
    userId,
    clientId,
    workoutDayId,
    startedAt: new Date("2026-01-10T10:00:00.000Z"),
    completedAt: new Date("2026-01-10T11:00:00.000Z"),
    totalRestedTimeInSeconds: 120,
    sets: [],
  })

  it("returns the stored session for concurrent creates with the same clientId", async () => {
    const clientId = crypto.randomUUID()

    const results = await Promise.all(Array.from({ length: 4 }, () => repository.create(input(clientId))))

    expect(new Set(results.map(session => session.id)).size).toBe(1)
    expect(await prisma.workoutSession.count({ where: { userId } })).toBe(1)
  })

  it("finds a completed session by clientId and by id", async () => {
    const clientId = crypto.randomUUID()
    const created = await repository.create(input(clientId))

    expect((await repository.findOneByClientId({ userId, clientId }))?.id).toBe(created.id)
    expect((await repository.findOneById({ userId, workoutSessionId: created.id }))?.id).toBe(created.id)
  })
})
