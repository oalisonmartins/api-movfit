import { Test } from "@nestjs/testing"
import { RequestContextService } from "src/shared/context/request-context.service"
import { DietRepository } from "../../domain/repositories/diet.repository"
import { DietNotFoundError } from "../errors/diet-not-found.error"
import { GetDietUseCase } from "./get-diet.use-case"

const USER_ID = "user-1"
const DIET_ID = "diet-1"

const makeSut = async () => {
  const dietRepository = {
    findOne: jest.fn().mockResolvedValue({ id: DIET_ID, userId: USER_ID, meals: [] }),
  }

  const module = await Test.createTestingModule({
    providers: [
      GetDietUseCase,
      { provide: DietRepository, useValue: dietRepository },
      { provide: RequestContextService, useValue: { getUserId: () => USER_ID } },
    ],
  }).compile()

  return { sut: module.get(GetDietUseCase), dietRepository }
}

describe("GetDietUseCase", () => {
  it("returns the diet scoped to the current user", async () => {
    const { sut, dietRepository } = await makeSut()

    const diet = await sut.execute({ dietId: DIET_ID })

    expect(dietRepository.findOne).toHaveBeenCalledWith(USER_ID, { id: DIET_ID })
    expect(diet.id).toBe(DIET_ID)
  })

  it("throws when the diet does not exist or belongs to another user", async () => {
    const { sut, dietRepository } = await makeSut()
    dietRepository.findOne.mockResolvedValueOnce(null)

    await expect(sut.execute({ dietId: DIET_ID })).rejects.toThrow(DietNotFoundError)
  })
})
