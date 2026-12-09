import { createIntegrationPrisma } from "../../../../../../test/support/create-integration-prisma"
import { PrismaWorkoutDayRepository } from "./prisma-workout-day.repository"

describe("PrismaWorkoutDayRepository (integration)", () => {
  const { prisma, transactionContext } = createIntegrationPrisma()
  const repository = new PrismaWorkoutDayRepository(prisma, transactionContext)
  let userId: string

  beforeAll(() => prisma.$connect())

  afterEach(() => prisma.user.deleteMany({ where: { id: userId } }))

  afterAll(() => prisma.$disconnect())

  it("lists days created together in week day order", async () => {
    const user = await prisma.user.create({
      data: { name: "Days Int", email: `days-${crypto.randomUUID()}@test.dev` },
    })
    userId = user.id
    const plan = await prisma.workoutPlan.create({ data: { name: "Plan", goal: "GAIN_MUSCLE", userId } })

    await prisma.workoutDay.createMany({
      data: (["FRIDAY", "MONDAY", "WEDNESDAY", "SUNDAY", "TUESDAY"] as const).map(weekDay => ({
        name: weekDay,
        weekDay,
        estimatedDurationInSeconds: 3600,
        workoutPlanId: plan.id,
      })),
    })

    const days = await repository.findManyByWorkoutPlanId({ userId, workoutPlanId: plan.id })

    expect(days.map(day => day.weekDay)).toEqual(["MONDAY", "TUESDAY", "WEDNESDAY", "FRIDAY", "SUNDAY"])
  })
})
