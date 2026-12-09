import { createIntegrationPrisma } from "../../../../../../test/support/create-integration-prisma"
import { PrismaWorkoutSessionRepository } from "./prisma-workout-session.repository"

describe("PrismaWorkoutSessionRepository (integration)", () => {
  const { prisma, transactionContext } = createIntegrationPrisma()
  const repository = new PrismaWorkoutSessionRepository(prisma, transactionContext)
  let userId: string
  let workoutPlanId: string
  let workoutDayId: string

  beforeAll(() => prisma.$connect())

  beforeEach(async () => {
    const user = await prisma.user.create({
      data: {
        name: "Session Plan Int",
        email: `session-plan-${crypto.randomUUID()}@test.dev`,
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
    workoutPlanId = user.workoutPlans[0].id
    workoutDayId = user.workoutPlans[0].workoutDays[0].id
  })

  afterEach(() => prisma.user.deleteMany({ where: { id: userId } }))

  afterAll(() => prisma.$disconnect())

  it("returns only completed sessions inside the period, ordered by completion", async () => {
    const at = (day: number) => new Date(`2026-01-${String(day).padStart(2, "0")}T10:00:00.000Z`)

    await prisma.workoutSession.create({
      data: { userId, workoutDayId, clientId: "late", startedAt: at(12), completedAt: at(12) },
    })
    await prisma.workoutSession.create({
      data: { userId, workoutDayId, clientId: "early", startedAt: at(10), completedAt: at(10) },
    })
    await prisma.workoutSession.create({
      data: { userId, workoutDayId, clientId: "outside", startedAt: at(20), completedAt: at(20) },
    })
    await prisma.workoutSession.create({ data: { userId, workoutDayId, clientId: "open", startedAt: at(11) } })

    const sessions = await repository.findManyCompletedByPeriod({
      userId,
      workoutPlanId,
      from: at(1),
      to: at(15),
    })

    expect(sessions.map(session => session.completedAt)).toEqual([at(10), at(12)])
  })

  it("does not return sessions of another user", async () => {
    await prisma.workoutSession.create({
      data: { userId, workoutDayId, startedAt: new Date("2026-01-10"), completedAt: new Date("2026-01-10") },
    })

    const sessions = await repository.findManyCompletedByPeriod({
      userId: crypto.randomUUID(),
      workoutPlanId,
      from: new Date("2026-01-01"),
      to: new Date("2026-02-01"),
    })

    expect(sessions).toHaveLength(0)
  })
})
