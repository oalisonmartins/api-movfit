import { Test } from "@nestjs/testing"
import { DietRepository } from "src/modules/diet/domain/repositories/diet.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import { GetDietsUseCase } from "./get-diets.use-case"

const makeSut = async () => {
  const dietRepository = { findMany: jest.fn().mockResolvedValue([]) }

  const module = await Test.createTestingModule({
    providers: [
      GetDietsUseCase,
      { provide: DietRepository, useValue: dietRepository },
      { provide: RequestContextService, useValue: { getUserId: () => "user-1" } },
    ],
  }).compile()

  return { sut: module.get(GetDietsUseCase), dietRepository }
}

const makeItems = (count: number) => Array.from({ length: count }, (_, index) => ({ id: `diet-${index}` }))

describe("GetDietsUseCase pagination", () => {
  it("asks the repository for the default page (20 items) plus one to detect a next page", async () => {
    const { sut, dietRepository } = await makeSut()

    await sut.execute({})

    expect(dietRepository.findMany).toHaveBeenCalledWith("user-1", undefined, { limit: 21, offset: 0 })
  })

  it("returns only the requested page and flags that more items exist", async () => {
    const { sut, dietRepository } = await makeSut()
    dietRepository.findMany.mockResolvedValue(makeItems(6))

    const result = await sut.execute({ limit: 5, offset: 10 })

    expect(dietRepository.findMany).toHaveBeenCalledWith("user-1", undefined, { limit: 6, offset: 10 })
    expect(result.items).toHaveLength(5)
    expect(result.pagination).toEqual({ limit: 5, offset: 10, hasMore: true })
  })

  it("flags the last page", async () => {
    const { sut, dietRepository } = await makeSut()
    dietRepository.findMany.mockResolvedValue(makeItems(3))

    const result = await sut.execute({})

    expect(result.items).toHaveLength(3)
    expect(result.pagination).toEqual({ limit: 20, offset: 0, hasMore: false })
  })
})
