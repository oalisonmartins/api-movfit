import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { GetActiveWorkoutPlansUseCase } from "./get-active-workout-plans.use-case"

const USER_ID = "user-1"

const makeSut = async () => {
  const workoutPlanRepository = { findMany: jest.fn().mockResolvedValue([]) }

  const module = await Test.createTestingModule({
    providers: [
      GetActiveWorkoutPlansUseCase,
      { provide: WorkoutPlanRepository, useValue: workoutPlanRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(GetActiveWorkoutPlansUseCase), workoutPlanRepository }
}

describe("GetActiveWorkoutPlansUseCase", () => {
  it("returns only the active plans of the current user", async () => {
    const { sut, workoutPlanRepository } = await makeSut()
    const activeWorkoutPlan = { id: "workout-plan-1", isActive: true, workoutDays: [] }
    workoutPlanRepository.findMany.mockResolvedValueOnce([activeWorkoutPlan])

    const activeWorkoutPlans = await sut.execute()

    expect(workoutPlanRepository.findMany).toHaveBeenCalledWith(USER_ID, true)
    expect(activeWorkoutPlans).toEqual([activeWorkoutPlan])
  })

  it("returns an empty list when the user has no active plan", async () => {
    const { sut } = await makeSut()

    await expect(sut.execute()).resolves.toEqual([])
  })
})
