import { Test } from "@nestjs/testing"
import { UploadedImageNotOwnedError } from "src/modules/upload/application/errors/uploaded-image-not-owned.error"
import { ImageStorage } from "src/modules/upload/domain/contracts/image-storage.contract"
import { InvalidWorkoutDaysQuantityError } from "src/modules/workout/application/errors/invalid-workout-days-quantity.error"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { WorkoutSetTypeRepository } from "src/modules/workout/workout-set-type/domain/repositories/workout-set-type.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { WorkoutDayRepository } from "../../domain/repositories/workout-day.repository"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { SetTypesNotAllowedInBasicModeError } from "../errors/set-types-not-allowed-in-basic-mode.error"
import { WorkoutDayNotFoundError } from "../errors/workout-day-not-found.error"
import { WorkoutExerciseNotFoundError } from "../errors/workout-exercise-not-found.error"
import { WorkoutPlanModeChangeRequiresAllDaysError } from "../errors/workout-plan-mode-change-requires-all-days.error"
import { WorkoutPlanNotFoundError } from "../errors/workout-plan-not-found.error"
import type { UpdateWorkoutDayInput, UpdateWorkoutExerciseInput } from "../types/update-workout-plan.type"
import { UpdateWorkoutPlanUseCase } from "./update-workout-plan.use-case"

const USER_ID = "user-1"
const WORKOUT_PLAN_ID = "workout-plan-1"
const PUBLIC_BASE_URL = "https://images.example.com/"

const NORMAL_SET_TYPE = { id: "set-type-normal", key: "NORMAL", name: "Válida", isWorkingSet: true, userId: null }

const makeStoredExercise = (id: string) => ({ id, name: id, order: 0, plannedSets: [] })

const makeStoredPlan = () => ({
  id: WORKOUT_PLAN_ID,
  userId: USER_ID,
  name: "ABC",
  goal: "GAIN_MUSCLE",
  mode: "ADVANCED",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
})

const makeStoredWorkoutDays = () => [
  {
    id: "day-monday",
    weekDay: "MONDAY",
    isRest: false,
    exercises: [makeStoredExercise("exercise-bench"), makeStoredExercise("exercise-fly")],
  },
  { id: "day-tuesday", weekDay: "TUESDAY", isRest: false, exercises: [makeStoredExercise("exercise-squat")] },
]

const makeStoredRestDay = (id: string, weekDay: string) => ({ id, weekDay, isRest: true, exercises: [] })

const makeExercise = (overrides: Partial<UpdateWorkoutExerciseInput> = {}): UpdateWorkoutExerciseInput => ({
  name: "Supino reto",
  order: 0,
  targetSets: 3,
  minReps: 8,
  maxReps: 12,
  restTimeInSeconds: 120,
  ...overrides,
})

const makeWorkoutDay = (overrides: Partial<UpdateWorkoutDayInput> = {}): UpdateWorkoutDayInput => ({
  id: "day-monday",
  name: "Push",
  isRest: false,
  estimatedDurationInSeconds: 3600,
  weekDay: "MONDAY",
  exercises: [makeExercise({ id: "exercise-bench" }), makeExercise({ id: "exercise-fly", order: 1 })],
  ...overrides,
})

const makeTuesday = (overrides: Partial<UpdateWorkoutDayInput> = {}): UpdateWorkoutDayInput =>
  makeWorkoutDay({
    id: "day-tuesday",
    weekDay: "TUESDAY",
    exercises: [makeExercise({ id: "exercise-squat", name: "Agachamento" })],
    ...overrides,
  })

const makeSut = async (unitSystem: UnitSystem = "METRIC") => {
  const workoutPlanRepository = {
    findOneById: jest.fn().mockResolvedValue(makeStoredPlan()),
    findExerciseIdsWithPerformedSets: jest.fn().mockResolvedValue([]),
    update: jest.fn().mockResolvedValue(makeStoredPlan()),
  }
  const workoutDayRepository = {
    findManyByWorkoutPlanId: jest.fn().mockResolvedValue(makeStoredWorkoutDays()),
  }
  const workoutPreferenceRepository = {
    findOne: jest.fn().mockResolvedValue({ availableDaysPerWeek: 3, availableTimePerDayInSeconds: 4200 }),
  }
  const workoutSetTypeRepository = {
    findAvailableByIds: jest.fn().mockResolvedValue([NORMAL_SET_TYPE]),
    findSystemByKey: jest.fn().mockResolvedValue(NORMAL_SET_TYPE),
  }

  const module = await Test.createTestingModule({
    providers: [
      UpdateWorkoutPlanUseCase,
      { provide: WorkoutPlanRepository, useValue: workoutPlanRepository },
      { provide: WorkoutDayRepository, useValue: workoutDayRepository },
      { provide: WorkoutPreferenceRepository, useValue: workoutPreferenceRepository },
      { provide: WorkoutSetTypeRepository, useValue: workoutSetTypeRepository },
      {
        provide: ImageStorage,
        useValue: {
          extractKeyFromPublicUrl: (publicUrl: string) =>
            publicUrl.startsWith(PUBLIC_BASE_URL) ? publicUrl.slice(PUBLIC_BASE_URL.length) : null,
        },
      },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID, getUnitSystem: () => unitSystem } },
    ],
  }).compile()

  return { sut: module.get(UpdateWorkoutPlanUseCase), workoutPlanRepository, workoutDayRepository }
}

describe("UpdateWorkoutPlanUseCase", () => {
  it("updates kept exercises, creates new ones and deletes removed ones without history", async () => {
    const { sut, workoutPlanRepository, workoutDayRepository } = await makeSut()

    await sut.execute({
      workoutPlanId: WORKOUT_PLAN_ID,
      name: "ABC 2",
      workoutDays: [
        makeWorkoutDay({ exercises: [makeExercise({ id: "exercise-bench" }), makeExercise({ order: 1 })] }),
        makeTuesday(),
      ],
    })

    expect(workoutPlanRepository.findOneById).toHaveBeenCalledWith(USER_ID, WORKOUT_PLAN_ID)
    expect(workoutDayRepository.findManyByWorkoutPlanId).toHaveBeenCalledWith({
      userId: USER_ID,
      workoutPlanId: WORKOUT_PLAN_ID,
    })
    expect(workoutPlanRepository.findExerciseIdsWithPerformedSets).toHaveBeenCalledWith(["exercise-fly"])
    const [updateInput] = workoutPlanRepository.update.mock.calls[0]
    expect(updateInput).toMatchObject({
      workoutPlanId: WORKOUT_PLAN_ID,
      userId: USER_ID,
      name: "ABC 2",
      archivedExerciseIds: [],
      deletedExerciseIds: ["exercise-fly"],
    })
    expect(updateInput.workoutDays[0].exercises).toEqual([
      expect.objectContaining({ id: "exercise-bench", targetSets: 3 }),
      expect.objectContaining({ id: undefined, order: 1, plannedSets: expect.any(Array) }),
    ])
  })

  it("converts informed weight increments and defaults only new exercises, in the user unit system", async () => {
    const { sut, workoutPlanRepository } = await makeSut("IMPERIAL")

    await sut.execute({
      workoutPlanId: WORKOUT_PLAN_ID,
      name: "ABC",
      workoutDays: [
        makeWorkoutDay({
          exercises: [
            makeExercise({ id: "exercise-bench", weightIncrement: 10 }),
            makeExercise({ id: "exercise-fly", order: 1 }),
            makeExercise({ order: 2 }),
          ],
        }),
      ],
    })

    const [updateInput] = workoutPlanRepository.update.mock.calls[0]
    const [bench, fly, newExercise] = updateInput.workoutDays[0].exercises
    expect(bench.weightIncrementInKg).toBeCloseTo(4.5359237, 7)
    expect(fly.weightIncrementInKg).toBeUndefined()
    expect(newExercise.weightIncrementInKg).toBeCloseTo(2.26796185, 8)
  })

  it("archives removed exercises that already have performed sets", async () => {
    const { sut, workoutPlanRepository } = await makeSut()
    workoutPlanRepository.findExerciseIdsWithPerformedSets.mockResolvedValue(["exercise-squat"])

    await sut.execute({
      workoutPlanId: WORKOUT_PLAN_ID,
      name: "ABC",
      workoutDays: [makeWorkoutDay(), makeTuesday({ isRest: true, estimatedDurationInSeconds: 0, exercises: [] })],
    })

    expect(workoutPlanRepository.update).toHaveBeenCalledWith(
      expect.objectContaining({ archivedExerciseIds: ["exercise-squat"], deletedExerciseIds: [] }),
    )
  })

  it("does not remove exercises of days missing from the payload", async () => {
    const { sut, workoutPlanRepository } = await makeSut()

    await sut.execute({ workoutPlanId: WORKOUT_PLAN_ID, name: "ABC", workoutDays: [makeWorkoutDay()] })

    expect(workoutPlanRepository.findExerciseIdsWithPerformedSets).toHaveBeenCalledWith([])
  })

  it("keeps the stored mode when none is informed", async () => {
    const { sut, workoutPlanRepository } = await makeSut()

    await sut.execute({ workoutPlanId: WORKOUT_PLAN_ID, name: "ABC", workoutDays: [makeWorkoutDay()] })

    expect(workoutPlanRepository.update).toHaveBeenCalledWith(expect.objectContaining({ mode: "ADVANCED" }))
  })

  it("rejects a mode change that does not resend every day of the plan", async () => {
    const { sut, workoutPlanRepository } = await makeSut()

    await expect(
      sut.execute({ workoutPlanId: WORKOUT_PLAN_ID, name: "ABC", mode: "BASIC", workoutDays: [makeWorkoutDay()] }),
    ).rejects.toBeInstanceOf(WorkoutPlanModeChangeRequiresAllDaysError)

    expect(workoutPlanRepository.update).not.toHaveBeenCalled()
  })

  it("switches to the basic mode rewriting every exercise with standard sets only", async () => {
    const { sut, workoutPlanRepository } = await makeSut()

    await sut.execute({
      workoutPlanId: WORKOUT_PLAN_ID,
      name: "ABC",
      mode: "BASIC",
      workoutDays: [makeWorkoutDay(), makeTuesday()],
    })

    const [updateInput] = workoutPlanRepository.update.mock.calls[0]
    expect(updateInput.mode).toBe("BASIC")
    const plannedSets = updateInput.workoutDays.flatMap(
      (workoutDay: { exercises: { plannedSets: { typeId: string }[] }[] }) =>
        workoutDay.exercises.flatMap(exercise => exercise.plannedSets),
    )
    expect(plannedSets).toHaveLength(9)
    expect(plannedSets.every((plannedSet: { typeId: string }) => plannedSet.typeId === NORMAL_SET_TYPE.id)).toBe(true)
  })

  it("rejects typed sets in a basic plan", async () => {
    const { sut, workoutPlanRepository } = await makeSut()
    workoutPlanRepository.findOneById.mockResolvedValue({ ...makeStoredPlan(), mode: "BASIC" })

    await expect(
      sut.execute({
        workoutPlanId: WORKOUT_PLAN_ID,
        name: "ABC",
        workoutDays: [
          makeWorkoutDay({
            exercises: [makeExercise({ id: "exercise-bench", sets: [{ typeId: NORMAL_SET_TYPE.id }] })],
          }),
        ],
      }),
    ).rejects.toBeInstanceOf(SetTypesNotAllowedInBasicModeError)

    expect(workoutPlanRepository.update).not.toHaveBeenCalled()
  })

  it("throws when the plan does not belong to the user", async () => {
    const { sut, workoutPlanRepository } = await makeSut()
    workoutPlanRepository.findOneById.mockResolvedValue(null)

    await expect(
      sut.execute({ workoutPlanId: WORKOUT_PLAN_ID, name: "ABC", workoutDays: [makeWorkoutDay()] }),
    ).rejects.toBeInstanceOf(WorkoutPlanNotFoundError)
  })

  it.each([
    ["a day is not part of the plan", [makeWorkoutDay({ id: "day-unknown" })], WorkoutDayNotFoundError],
    ["a day changes its week day", [makeWorkoutDay({ weekDay: "FRIDAY" })], WorkoutDayNotFoundError],
    [
      "an exercise belongs to another day",
      [makeWorkoutDay({ exercises: [makeExercise({ id: "exercise-squat" })] })],
      WorkoutExerciseNotFoundError,
    ],
    [
      "the same exercise is sent twice",
      [makeWorkoutDay({ exercises: [makeExercise({ id: "exercise-bench" }), makeExercise({ id: "exercise-bench" })] })],
      WorkoutExerciseNotFoundError,
    ],
  ])("throws before touching the database when %s", async (_, workoutDays, expectedError) => {
    const { sut, workoutPlanRepository } = await makeSut()

    await expect(sut.execute({ workoutPlanId: WORKOUT_PLAN_ID, name: "ABC", workoutDays })).rejects.toBeInstanceOf(
      expectedError,
    )

    expect(workoutPlanRepository.update).not.toHaveBeenCalled()
  })

  it("accepts a day cover uploaded by the user", async () => {
    const { sut, workoutPlanRepository } = await makeSut()
    const coverImageUrl = `${PUBLIC_BASE_URL}users/${USER_ID}/workouts/cover.jpg`

    await sut.execute({ workoutPlanId: WORKOUT_PLAN_ID, name: "ABC", workoutDays: [makeWorkoutDay({ coverImageUrl })] })

    expect(workoutPlanRepository.update).toHaveBeenCalled()
  })

  it("keeps a day cover that is already stored on the day", async () => {
    const { sut, workoutPlanRepository, workoutDayRepository } = await makeSut()
    const coverImageUrl = "https://legacy.example.com/cover.jpg"
    const [monday, tuesday] = makeStoredWorkoutDays()
    workoutDayRepository.findManyByWorkoutPlanId.mockResolvedValue([{ ...monday, coverImageUrl }, tuesday])

    await sut.execute({ workoutPlanId: WORKOUT_PLAN_ID, name: "ABC", workoutDays: [makeWorkoutDay({ coverImageUrl })] })

    expect(workoutPlanRepository.update).toHaveBeenCalled()
  })

  it.each([
    ["another user's image", `${PUBLIC_BASE_URL}users/user-2/workouts/cover.jpg`],
    ["an external url", "https://evil.example.com/cover.jpg"],
  ])("rejects a day cover that is %s", async (_label, coverImageUrl) => {
    const { sut, workoutPlanRepository } = await makeSut()

    await expect(
      sut.execute({ workoutPlanId: WORKOUT_PLAN_ID, name: "ABC", workoutDays: [makeWorkoutDay({ coverImageUrl })] }),
    ).rejects.toBeInstanceOf(UploadedImageNotOwnedError)
    expect(workoutPlanRepository.update).not.toHaveBeenCalled()
  })

  describe("training days within availability", () => {
    const makeRestDay = (id: string, weekDay: UpdateWorkoutDayInput["weekDay"]) =>
      makeWorkoutDay({ id, weekDay, isRest: true, estimatedDurationInSeconds: 0, exercises: [] })

    it("rejects turning a stored rest day into a training day beyond availability", async () => {
      const { sut, workoutPlanRepository, workoutDayRepository } = await makeSut()
      const [monday, tuesday] = makeStoredWorkoutDays()
      workoutDayRepository.findManyByWorkoutPlanId.mockResolvedValue([
        monday,
        tuesday,
        { id: "day-wednesday", weekDay: "WEDNESDAY", isRest: false, exercises: [] },
        makeStoredRestDay("day-thursday", "THURSDAY"),
      ])

      await expect(
        sut.execute({
          workoutPlanId: WORKOUT_PLAN_ID,
          name: "ABC",
          workoutDays: [makeWorkoutDay({ id: "day-thursday", weekDay: "THURSDAY", exercises: [] })],
        }),
      ).rejects.toBeInstanceOf(InvalidWorkoutDaysQuantityError)
      expect(workoutPlanRepository.update).not.toHaveBeenCalled()
    })

    it("keeps a plan already above availability editable while the training-day count does not grow", async () => {
      const { sut, workoutPlanRepository, workoutDayRepository } = await makeSut()
      const [monday, tuesday] = makeStoredWorkoutDays()
      workoutDayRepository.findManyByWorkoutPlanId.mockResolvedValue([
        monday,
        tuesday,
        { id: "day-wednesday", weekDay: "WEDNESDAY", isRest: false, exercises: [] },
        { id: "day-thursday", weekDay: "THURSDAY", isRest: false, exercises: [] },
      ])

      await sut.execute({ workoutPlanId: WORKOUT_PLAN_ID, name: "ABC 2", workoutDays: [makeWorkoutDay()] })
      await sut.execute({
        workoutPlanId: WORKOUT_PLAN_ID,
        name: "ABC 3",
        workoutDays: [makeRestDay("day-thursday", "THURSDAY")],
      })

      expect(workoutPlanRepository.update).toHaveBeenCalledTimes(2)
    })
  })
})
