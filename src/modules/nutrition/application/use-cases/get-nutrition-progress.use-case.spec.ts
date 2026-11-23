import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import type { DietPreferenceRepository } from "src/modules/diet/diet-preference/domain/repositories/diet-preference.repository"
import type { MacroTargetService } from "src/modules/macro-target/application/services/macro-target.service"
import type { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import type { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import type { CompletedWorkoutSessionRepository } from "src/modules/workout/workout-session/domain/repositories/completed-workout-session.repository"
import type { RequestContextService } from "src/shared/context/request-context.service"
import type { NutritionLogService } from "../../nutrition-log/application/services/nutrition-log.service"
import { GetNutritionProgressUseCase } from "./get-nutrition-progress.use-case"

describe("GetNutritionProgressUseCase", () => {
  const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") }
  const nutritionLogService = { findOrCreate: jest.fn() }
  const macroTargetService = { getOrCalculate: jest.fn() }
  const dietPreferenceRepository = { findOne: jest.fn() }
  const profileRepository = { findOne: jest.fn() }
  const workoutPreferenceRepository = { findOne: jest.fn() }
  const completedWorkoutSessionRepository = { findManyByPeriod: jest.fn() }

  const sut = new GetNutritionProgressUseCase(
    requestContext as unknown as RequestContextService,
    nutritionLogService as unknown as NutritionLogService,
    macroTargetService as unknown as MacroTargetService,
    dietPreferenceRepository as unknown as DietPreferenceRepository,
    profileRepository as unknown as ProfileRepository,
    workoutPreferenceRepository as unknown as WorkoutPreferenceRepository,
    completedWorkoutSessionRepository as unknown as CompletedWorkoutSessionRepository,
  )

  // 2026-11-23 é uma segunda-feira.
  const monday = new Date("2026-11-23T00:00:00.000Z")

  const macroTarget = {
    calories: 2000,
    proteinsInGrams: 150,
    carbohydratesInGrams: 200,
    fatsInGrams: 60,
    fibersInGrams: 28,
    addedSugarsInGrams: 50,
    totalSugarsInGrams: 90,
    trainingDayCalorieDelta: 200,
    restDayCalorieDelta: -100,
  }

  const nutritionLog = {
    totalCalories: 1000,
    totalProteinsInGrams: 75,
    totalCarbohydratesInGrams: 100,
    totalFatsInGrams: 30,
    totalFibersInGrams: 14,
    totalAddedSugarsInGrams: 10,
    totalSugarsInGrams: 20,
  }

  const mockSettings = (usesTrainingDayTargets: boolean) =>
    macroTargetService.getOrCalculate.mockResolvedValue({ macroTarget, settings: { usesTrainingDayTargets } })

  const findCaloriesTarget = (output: Awaited<ReturnType<typeof sut.execute>>) =>
    output.nutritionProgress.find(item => item.key === "calories")?.target

  beforeEach(() => {
    jest.clearAllMocks()
    dietPreferenceRepository.findOne.mockResolvedValue({ id: "dp-1" })
    profileRepository.findOne.mockResolvedValue({ id: "profile-1", timezone: "America/Sao_Paulo" })
    workoutPreferenceRepository.findOne.mockResolvedValue({ id: "wp-1", availableWeekDays: ["MONDAY", "WEDNESDAY"] })
    nutritionLogService.findOrCreate.mockResolvedValue(nutritionLog)
    completedWorkoutSessionRepository.findManyByPeriod.mockResolvedValue([])
  })

  it("returns a null day type and the average target when daily targets are off", async () => {
    mockSettings(false)

    const output = await sut.execute({ date: monday })

    expect(output.dayType).toBeNull()
    expect(findCaloriesTarget(output)).toBe(2000)
    expect(completedWorkoutSessionRepository.findManyByPeriod).not.toHaveBeenCalled()
  })

  it("returns TRAINING on a planned training week day", async () => {
    mockSettings(true)

    const output = await sut.execute({ date: monday })

    expect(output.dayType).toBe("TRAINING")
    expect(findCaloriesTarget(output)).toBe(2200)
    expect(completedWorkoutSessionRepository.findManyByPeriod).not.toHaveBeenCalled()
  })

  it("returns TRAINING on an unplanned day with a synced workout session", async () => {
    mockSettings(true)
    completedWorkoutSessionRepository.findManyByPeriod.mockResolvedValue([{ id: "session-1" }])

    const output = await sut.execute({ date: new Date("2026-11-24T00:00:00.000Z") })

    expect(output.dayType).toBe("TRAINING")
    expect(completedWorkoutSessionRepository.findManyByPeriod).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "user-1" }),
    )
  })

  it("returns REST on an unplanned day without workout sessions", async () => {
    mockSettings(true)

    const output = await sut.execute({ date: new Date("2026-11-24T00:00:00.000Z") })

    expect(output.dayType).toBe("REST")
    expect(findCaloriesTarget(output)).toBe(1900)
  })

  it("throws when the account is incomplete", async () => {
    profileRepository.findOne.mockResolvedValue(null)

    await expect(sut.execute({ date: monday })).rejects.toBeInstanceOf(IncompleteAccountError)
  })
})
