import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { WorkoutSetTypeRepository } from "../../domain/repositories/workout-set-type.repository"
import { WorkoutSetTypeAlreadyExistsError } from "../errors/workout-set-type-already-exists.error"
import { CreateWorkoutSetTypeUseCase } from "./create-workout-set-type.use-case"

const USER_ID = "user-1"

const makeSut = async () => {
  const workoutSetTypeRepository = {
    findAvailable: jest.fn().mockResolvedValue([{ id: "set-type-normal", name: "Válida", userId: null }]),
    findCustomByName: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockResolvedValue({ id: "set-type-custom" }),
    restore: jest.fn().mockResolvedValue({ id: "set-type-archived" }),
  }

  const module = await Test.createTestingModule({
    providers: [
      CreateWorkoutSetTypeUseCase,
      { provide: WorkoutSetTypeRepository, useValue: workoutSetTypeRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(CreateWorkoutSetTypeUseCase), workoutSetTypeRepository }
}

describe("CreateWorkoutSetTypeUseCase", () => {
  it("creates a custom set type with the trimmed name", async () => {
    const { sut, workoutSetTypeRepository } = await makeSut()

    await sut.execute({ name: "  Rest-pause  " })

    expect(workoutSetTypeRepository.create).toHaveBeenCalledWith({
      userId: USER_ID,
      name: "Rest-pause",
      isWorkingSet: false,
    })
  })

  it("throws when an available set type already has the same name", async () => {
    const { sut, workoutSetTypeRepository } = await makeSut()

    await expect(sut.execute({ name: "válida" })).rejects.toBeInstanceOf(WorkoutSetTypeAlreadyExistsError)
    expect(workoutSetTypeRepository.create).not.toHaveBeenCalled()
  })

  it("restores an archived set type with the same name", async () => {
    const { sut, workoutSetTypeRepository } = await makeSut()
    workoutSetTypeRepository.findCustomByName.mockResolvedValue({ id: "set-type-archived", name: "Rest-pause" })

    const { workoutSetType } = await sut.execute({ name: "Rest-pause", isWorkingSet: true })

    expect(workoutSetType).toEqual({ id: "set-type-archived" })
    expect(workoutSetTypeRepository.restore).toHaveBeenCalledWith({
      workoutSetTypeId: "set-type-archived",
      name: "Rest-pause",
      isWorkingSet: true,
    })
    expect(workoutSetTypeRepository.create).not.toHaveBeenCalled()
  })
})
