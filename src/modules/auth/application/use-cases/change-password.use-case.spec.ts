import type { TestingModule } from "@nestjs/testing"
import { Test } from "@nestjs/testing"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { CurrentPasswordRequiredError } from "src/modules/auth/application/errors/current-password-required.error"
import { IncorrectCurrentPasswordError } from "src/modules/auth/application/errors/incorrect-current-password.error"
import { ChangePasswordUseCase } from "src/modules/auth/application/use-cases/change-password.use-case"
import { PasswordHasher } from "src/modules/auth/domain/contracts/password-hasher.contract"
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract"
import type { User } from "src/modules/user/domain/entities/user.entity"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { ChangePasswordInput } from "../types/change-password.type"

describe("ChangePasswordUseCase", () => {
  let changePasswordUseCase: ChangePasswordUseCase
  let userRepository: UserRepository
  let passwordHasher: PasswordHasher
  let tokenGenerator: TokenGenerator

  const mockedInput: ChangePasswordInput = {
    currentPassword: "12345678aA@",
    newPassword: "87654321aA@",
  }

  const mockedUser: User = {
    id: "user-1",
    name: "user",
    email: "user@email.test",
    passwordHash: "hash_antigo",
    hasCompletedOnboarding: true,
    lastWeightReminderSentAt: null,
    passwordChangedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChangePasswordUseCase,
        {
          provide: UserRepository,
          useValue: {
            findOneById: jest.fn().mockResolvedValue(mockedUser),
            changePassword: jest.fn(),
          },
        },
        {
          provide: PasswordHasher,
          useValue: {
            compare: jest.fn().mockResolvedValue(true),
            hash: jest.fn().mockResolvedValue("hash_novo"),
          },
        },
        {
          provide: TokenGenerator,
          useValue: {
            generateAccessToken: jest.fn().mockResolvedValue("access_token_novo"),
            generateRefreshToken: jest.fn().mockResolvedValue("refresh_token_novo"),
          },
        },
        {
          provide: RequestContextService,
          useValue: {
            getUserId: jest.fn().mockReturnValue(mockedUser.id),
          },
        },
      ],
    }).compile()

    changePasswordUseCase = module.get(ChangePasswordUseCase)
    userRepository = module.get(UserRepository)
    passwordHasher = module.get(PasswordHasher)
    tokenGenerator = module.get(TokenGenerator)
  })

  it("Deve trocar a senha e emitir novos tokens", async () => {
    const result = await changePasswordUseCase.execute(mockedInput)

    expect(userRepository.findOneById).toHaveBeenCalledWith(mockedUser.id)
    expect(passwordHasher.compare).toHaveBeenCalledWith(mockedInput.currentPassword, mockedUser.passwordHash)
    expect(passwordHasher.hash).toHaveBeenCalledWith(mockedInput.newPassword)
    expect(userRepository.changePassword).toHaveBeenCalledWith(mockedUser.id, "hash_novo")
    expect(tokenGenerator.generateAccessToken).toHaveBeenCalledWith(mockedUser.id)
    expect(tokenGenerator.generateRefreshToken).toHaveBeenCalledWith(mockedUser.id)
    expect(result).toEqual({
      accessToken: "access_token_novo",
      refreshToken: "refresh_token_novo",
    })
  })

  it("Deve emitir os novos tokens somente depois de persistir a troca", async () => {
    const calls: string[] = []
    jest.spyOn(userRepository, "changePassword").mockImplementation(async () => {
      calls.push("changePassword")
      return mockedUser
    })
    jest.spyOn(tokenGenerator, "generateAccessToken").mockImplementation(async () => {
      calls.push("generateAccessToken")
      return "access_token_novo"
    })

    await changePasswordUseCase.execute(mockedInput)

    expect(calls).toEqual(["changePassword", "generateAccessToken"])
  })

  it("Deve lançar IncorrectCurrentPasswordError quando a senha atual não confere", async () => {
    jest.spyOn(passwordHasher, "compare").mockResolvedValue(false)

    await expect(changePasswordUseCase.execute(mockedInput)).rejects.toBeInstanceOf(IncorrectCurrentPasswordError)

    expect(passwordHasher.hash).not.toHaveBeenCalled()
    expect(userRepository.changePassword).not.toHaveBeenCalled()
    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled()
  })

  it("Deve criar a primeira senha de uma conta sem senha sem pedir a senha atual", async () => {
    jest.spyOn(userRepository, "findOneById").mockResolvedValue({ ...mockedUser, passwordHash: null })

    await changePasswordUseCase.execute({ newPassword: mockedInput.newPassword })

    expect(passwordHasher.compare).not.toHaveBeenCalled()
    expect(userRepository.changePassword).toHaveBeenCalledWith(mockedUser.id, "hash_novo")
  })

  it("Deve exigir a senha atual quando a conta já tem senha", async () => {
    await expect(changePasswordUseCase.execute({ newPassword: mockedInput.newPassword })).rejects.toBeInstanceOf(
      CurrentPasswordRequiredError,
    )

    expect(userRepository.changePassword).not.toHaveBeenCalled()
  })

  it("Deve lançar UserNotFoundError quando o usuário não existe", async () => {
    jest.spyOn(userRepository, "findOneById").mockResolvedValue(null)

    await expect(changePasswordUseCase.execute(mockedInput)).rejects.toBeInstanceOf(UserNotFoundError)

    expect(userRepository.changePassword).not.toHaveBeenCalled()
  })
})
