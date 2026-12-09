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
  it("returns the plans of the current user, without filtering by status", async () => {
    const { sut, workoutPlanRepository } = await makeSut()
    const workoutPlan = { id: "workout-plan-1", isActive: false, workoutDays: [] }
    workoutPlanRepository.findMany.mockResolvedValueOnce([workoutPlan])

    const result = await sut.execute({})

    expect(workoutPlanRepository.findMany).toHaveBeenCalledWith(USER_ID, undefined, { limit: 21, offset: 0 })
    expect(result).toEqual({ items: [workoutPlan], pagination: { limit: 20, offset: 0, hasMore: false } })
  })

  it("returns an empty list when the user has no plan", async () => {
    const { sut } = await makeSut()

    await expect(sut.execute({})).resolves.toMatchObject({ items: [] })
  })

  it("returns only the requested page and flags that more items exist", async () => {
    const { sut, workoutPlanRepository } = await makeSut()
    workoutPlanRepository.findMany.mockResolvedValue(Array.from({ length: 6 }, (_, index) => ({ id: `plan-${index}` })))

    const result = await sut.execute({ limit: 5, offset: 5 })

    expect(workoutPlanRepository.findMany).toHaveBeenCalledWith(USER_ID, undefined, { limit: 6, offset: 5 })
    expect(result.items).toHaveLength(5)
    expect(result.pagination).toEqual({ limit: 5, offset: 5, hasMore: true })
  })
})
