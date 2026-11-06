import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietRepository } from "../../domain/repositories/diet.repository"
import { GetActiveDietsUseCase } from "./get-active-diets.use-case"

const USER_ID = "user-1"

const makeSut = async () => {
  const dietRepository = { findMany: jest.fn().mockResolvedValue([]) }

  const module = await Test.createTestingModule({
    providers: [
      GetActiveDietsUseCase,
      { provide: DietRepository, useValue: dietRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(GetActiveDietsUseCase), dietRepository }
}

describe("GetActiveDietsUseCase", () => {
  it("returns only the active diets of the current user", async () => {
    const { sut, dietRepository } = await makeSut()
    const activeDiet = { id: "diet-1", isActive: true, meals: [] }
    dietRepository.findMany.mockResolvedValueOnce([activeDiet])

    const activeDiets = await sut.execute()

    expect(dietRepository.findMany).toHaveBeenCalledWith(USER_ID, true)
    expect(activeDiets).toEqual([activeDiet])
  })

  it("returns an empty list when the user has no active diet", async () => {
    const { sut } = await makeSut()

    await expect(sut.execute()).resolves.toEqual([])
  })
})
