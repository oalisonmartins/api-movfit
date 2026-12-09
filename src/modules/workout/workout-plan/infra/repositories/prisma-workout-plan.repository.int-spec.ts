import { createIntegrationPrisma } from "../../../../../../test/support/create-integration-prisma"
import { createIntegrationUser } from "../../../../../../test/support/create-integration-user"
import { PrismaWorkoutPlanRepository } from "./prisma-workout-plan.repository"

describe("PrismaWorkoutPlanRepository (integration)", () => {
  const { prisma, transactionContext } = createIntegrationPrisma()
  const repository = new PrismaWorkoutPlanRepository(prisma, transactionContext)
  let userId: string

  beforeAll(() => prisma.$connect())

  beforeEach(async () => {
    userId = (await createIntegrationUser(prisma, "workout-plan")).id
  })

  afterEach(() => prisma.user.deleteMany({ where: { id: userId } }))

  afterAll(() => prisma.$disconnect())

  const input = (name: string) => ({
    userId,
    name,
    goal: "GAIN_MUSCLE" as const,
    mode: "BASIC" as const,
    workoutDays: [
      {
        name: "Day",
        isRest: false,
        estimatedDurationInSeconds: 3600,
        weekDay: "MONDAY" as const,
        exercises: [
          {
            name: "Squat",
            order: 1,
            targetSets: 3,
            minReps: 8,
            maxReps: 12,
            restTimeInSeconds: 90,
            plannedSets: [],
          },
        ],
      },
    ],
  })

  it("creates a plan with days and exercises and deactivates the previous one", async () => {
    const first = await repository.create(input("First"))
    const second = await repository.create(input("Second"))

    expect(second.isActive).toBe(true)
    expect((await repository.findOneById(userId, first.id))?.isActive).toBe(false)
    expect(await prisma.workoutDay.count({ where: { workoutPlanId: second.id } })).toBe(1)
    expect(await prisma.workoutExercise.count({ where: { workoutDay: { workoutPlanId: second.id } } })).toBe(1)
  })

  it("keeps a single active plan when plans are created concurrently", async () => {
    await Promise.allSettled([1, 2, 3, 4].map(index => repository.create(input(`Plan ${index}`))))

    expect(await prisma.workoutPlan.count({ where: { userId, isActive: true } })).toBeLessThanOrEqual(1)
  })

  it("activates a plan and lists only plans of the requested state", async () => {
    const first = await repository.create(input("First"))
    await repository.create(input("Second"))

    await repository.activate(userId, first.id)

    const active = await repository.findMany(userId, true)

    expect(active.map(plan => plan.id)).toEqual([first.id])
    expect(await repository.findMany(userId, false)).toHaveLength(1)
    expect(await repository.findMany(userId)).toHaveLength(2)
  })

  it("does not find or activate a plan of another user", async () => {
    const plan = await repository.create(input("First"))

    expect(await repository.findOneById(crypto.randomUUID(), plan.id)).toBeNull()
    await expect(repository.activate(crypto.randomUUID(), plan.id)).rejects.toThrow()
    expect((await repository.findOneById(userId, plan.id))?.isActive).toBe(true)
  })

  it("reports only exercises that have performed sets", async () => {
    const plan = await repository.create(input("First"))
    const exercise = await prisma.workoutExercise.findFirstOrThrow({
      where: { workoutDay: { workoutPlanId: plan.id } },
    })

    expect(await repository.findExerciseIdsWithPerformedSets([exercise.id])).toEqual([])
    expect(await repository.findExerciseIdsWithPerformedSets([])).toEqual([])
  })
})
