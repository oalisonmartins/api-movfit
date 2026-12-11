import { Test } from "@nestjs/testing"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import type { User } from "src/modules/user/domain/entities/user.entity"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { OnboardingService } from "./onboarding.service"

const USER_ID = "user-1"

const makeUser = (overrides: Partial<User> = {}): User => ({
  id: USER_ID,
  name: "user",
  email: "user@email.test",
  passwordHash: "hash_da_senha",
  hasCompletedOnboarding: false,
  passwordChangedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
})

const makeSut = async () => {
  const userRepository = {
    findOneById: jest.fn<Promise<User | null>, [string]>().mockResolvedValue(makeUser()),
  }

  const module = await Test.createTestingModule({
    providers: [OnboardingService, { provide: UserRepository, useValue: userRepository }],
  }).compile()

  return { sut: module.get(OnboardingService), userRepository }
}

describe("OnboardingService", () => {
  it("should return true when the user has completed the onboarding", async () => {
    const { sut, userRepository } = await makeSut()
    userRepository.findOneById.mockResolvedValueOnce(makeUser({ hasCompletedOnboarding: true }))

    await expect(sut.hasCompleted(USER_ID)).resolves.toBe(true)
    expect(userRepository.findOneById).toHaveBeenCalledWith(USER_ID)
  })

  it("should return false when the user has not completed the onboarding", async () => {
    const { sut } = await makeSut()

    await expect(sut.hasCompleted(USER_ID)).resolves.toBe(false)
  })

  it("should throw UserNotFoundError when the user does not exist", async () => {
    const { sut, userRepository } = await makeSut()
    userRepository.findOneById.mockResolvedValueOnce(null)

    await expect(sut.hasCompleted(USER_ID)).rejects.toBeInstanceOf(UserNotFoundError)
  })
})
