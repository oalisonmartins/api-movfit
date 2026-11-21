import { Test } from "@nestjs/testing"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { UserRepository } from "../../domain/repositories/user.repository"
import { ExportUserDataUseCase } from "./export-user-data.use-case"

const makeSut = async () => {
  const userRepository = { findDataExport: jest.fn().mockResolvedValue({ account: { id: "user-1" } }) }

  const module = await Test.createTestingModule({
    providers: [
      ExportUserDataUseCase,
      { provide: UserRepository, useValue: userRepository },
      { provide: RequestContextService, useValue: { getUserId: () => "user-1" } },
    ],
  }).compile()

  return { sut: module.get(ExportUserDataUseCase), userRepository }
}

describe("ExportUserDataUseCase", () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it("exports the data of the authenticated user with the export date", async () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date("2026-11-21T12:00:00.000Z"))
    const { sut, userRepository } = await makeSut()

    await expect(sut.execute()).resolves.toEqual({
      exportedAt: new Date("2026-11-21T12:00:00.000Z"),
      data: { account: { id: "user-1" } },
    })
    expect(userRepository.findDataExport).toHaveBeenCalledWith("user-1")
  })

  it("throws when the user no longer exists", async () => {
    const { sut, userRepository } = await makeSut()
    userRepository.findDataExport.mockResolvedValue(null)

    await expect(sut.execute()).rejects.toBeInstanceOf(UserNotFoundError)
  })
})
