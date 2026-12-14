import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { RejectedExerciseRepository } from "../../domain/repositories/rejected-exercise.repository"
import { RejectExerciseUseCase } from "./reject-exercise.use-case"

const USER_ID = "user-1"

const makeSut = async () => {
  const rejectedExerciseRepository = {
    upsert: jest.fn().mockImplementation(input => ({ id: "rejected-1", createdAt: new Date(), ...input })),
  }

  const module = await Test.createTestingModule({
    providers: [
      RejectExerciseUseCase,
      { provide: RejectedExerciseRepository, useValue: rejectedExerciseRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(RejectExerciseUseCase), rejectedExerciseRepository }
}

describe("RejectExerciseUseCase", () => {
  it("saves the rejected exercise for the current user with trimmed values", async () => {
    const { sut, rejectedExerciseRepository } = await makeSut()

    const { rejectedExercise } = await sut.execute({ exerciseId: "mock-stiff", name: "Stiff" })

    expect(rejectedExerciseRepository.upsert).toHaveBeenCalledWith({
      userId: USER_ID,
      exerciseId: "mock-stiff",
      name: "Stiff",
    })
    expect(rejectedExercise).toMatchObject({ exerciseId: "mock-stiff", name: "Stiff", userId: USER_ID })
  })
})
