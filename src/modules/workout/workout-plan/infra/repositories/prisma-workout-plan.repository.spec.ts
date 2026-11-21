import type { UpdateWorkoutPlanRepositoryInput } from "../../domain/repositories/types/update-workout-plan.type"
import { PrismaWorkoutPlanRepository } from "./prisma-workout-plan.repository"

jest.mock("src/infra/database/prisma/prisma.service", () => ({ PrismaService: class {} }))

const NORMAL_SET_TYPE_ID = "normal"
const WARM_UP_SET_TYPE_ID = "warm-up"

const currentExercise = {
  id: "exercise-1",
  workoutDayId: "day-1",
  name: "Supino reto",
  order: 1,
  primaryMuscle: "CHEST" as const,
  isBodyweight: false,
  targetSets: 2,
  minReps: 8,
  maxReps: 12,
  targetRepsInReserve: 2,
  restTimeInSeconds: 90,
  weightIncrementInKg: 2.5,
  plannedSets: [
    { order: 1, typeId: NORMAL_SET_TYPE_ID },
    { order: 2, typeId: NORMAL_SET_TYPE_ID },
  ],
}

const currentWorkoutDay = {
  id: "day-1",
  name: "Treino A",
  isRest: false,
  estimatedDurationInSeconds: 3600,
  coverImageUrl: null,
  exercises: [currentExercise],
}

const { id: _exerciseId, workoutDayId: _workoutDayId, ...unchangedExercise } = currentExercise

const makeInput = (overrides: Partial<UpdateWorkoutPlanRepositoryInput> = {}): UpdateWorkoutPlanRepositoryInput => ({
  workoutPlanId: "plan-1",
  userId: "user-1",
  name: "Plano",
  mode: "BASIC",
  workoutDays: [
    {
      id: "day-1",
      name: "Treino A",
      isRest: false,
      estimatedDurationInSeconds: 3600,
      exercises: [{ ...unchangedExercise, id: "exercise-1" }],
    },
  ],
  archivedExerciseIds: [],
  deletedExerciseIds: [],
  ...overrides,
})

const makeSut = () => {
  const transaction = {
    workoutPlan: {
      update: jest.fn().mockResolvedValue({ id: "plan-1" }),
      findUniqueOrThrow: jest.fn().mockResolvedValue({ id: "plan-1" }),
    },
    workoutDay: {
      findMany: jest.fn().mockResolvedValue([currentWorkoutDay]),
      update: jest.fn(),
    },
    workoutExercise: {
      update: jest.fn(),
      createMany: jest.fn(),
      updateMany: jest.fn(),
      deleteMany: jest.fn(),
    },
    workoutPlannedSet: {
      deleteMany: jest.fn(),
      createMany: jest.fn(),
    },
  }
  const prisma = { $transaction: jest.fn(callback => callback(transaction)) }
  const transactionContext = { get: () => undefined }
  const sut = new PrismaWorkoutPlanRepository(prisma as never, transactionContext as never)

  return { sut, transaction }
}

describe("PrismaWorkoutPlanRepository.update", () => {
  it("writes nothing for unchanged days and exercises", async () => {
    const { sut, transaction } = makeSut()

    await sut.update(makeInput())

    expect(transaction.workoutDay.update).not.toHaveBeenCalled()
    expect(transaction.workoutExercise.update).not.toHaveBeenCalled()
    expect(transaction.workoutExercise.createMany).not.toHaveBeenCalled()
    expect(transaction.workoutPlannedSet.deleteMany).not.toHaveBeenCalled()
    expect(transaction.workoutPlannedSet.createMany).not.toHaveBeenCalled()
  })

  it("updates only the changed fields", async () => {
    const { sut, transaction } = makeSut()
    const input = makeInput()
    input.workoutDays[0].name = "Treino A renomeado"
    input.workoutDays[0].exercises[0].maxReps = 10

    await sut.update(input)

    expect(transaction.workoutDay.update).toHaveBeenCalledTimes(1)
    expect(transaction.workoutDay.update.mock.calls[0][0].data.name).toBe("Treino A renomeado")
    expect(transaction.workoutExercise.update).toHaveBeenCalledTimes(1)
    expect(transaction.workoutExercise.update.mock.calls[0][0]).toMatchObject({
      where: { id: "exercise-1" },
      data: { maxReps: 10 },
    })
    expect(transaction.workoutPlannedSet.createMany).not.toHaveBeenCalled()
  })

  it("creates new exercises and replaces changed planned sets in batches", async () => {
    const { sut, transaction } = makeSut()
    const input = makeInput()
    input.workoutDays[0].exercises = [
      {
        ...unchangedExercise,
        id: "exercise-1",
        plannedSets: [
          { order: 1, typeId: WARM_UP_SET_TYPE_ID },
          { order: 2, typeId: NORMAL_SET_TYPE_ID },
        ],
      },
      { ...unchangedExercise, name: "Crucifixo", order: 2, plannedSets: [{ order: 1, typeId: NORMAL_SET_TYPE_ID }] },
    ]

    await sut.update(input)

    const createdExercises = transaction.workoutExercise.createMany.mock.calls[0][0].data
    expect(createdExercises).toHaveLength(1)
    expect(createdExercises[0]).toMatchObject({ workoutDayId: "day-1", name: "Crucifixo", order: 2 })
    expect(transaction.workoutPlannedSet.deleteMany).toHaveBeenCalledWith({
      where: { workoutExerciseId: { in: ["exercise-1"] } },
    })
    expect(transaction.workoutPlannedSet.createMany).toHaveBeenCalledTimes(1)
    expect(transaction.workoutPlannedSet.createMany.mock.calls[0][0].data).toEqual([
      { order: 1, typeId: NORMAL_SET_TYPE_ID, workoutExerciseId: createdExercises[0].id },
      { order: 1, typeId: WARM_UP_SET_TYPE_ID, workoutExerciseId: "exercise-1" },
      { order: 2, typeId: NORMAL_SET_TYPE_ID, workoutExerciseId: "exercise-1" },
    ])
  })
})
