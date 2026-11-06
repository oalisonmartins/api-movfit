import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutPlanNotFoundError } from "../errors/workout-plan-not-found.error"
import { ActivateWorkoutPlanUseCase } from "./activate-workout-plan.use-case"

const USER_ID = "user-1"
const WORKOUT_PLAN_ID = "workout-plan-1"

const makeSut = async () => {
  const workoutPlanRepository = {
    findOneById: jest.fn().mockResolvedValue({ id: WORKOUT_PLAN_ID, userId: USER_ID }),
    activate: jest.fn().mockResolvedValue(undefined),
  }

  const module = await Test.createTestingModule({
    providers: [
      ActivateWorkoutPlanUseCase,
      { provide: WorkoutPlanRepository, useValue: workoutPlanRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(ActivateWorkoutPlanUseCase), workoutPlanRepository }
}

describe("ActivateWorkoutPlanUseCase", () => {
  it("activates a plan that belongs to the current user", async () => {
    const { sut, workoutPlanRepository } = await makeSut()

    await sut.execute({ workoutPlanId: WORKOUT_PLAN_ID })

    expect(workoutPlanRepository.findOneById).toHaveBeenCalledWith(USER_ID, WORKOUT_PLAN_ID)
    expect(workoutPlanRepository.activate).toHaveBeenCalledWith(USER_ID, WORKOUT_PLAN_ID)
  })

  it("throws without touching the database when the plan does not belong to the user", async () => {
    const { sut, workoutPlanRepository } = await makeSut()
    workoutPlanRepository.findOneById.mockResolvedValueOnce(null)

    await expect(sut.execute({ workoutPlanId: WORKOUT_PLAN_ID })).rejects.toBeInstanceOf(WorkoutPlanNotFoundError)

    expect(workoutPlanRepository.activate).not.toHaveBeenCalled()
  })
})
