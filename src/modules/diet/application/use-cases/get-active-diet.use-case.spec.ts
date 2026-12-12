import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietRepository } from "../../domain/repositories/diet.repository"
import { GetActiveDietUseCase } from "./get-active-diet.use-case"

const USER_ID = "user-1"

const makeSut = async () => {
  const dietRepository = { findOne: jest.fn().mockResolvedValue(null) }

  const module = await Test.createTestingModule({
    providers: [
      GetActiveDietUseCase,
      { provide: DietRepository, useValue: dietRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(GetActiveDietUseCase), dietRepository }
}

describe("GetActiveDietUseCase", () => {
  it("returns the active diet of the current user", async () => {
    const { sut, dietRepository } = await makeSut()
    const activeDiet = { id: "diet-1", isActive: true }
    dietRepository.findOne.mockResolvedValueOnce(activeDiet)

    await expect(sut.execute()).resolves.toBe(activeDiet)
    expect(dietRepository.findOne).toHaveBeenCalledWith(USER_ID, { isActive: true })
  })

  it("returns null when the user has no active diet", async () => {
    const { sut } = await makeSut()

    await expect(sut.execute()).resolves.toBeNull()
  })
})
