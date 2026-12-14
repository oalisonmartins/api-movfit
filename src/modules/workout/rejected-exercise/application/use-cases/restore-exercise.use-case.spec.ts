import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { RejectedExerciseRepository } from "../../domain/repositories/rejected-exercise.repository"
import { RestoreExerciseUseCase } from "./restore-exercise.use-case"

const USER_ID = "user-1"

const makeSut = async () => {
  const rejectedExerciseRepository = { delete: jest.fn() }

  const module = await Test.createTestingModule({
    providers: [
      RestoreExerciseUseCase,
      { provide: RejectedExerciseRepository, useValue: rejectedExerciseRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(RestoreExerciseUseCase), rejectedExerciseRepository }
}

describe("RestoreExerciseUseCase", () => {
  it("removes the rejected exercise only for the current user", async () => {
    const { sut, rejectedExerciseRepository } = await makeSut()

    await sut.execute({ exerciseId: "mock-stiff" })

    expect(rejectedExerciseRepository.delete).toHaveBeenCalledWith({ userId: USER_ID, exerciseId: "mock-stiff" })
  })
})
