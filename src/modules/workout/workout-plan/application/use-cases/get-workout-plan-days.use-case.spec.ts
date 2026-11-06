import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutDayRepository } from "../../domain/repositories/workout-day.repository"
import { WorkoutPlanRepository } from "../../domain/repositories/workout-plan.repository"
import { WorkoutPlanNotFoundError } from "../errors/workout-plan-not-found.error"
import { GetWorkoutPlanDaysUseCase } from "./get-workout-plan-days.use-case"

const USER_ID = "user-1"
const WORKOUT_PLAN_ID = "workout-plan-1"

const WORKOUT_DAY = {
  id: "day-monday",
  name: "Push",
  isRest: false,
  weekDay: "MONDAY",
  exercises: [{ id: "exercise-bench", name: "Supino reto", order: 0, plannedSets: [] }],
}

const makeSut = async () => {
  const workoutPlanRepository = {
    findOneById: jest.fn().mockResolvedValue({ id: WORKOUT_PLAN_ID, userId: USER_ID }),
  }
  const workoutDayRepository = {
    findManyByWorkoutPlanId: jest.fn().mockResolvedValue([WORKOUT_DAY]),
  }

  const module = await Test.createTestingModule({
    providers: [
      GetWorkoutPlanDaysUseCase,
      { provide: WorkoutPlanRepository, useValue: workoutPlanRepository },
      { provide: WorkoutDayRepository, useValue: workoutDayRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(GetWorkoutPlanDaysUseCase), workoutPlanRepository, workoutDayRepository }
}

describe("GetWorkoutPlanDaysUseCase", () => {
  it("returns the days of the plan", async () => {
    const { sut, workoutDayRepository } = await makeSut()

    const workoutDays = await sut.execute({ workoutPlanId: WORKOUT_PLAN_ID })

    expect(workoutDayRepository.findManyByWorkoutPlanId).toHaveBeenCalledWith({
      userId: USER_ID,
      workoutPlanId: WORKOUT_PLAN_ID,
    })
    expect(workoutDays).toEqual([WORKOUT_DAY])
  })

  it("throws when the plan does not exist or belongs to another user", async () => {
    const { sut, workoutPlanRepository, workoutDayRepository } = await makeSut()
    workoutPlanRepository.findOneById.mockResolvedValueOnce(null)

    await expect(sut.execute({ workoutPlanId: WORKOUT_PLAN_ID })).rejects.toThrow(WorkoutPlanNotFoundError)
    expect(workoutDayRepository.findManyByWorkoutPlanId).not.toHaveBeenCalled()
  })
})
