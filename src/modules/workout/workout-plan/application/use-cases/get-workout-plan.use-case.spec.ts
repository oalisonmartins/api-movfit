import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutPlanNotFoundError } from "../errors/workout-plan-not-found.error"
import { GetWorkoutPlanUseCase } from "./get-workout-plan.use-case"

const USER_ID = "user-1"
const WORKOUT_PLAN_ID = "workout-plan-1"

const makeSut = async () => {
  const workoutPlanRepository = {
    findOneById: jest.fn().mockResolvedValue({ id: WORKOUT_PLAN_ID, userId: USER_ID }),
  }

  const module = await Test.createTestingModule({
    providers: [
      GetWorkoutPlanUseCase,
      { provide: WorkoutPlanRepository, useValue: workoutPlanRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(GetWorkoutPlanUseCase), workoutPlanRepository }
}

describe("GetWorkoutPlanUseCase", () => {
  it("returns the plan scoped to the current user", async () => {
    const { sut, workoutPlanRepository } = await makeSut()

    const workoutPlan = await sut.execute({ workoutPlanId: WORKOUT_PLAN_ID })

    expect(workoutPlanRepository.findOneById).toHaveBeenCalledWith(USER_ID, WORKOUT_PLAN_ID)
    expect(workoutPlan.id).toBe(WORKOUT_PLAN_ID)
  })

  it("throws when the plan does not exist or belongs to another user", async () => {
    const { sut, workoutPlanRepository } = await makeSut()
    workoutPlanRepository.findOneById.mockResolvedValueOnce(null)

    await expect(sut.execute({ workoutPlanId: WORKOUT_PLAN_ID })).rejects.toThrow(WorkoutPlanNotFoundError)
  })
})
