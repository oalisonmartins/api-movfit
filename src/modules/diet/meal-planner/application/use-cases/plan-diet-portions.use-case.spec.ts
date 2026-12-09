import { Test } from "@nestjs/testing"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import { WorkoutPreferenceRepository } from "src/modules/workout/workout-preference/domain/repositories/workout-preference.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DuplicatedFoodIntoMealError } from "../../../application/errors/duplicated-food-into-meal.error"
import { MealTimeConflictError } from "../../../application/errors/meal-time-conflict.error"
import { DietPreferenceRepository } from "../../../diet-preference/domain/repositories/diet-preference.repository"
import { MealPlannerService } from "../services/meal-planner.service"
import { PlanDietPortionsUseCase } from "./plan-diet-portions.use-case"

const USER_ID = "user-1"
const PLAN = { dailyTarget: {}, totals: {}, fit: {}, meals: [] }

const makeSut = async () => {
  const profileRepository = { findOne: jest.fn().mockResolvedValue({ unitSystem: "IMPERIAL", language: "en" }) }
  const dietPreferenceRepository = { findOne: jest.fn().mockResolvedValue({ dietType: "STANDARD" }) }
  const workoutPreferenceRepository = { findOne: jest.fn().mockResolvedValue({ availableDaysPerWeek: 3 }) }
  const mealPlanner = { planDiet: jest.fn().mockResolvedValue(PLAN) }

  const module = await Test.createTestingModule({
    providers: [
      PlanDietPortionsUseCase,
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
      { provide: ProfileRepository, useValue: profileRepository },
      { provide: DietPreferenceRepository, useValue: dietPreferenceRepository },
      { provide: WorkoutPreferenceRepository, useValue: workoutPreferenceRepository },
      { provide: MealPlannerService, useValue: mealPlanner },
    ],
  }).compile()

  return { sut: module.get(PlanDietPortionsUseCase), mealPlanner, workoutPreferenceRepository }
}

describe("PlanDietPortionsUseCase", () => {
  it("plans with suggestions, converting the informed amounts to grams", async () => {
    const { sut, mealPlanner } = await makeSut()

    const output = await sut.execute({
      meals: [
        {
          name: "Lunch",
          scheduledTimeInSeconds: 43200,
          foods: [{ foodId: "food-1", amount: 4 }, { foodId: "food-2" }],
        },
      ],
    })

    expect(output).toEqual({ unitSystem: "IMPERIAL", ...PLAN })
    const [input] = mealPlanner.planDiet.mock.calls[0]
    expect(input.includeSuggestions).toBe(true)
    expect(input.meals[0].foods[0].lockedGrams).toBeCloseTo(113.398, 3)
    expect(input.meals[0].foods[1].lockedGrams).toBeNull()
  })

  it("accepts empty meals", async () => {
    const { sut, mealPlanner } = await makeSut()

    await sut.execute({ meals: [{ name: "Dinner", scheduledTimeInSeconds: 72000, foods: [] }] })

    expect(mealPlanner.planDiet).toHaveBeenCalledWith(
      expect.objectContaining({ meals: [expect.objectContaining({ name: "Dinner", foods: [] })] }),
    )
  })

  it("rejects two meals at the same time and repeated foods in a meal", async () => {
    const { sut } = await makeSut()

    await expect(
      sut.execute({
        meals: [
          { name: "Lunch", scheduledTimeInSeconds: 43200, foods: [] },
          { name: "Brunch", scheduledTimeInSeconds: 43200, foods: [] },
        ],
      }),
    ).rejects.toThrow(MealTimeConflictError)

    await expect(
      sut.execute({
        meals: [{ name: "Lunch", scheduledTimeInSeconds: 43200, foods: [{ foodId: "a" }, { foodId: "a" }] }],
      }),
    ).rejects.toThrow(DuplicatedFoodIntoMealError)
  })

  it("throws when the account is incomplete", async () => {
    const { sut, workoutPreferenceRepository } = await makeSut()
    workoutPreferenceRepository.findOne.mockResolvedValueOnce(null)

    await expect(sut.execute({ meals: [] })).rejects.toThrow(IncompleteAccountError)
  })
})
