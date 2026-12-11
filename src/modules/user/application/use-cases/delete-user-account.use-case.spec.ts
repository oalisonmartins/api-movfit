import { Test } from "@nestjs/testing"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import { UserRepository } from "../../domain/repositories/user.repository"
import { DeleteUserAccountUseCase } from "./delete-user-account.use-case"

const makeSut = async () => {
  const userRepository = {
    findOneById: jest.fn().mockResolvedValue({ id: "user-1" }),
    delete: jest.fn().mockResolvedValue(undefined),
  }

  const module = await Test.createTestingModule({
    providers: [
      DeleteUserAccountUseCase,
      { provide: UserRepository, useValue: userRepository },
      { provide: RequestContextService, useValue: { getUserId: () => "user-1" } },
    ],
  }).compile()

  return { sut: module.get(DeleteUserAccountUseCase), userRepository }
}

describe("DeleteUserAccountUseCase", () => {
  it("deletes the authenticated user", async () => {
    const { sut, userRepository } = await makeSut()

    await expect(sut.execute()).resolves.toBeUndefined()
    expect(userRepository.delete).toHaveBeenCalledWith("user-1")
  })

  it("throws when the user no longer exists", async () => {
    const { sut, userRepository } = await makeSut()
    userRepository.findOneById.mockResolvedValue(null)

    await expect(sut.execute()).rejects.toBeInstanceOf(UserNotFoundError)
    expect(userRepository.delete).not.toHaveBeenCalled()
  })
})
