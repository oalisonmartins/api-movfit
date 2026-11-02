import { Test } from "@nestjs/testing"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { InvalidExerciseInRestDayError } from "src/modules/workout/application/errors/invalid-exercise-in-rest-day.error"
import { InvalidWorkoutDaysQuantityError } from "src/modules/workout/application/errors/invalid-workout-days-quantity.error"
import { TooLongWorkoutDayDurationError } from "src/modules/workout/application/errors/too-long-workout-day-duration.error"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { WorkoutSetTypeRepository } from "src/modules/workout/workout-set-type/domain/repositories/workout-set-type.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { DuplicatedWorkoutWeekDayError } from "../errors/duplicated-workout-week-day.error"
import { InvalidExerciseRepsRangeError } from "../errors/invalid-exercise-reps-range.error"
import { InvalidWorkoutSetTypeError } from "../errors/invalid-workout-set-type.error"
import { MissingWorkingSetError } from "../errors/missing-working-set.error"
import type { WorkoutDayInput } from "../types/workout-day-input.type"
import { CreateWorkoutPlanUseCase } from "./create-workout-plan.use-case"

const USER_ID = "user-1"

const NORMAL_SET_TYPE = { id: "set-type-normal", key: "NORMAL", name: "Válida", isWorkingSet: true, userId: null }
const WARM_UP_SET_TYPE = {
  id: "set-type-warm-up",
  key: "WARM_UP",
  name: "Aquecimento",
  isWorkingSet: false,
  userId: null,
}

const makeWorkoutDay = (overrides: Partial<WorkoutDayInput> = {}): WorkoutDayInput => ({
  name: "Push",
  isRest: false,
  estimatedDurationInSeconds: 3600,
  weekDay: "MONDAY",
  exercises: [{ name: "Supino reto", order: 0, targetSets: 3, minReps: 8, maxReps: 12, restTimeInSeconds: 120 }],
  ...overrides,
})

const makeRestDay = (overrides: Partial<WorkoutDayInput> = {}): WorkoutDayInput =>
  makeWorkoutDay({ name: "Descanso", isRest: true, estimatedDurationInSeconds: 0, exercises: [], ...overrides })

const makeSut = async () => {
  const workoutPlanRepository = {
    deactivateActive: jest.fn(),
    create: jest.fn().mockResolvedValue({
      id: "workout-plan-1",
      userId: USER_ID,
      name: "ABC",
      goal: "GAIN_MUSCLE",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      workoutDays: [],
    }),
  }
  const workoutPreferenceRepository = {
    findOne: jest.fn().mockResolvedValue({ availableDaysPerWeek: 3, availableTimePerDayInSeconds: 4200 }),
  }
  const profileRepository = { findOne: jest.fn().mockResolvedValue({ goal: "GAIN_MUSCLE" }) }
  const workoutSetTypeRepository = {
    findAvailableByIds: jest.fn().mockResolvedValue([NORMAL_SET_TYPE, WARM_UP_SET_TYPE]),
    findSystemByKey: jest.fn().mockResolvedValue(NORMAL_SET_TYPE),
  }
  const transaction = { run: jest.fn(callback => callback()) }

  const module = await Test.createTestingModule({
    providers: [
      CreateWorkoutPlanUseCase,
      { provide: WorkoutPlanRepository, useValue: workoutPlanRepository },
      { provide: WorkoutPreferenceRepository, useValue: workoutPreferenceRepository },
      { provide: ProfileRepository, useValue: profileRepository },
      { provide: WorkoutSetTypeRepository, useValue: workoutSetTypeRepository },
      { provide: TransactionRunner, useValue: transaction },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return {
    sut: module.get(CreateWorkoutPlanUseCase),
    workoutPlanRepository,
    profileRepository,
    workoutSetTypeRepository,
    transaction,
  }
}

describe("CreateWorkoutPlanUseCase", () => {
  it("deactivates the active plan and creates the new one with the profile goal", async () => {
    const { sut, workoutPlanRepository, transaction } = await makeSut()
    const workoutDays = [
      makeWorkoutDay(),
      makeRestDay({ weekDay: "TUESDAY" }),
      makeWorkoutDay({ weekDay: "WEDNESDAY" }),
      makeWorkoutDay({ weekDay: "FRIDAY" }),
      makeRestDay({ weekDay: "SUNDAY" }),
    ]

    await sut.execute({ name: "ABC", workoutDays })

    expect(transaction.run).toHaveBeenCalledTimes(1)
    expect(workoutPlanRepository.deactivateActive).toHaveBeenCalledWith(USER_ID)
    expect(workoutPlanRepository.create).toHaveBeenCalledWith({
      userId: USER_ID,
      name: "ABC",
      goal: "GAIN_MUSCLE",
      workoutDays: workoutDays.map(workoutDay => ({
        ...workoutDay,
        exercises: workoutDay.exercises.map(exercise =>
          expect.objectContaining({
            name: exercise.name,
            targetSets: 3,
            plannedSets: [
              { order: 0, typeId: NORMAL_SET_TYPE.id },
              { order: 1, typeId: NORMAL_SET_TYPE.id },
              { order: 2, typeId: NORMAL_SET_TYPE.id },
            ],
          }),
        ),
      })),
    })
  })

  it("keeps the planned set types and counts only working sets as targetSets", async () => {
    const { sut, workoutPlanRepository, workoutSetTypeRepository } = await makeSut()
    const sets = [{ typeId: WARM_UP_SET_TYPE.id }, { typeId: NORMAL_SET_TYPE.id }, { typeId: NORMAL_SET_TYPE.id }]

    await sut.execute({
      name: "ABC",
      workoutDays: [
        makeWorkoutDay({
          exercises: [{ name: "Supino reto", order: 0, sets, minReps: 8, maxReps: 12, restTimeInSeconds: 120 }],
        }),
      ],
    })

    expect(workoutSetTypeRepository.findAvailableByIds).toHaveBeenCalledWith({
      workoutSetTypeIds: [WARM_UP_SET_TYPE.id, NORMAL_SET_TYPE.id],
      userId: USER_ID,
    })
    const [{ workoutDays }] = workoutPlanRepository.create.mock.calls[0]
    expect(workoutDays[0].exercises[0]).toMatchObject({
      targetSets: 2,
      plannedSets: [
        { order: 0, typeId: WARM_UP_SET_TYPE.id },
        { order: 1, typeId: NORMAL_SET_TYPE.id },
        { order: 2, typeId: NORMAL_SET_TYPE.id },
      ],
    })
  })

  it.each([
    ["a set type is not available to the user", [{ typeId: "unknown" }], InvalidWorkoutSetTypeError],
    ["there is no working set", [{ typeId: WARM_UP_SET_TYPE.id }], MissingWorkingSetError],
  ])("throws when %s", async (_, sets, expectedError) => {
    const { sut, transaction } = await makeSut()

    await expect(
      sut.execute({
        name: "ABC",
        workoutDays: [
          makeWorkoutDay({
            exercises: [{ name: "Supino reto", order: 0, sets, minReps: 8, maxReps: 12, restTimeInSeconds: 120 }],
          }),
        ],
      }),
    ).rejects.toBeInstanceOf(expectedError)

    expect(transaction.run).not.toHaveBeenCalled()
  })

  it("throws when the account is incomplete", async () => {
    const { sut, profileRepository } = await makeSut()
    profileRepository.findOne.mockResolvedValue(null)

    await expect(sut.execute({ name: "ABC", workoutDays: [makeWorkoutDay()] })).rejects.toBeInstanceOf(
      IncompleteAccountError,
    )
  })

  it.each([
    ["the same week day appears twice", [makeWorkoutDay(), makeRestDay()], DuplicatedWorkoutWeekDayError],
    [
      "there are more training days than available",
      [
        makeWorkoutDay(),
        makeWorkoutDay({ weekDay: "TUESDAY" }),
        makeWorkoutDay({ weekDay: "WEDNESDAY" }),
        makeWorkoutDay({ weekDay: "THURSDAY" }),
      ],
      InvalidWorkoutDaysQuantityError,
    ],
    [
      "a workout day is longer than the available time",
      [makeWorkoutDay({ estimatedDurationInSeconds: 4201 })],
      TooLongWorkoutDayDurationError,
    ],
    [
      "a rest day has exercises",
      [makeRestDay({ exercises: makeWorkoutDay().exercises })],
      InvalidExerciseInRestDayError,
    ],
    [
      "an exercise has minReps greater than maxReps",
      [
        makeWorkoutDay({
          exercises: [
            { name: "Agachamento", order: 0, targetSets: 3, minReps: 12, maxReps: 8, restTimeInSeconds: 120 },
          ],
        }),
      ],
      InvalidExerciseRepsRangeError,
    ],
  ])("throws before touching the database when %s", async (_, workoutDays, expectedError) => {
    const { sut, workoutPlanRepository, transaction } = await makeSut()

    await expect(sut.execute({ name: "ABC", workoutDays })).rejects.toBeInstanceOf(expectedError)

    expect(transaction.run).not.toHaveBeenCalled()
    expect(workoutPlanRepository.deactivateActive).not.toHaveBeenCalled()
  })
})
