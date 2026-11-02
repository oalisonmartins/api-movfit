import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { WorkoutSetTypeRepository } from "../../domain/repositories/workout-set-type.repository"
import { WorkoutSetTypeNotFoundError } from "../errors/workout-set-type-not-found.error"
import { DeleteWorkoutSetTypeUseCase } from "./delete-workout-set-type.use-case"

const USER_ID = "user-1"

const makeSut = async () => {
  const workoutSetTypeRepository = {
    findCustomById: jest.fn().mockResolvedValue({ id: "set-type-custom", userId: USER_ID }),
    findSystemByKey: jest.fn().mockResolvedValue({ id: "set-type-normal", key: "NORMAL" }),
    hasPerformedSets: jest.fn().mockResolvedValue(false),
    replaceInPlannedSets: jest.fn(),
    archive: jest.fn(),
    delete: jest.fn(),
  }
  const transaction = { run: jest.fn(callback => callback()) }

  const module = await Test.createTestingModule({
    providers: [
      DeleteWorkoutSetTypeUseCase,
      { provide: WorkoutSetTypeRepository, useValue: workoutSetTypeRepository },
      { provide: TransactionRunner, useValue: transaction },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(DeleteWorkoutSetTypeUseCase), workoutSetTypeRepository }
}

describe("DeleteWorkoutSetTypeUseCase", () => {
  it("moves planned sets to the default type and deletes an unused set type", async () => {
    const { sut, workoutSetTypeRepository } = await makeSut()

    await sut.execute({ workoutSetTypeId: "set-type-custom" })

    expect(workoutSetTypeRepository.findCustomById).toHaveBeenCalledWith({
      workoutSetTypeId: "set-type-custom",
      userId: USER_ID,
    })
    expect(workoutSetTypeRepository.replaceInPlannedSets).toHaveBeenCalledWith({
      fromWorkoutSetTypeId: "set-type-custom",
      toWorkoutSetTypeId: "set-type-normal",
    })
    expect(workoutSetTypeRepository.delete).toHaveBeenCalledWith("set-type-custom")
    expect(workoutSetTypeRepository.archive).not.toHaveBeenCalled()
  })

  it("archives a set type already used in performed sets", async () => {
    const { sut, workoutSetTypeRepository } = await makeSut()
    workoutSetTypeRepository.hasPerformedSets.mockResolvedValue(true)

    await sut.execute({ workoutSetTypeId: "set-type-custom" })

    expect(workoutSetTypeRepository.archive).toHaveBeenCalledWith("set-type-custom")
    expect(workoutSetTypeRepository.delete).not.toHaveBeenCalled()
  })

  it("throws when the set type is not a custom type of the user", async () => {
    const { sut, workoutSetTypeRepository } = await makeSut()
    workoutSetTypeRepository.findCustomById.mockResolvedValue(null)

    await expect(sut.execute({ workoutSetTypeId: "set-type-normal" })).rejects.toBeInstanceOf(
      WorkoutSetTypeNotFoundError,
    )
    expect(workoutSetTypeRepository.replaceInPlannedSets).not.toHaveBeenCalled()
  })
})
