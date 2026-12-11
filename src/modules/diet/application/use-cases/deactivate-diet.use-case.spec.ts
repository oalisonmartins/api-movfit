import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietRepository } from "../../domain/repositories/diet.repository"
import { DietNotFoundError } from "../errors/diet-not-found.error"
import { DeactivateDietUseCase } from "./deactivate-diet.use-case"

const USER_ID = "user-1"
const DIET_ID = "diet-1"

const makeSut = async () => {
  const dietRepository = {
    findOne: jest.fn().mockResolvedValue({ id: DIET_ID, userId: USER_ID, isActive: true }),
    deactivate: jest.fn().mockResolvedValue(undefined),
  }

  const module = await Test.createTestingModule({
    providers: [
      DeactivateDietUseCase,
      { provide: DietRepository, useValue: dietRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(DeactivateDietUseCase), dietRepository }
}

describe("DeactivateDietUseCase", () => {
  it("deactivates the active diet of the current user", async () => {
    const { sut, dietRepository } = await makeSut()

    await sut.execute({ dietId: DIET_ID })

    expect(dietRepository.findOne).toHaveBeenCalledWith(USER_ID, { id: DIET_ID })
    expect(dietRepository.deactivate).toHaveBeenCalledWith(USER_ID, DIET_ID)
  })

  it("does nothing when the diet is already inactive", async () => {
    const { sut, dietRepository } = await makeSut()
    dietRepository.findOne.mockResolvedValueOnce({ id: DIET_ID, userId: USER_ID, isActive: false })

    await sut.execute({ dietId: DIET_ID })

    expect(dietRepository.deactivate).not.toHaveBeenCalled()
  })

  it("throws when the diet does not exist or belongs to another user", async () => {
    const { sut, dietRepository } = await makeSut()
    dietRepository.findOne.mockResolvedValueOnce(null)

    await expect(sut.execute({ dietId: DIET_ID })).rejects.toThrow(DietNotFoundError)
    expect(dietRepository.deactivate).not.toHaveBeenCalled()
  })
})
