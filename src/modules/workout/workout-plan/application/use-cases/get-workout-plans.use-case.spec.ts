import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { GetWorkoutPlansUseCase } from "./get-workout-plans.use-case"

const USER_ID = "user-1"

const makeSut = async () => {
  const workoutPlanRepository = { findMany: jest.fn().mockResolvedValue([]) }

  const module = await Test.createTestingModule({
    providers: [
      GetWorkoutPlansUseCase,
      { provide: WorkoutPlanRepository, useValue: workoutPlanRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(GetWorkoutPlansUseCase), workoutPlanRepository }
}

describe("GetWorkoutPlansUseCase", () => {
  it("returns every plan of the current user, without filtering by status", async () => {
    const { sut, workoutPlanRepository } = await makeSut()
    const workoutPlan = { id: "workout-plan-1", isActive: false, workoutDays: [] }
    workoutPlanRepository.findMany.mockResolvedValueOnce([workoutPlan])

    const workoutPlans = await sut.execute()

    expect(workoutPlanRepository.findMany).toHaveBeenCalledWith(USER_ID)
    expect(workoutPlans).toEqual([workoutPlan])
  })

  it("returns an empty list when the user has no plan", async () => {
    const { sut } = await makeSut()

    await expect(sut.execute()).resolves.toEqual([])
  })
})
