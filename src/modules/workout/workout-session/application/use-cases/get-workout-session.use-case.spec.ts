import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { CompletedWorkoutSessionRepository } from "../../domain/repositories/completed-workout-session.repository"
import { WorkoutSessionNotFoundError } from "../errors/workout-session-not-found.error"
import { GetWorkoutSessionUseCase } from "./get-workout-session.use-case"

const makeSut = async () => {
  const completedWorkoutSessionRepository = { findOneById: jest.fn().mockResolvedValue({ id: "session-1" }) }

  const module = await Test.createTestingModule({
    providers: [
      GetWorkoutSessionUseCase,
      { provide: CompletedWorkoutSessionRepository, useValue: completedWorkoutSessionRepository },
      { provide: RequestContextService, useValue: { getUserId: () => "user-1" } },
    ],
  }).compile()

  return { sut: module.get(GetWorkoutSessionUseCase), completedWorkoutSessionRepository }
}

describe("GetWorkoutSessionUseCase", () => {
  it("returns the session of the user", async () => {
    const { sut, completedWorkoutSessionRepository } = await makeSut()

    await expect(sut.execute({ workoutSessionId: "session-1" })).resolves.toEqual({ id: "session-1" })
    expect(completedWorkoutSessionRepository.findOneById).toHaveBeenCalledWith({
      userId: "user-1",
      workoutSessionId: "session-1",
    })
  })

  it("throws when the session does not exist for the user", async () => {
    const { sut, completedWorkoutSessionRepository } = await makeSut()
    completedWorkoutSessionRepository.findOneById.mockResolvedValue(null)

    await expect(sut.execute({ workoutSessionId: "session-9" })).rejects.toBeInstanceOf(WorkoutSessionNotFoundError)
  })
})
