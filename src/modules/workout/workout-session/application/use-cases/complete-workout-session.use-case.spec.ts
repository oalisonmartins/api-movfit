import { Test } from "@nestjs/testing"
import { InvalidWorkoutSetTypeError } from "src/modules/workout/workout-plan/application/errors/invalid-workout-set-type.error"
import { WorkoutDayNotFoundError } from "src/modules/workout/workout-plan/application/errors/workout-day-not-found.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { CompletedWorkoutSessionRepository } from "../../domain/repositories/completed-workout-session.repository"
import { EmptyWorkoutSessionError } from "../errors/empty-workout-session.error"
import { InvalidWorkoutSessionExerciseError } from "../errors/invalid-workout-session-exercise.error"
import { InvalidWorkoutSessionPeriodError } from "../errors/invalid-workout-session-period.error"
import type { CompleteWorkoutSessionInput } from "../types/complete-workout-session.type"
import { CompleteWorkoutSessionUseCase } from "./complete-workout-session.use-case"

const USER_ID = "user-1"

const makeInput = (overrides: Partial<CompleteWorkoutSessionInput> = {}): CompleteWorkoutSessionInput => ({
  clientId: "session-local-1",
  workoutDayId: "day-1",
  startedAt: new Date("2026-11-20T10:00:00.000Z"),
  completedAt: new Date("2026-11-20T11:00:00.000Z"),
  totalRestedTimeInSeconds: 600,
  exercises: [
    {
      workoutExerciseId: "exercise-1",
      sets: [
        {
          typeId: "WARM_UP",
          isPlanned: true,
          reps: 12,
          weight: 20,
          repsInReserve: null,
          notes: "  ",
          completedAt: new Date("2026-11-20T10:05:00.000Z"),
        },
        {
          typeId: "custom-type-1",
          isPlanned: false,
          reps: 8,
          weight: null,
          repsInReserve: 1,
          notes: "Boa",
          completedAt: new Date("2026-11-20T10:10:00.000Z"),
        },
      ],
    },
  ],
  ...overrides,
})

const makeSut = async (unitSystem: "METRIC" | "IMPERIAL" = "METRIC") => {
  const completedWorkoutSessionRepository = {
    findOneByClientId: jest.fn().mockResolvedValue(null),
    findTarget: jest.fn().mockResolvedValue({
      workoutDayId: "day-1",
      workoutPlanId: "plan-1",
      workoutExerciseIds: ["exercise-1", "exercise-2"],
    }),
    findSetTypes: jest.fn().mockResolvedValue([
      { id: "system-warm-up", key: "WARM_UP" },
      { id: "custom-type-1", key: null },
    ]),
    create: jest.fn().mockResolvedValue({ id: "session-1" }),
  }

  const module = await Test.createTestingModule({
    providers: [
      CompleteWorkoutSessionUseCase,
      { provide: CompletedWorkoutSessionRepository, useValue: completedWorkoutSessionRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID, getUnitSystem: () => unitSystem } },
    ],
  }).compile()

  return { sut: module.get(CompleteWorkoutSessionUseCase), completedWorkoutSessionRepository }
}

describe("CompleteWorkoutSessionUseCase", () => {
  it("persists the completed session with its sets", async () => {
    const { sut, completedWorkoutSessionRepository } = await makeSut()

    await expect(sut.execute(makeInput())).resolves.toEqual({ id: "session-1" })

    expect(completedWorkoutSessionRepository.findSetTypes).toHaveBeenCalledWith({
      userId: USER_ID,
      keys: ["WARM_UP"],
      customIds: ["custom-type-1"],
    })
    expect(completedWorkoutSessionRepository.create).toHaveBeenCalledWith({
      userId: USER_ID,
      clientId: "session-local-1",
      workoutDayId: "day-1",
      startedAt: new Date("2026-11-20T10:00:00.000Z"),
      completedAt: new Date("2026-11-20T11:00:00.000Z"),
      totalRestedTimeInSeconds: 600,
      sets: [
        {
          workoutExerciseId: "exercise-1",
          order: 1,
          typeId: "system-warm-up",
          isPlanned: true,
          reps: 12,
          weightInKg: 20,
          repsInReserve: null,
          notes: null,
          completedAt: new Date("2026-11-20T10:05:00.000Z"),
        },
        {
          workoutExerciseId: "exercise-1",
          order: 2,
          typeId: "custom-type-1",
          isPlanned: false,
          reps: 8,
          weightInKg: null,
          repsInReserve: 1,
          notes: "Boa",
          completedAt: new Date("2026-11-20T10:10:00.000Z"),
        },
      ],
    })
  })

  it("converts the weight sent in pounds to kilograms", async () => {
    const { sut, completedWorkoutSessionRepository } = await makeSut("IMPERIAL")

    await sut.execute(makeInput())

    const [{ sets }] = completedWorkoutSessionRepository.create.mock.calls[0]
    expect(sets[0].weightInKg).toBeCloseTo(9.0718, 4)
  })

  it("returns the session already synced with the same client id", async () => {
    const { sut, completedWorkoutSessionRepository } = await makeSut()
    completedWorkoutSessionRepository.findOneByClientId.mockResolvedValue({ id: "synced-session" })

    await expect(sut.execute(makeInput())).resolves.toEqual({ id: "synced-session" })
    expect(completedWorkoutSessionRepository.create).not.toHaveBeenCalled()
  })

  it("rejects a session that ends before it starts", async () => {
    const { sut } = await makeSut()

    await expect(sut.execute(makeInput({ completedAt: new Date("2026-11-20T09:00:00.000Z") }))).rejects.toBeInstanceOf(
      InvalidWorkoutSessionPeriodError,
    )
  })

  it("rejects a workout day of another user", async () => {
    const { sut, completedWorkoutSessionRepository } = await makeSut()
    completedWorkoutSessionRepository.findTarget.mockResolvedValue(null)

    await expect(sut.execute(makeInput())).rejects.toBeInstanceOf(WorkoutDayNotFoundError)
  })

  it("rejects sessions without sets", async () => {
    const { sut } = await makeSut()

    await expect(
      sut.execute(makeInput({ exercises: [{ workoutExerciseId: "exercise-1", sets: [] }] })),
    ).rejects.toBeInstanceOf(EmptyWorkoutSessionError)
  })

  it("rejects exercises outside the workout day or repeated", async () => {
    const { sut } = await makeSut()
    const [exercise] = makeInput().exercises

    await expect(
      sut.execute(makeInput({ exercises: [{ ...exercise, workoutExerciseId: "exercise-9" }] })),
    ).rejects.toBeInstanceOf(InvalidWorkoutSessionExerciseError)
    await expect(sut.execute(makeInput({ exercises: [exercise, exercise] }))).rejects.toBeInstanceOf(
      InvalidWorkoutSessionExerciseError,
    )
  })

  it("rejects unknown set types", async () => {
    const { sut, completedWorkoutSessionRepository } = await makeSut()
    completedWorkoutSessionRepository.findSetTypes.mockResolvedValue([{ id: "system-warm-up", key: "WARM_UP" }])

    await expect(sut.execute(makeInput())).rejects.toBeInstanceOf(InvalidWorkoutSetTypeError)
    expect(completedWorkoutSessionRepository.create).not.toHaveBeenCalled()
  })
})
