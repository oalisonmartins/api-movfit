import type { TestingModule } from "@nestjs/testing"
import { Test } from "@nestjs/testing"
import { InvalidEmailOrPasswordError } from "src/modules/auth/application/errors/invalid-email-or-password.error"
import { SigninUseCase } from "src/modules/auth/application/use-cases/signin.use-case"
import { PasswordHasher } from "src/modules/auth/domain/contracts/password-hasher.contract"
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract"
import type { User } from "src/modules/user/domain/entities/user.entity"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import type { SigninInput } from "../types/signin.type"

describe("SigninUseCase", () => {
  let signinUseCase: SigninUseCase
  let userRepository: UserRepository
  let passwordHasher: PasswordHasher
  let tokenGenerator: TokenGenerator

  const mockInput: SigninInput = {
    email: "teste@teste.com",
    password: "12345678aA@",
  }

  const mockedUser: User = {
    id: "user-1",
    name: "user",
    email: mockInput.email,
    hasCompletedOnboarding: true,
    passwordHash: "hash_da_senha",
    lastWeightReminderSentAt: null,
    passwordChangedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const mockedAccessToken = "access_token"
  const mockedRefreshToken = "refresh_token"

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SigninUseCase,
        {
          provide: UserRepository,
          useValue: {
            findOneByEmail: jest.fn(),
          },
        },
        {
          provide: PasswordHasher,
          useValue: {
            compare: jest.fn(),
          },
        },
        {
          provide: TokenGenerator,
          useValue: {
            generateAccessToken: jest.fn(),
            generateRefreshToken: jest.fn(),
          },
        },
      ],
    }).compile()

    signinUseCase = module.get(SigninUseCase)
    userRepository = module.get(UserRepository)
    passwordHasher = module.get(PasswordHasher)
    tokenGenerator = module.get(TokenGenerator)
  })

  it("Deve inicializar corretamtente", () => {
    expect(userRepository).toBeDefined()
    expect(passwordHasher).toBeDefined()
    expect(tokenGenerator).toBeDefined()
    expect(signinUseCase).toBeDefined()
  })

  it("Deve lançar erro quando a conta não tem senha (criada por login social)", async () => {
    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue({ ...mockedUser, passwordHash: null })

    await expect(signinUseCase.execute(mockInput)).rejects.toThrow(new InvalidEmailOrPasswordError())
    expect(passwordHasher.compare).not.toHaveBeenCalled()
  })

  it("Deve lançar erro se usuário não for encontrado/credenciais inválidas", async () => {
    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue(null)

    await expect(signinUseCase.execute(mockInput)).rejects.toThrow(new InvalidEmailOrPasswordError())

    expect(userRepository.findOneByEmail).toHaveBeenCalledWith(mockInput.email)
    expect(passwordHasher.compare).not.toHaveBeenCalled()
    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled()
    expect(tokenGenerator.generateRefreshToken).not.toHaveBeenCalled()
  })

  it("Deve lançar erro se a senha passada for inválida", async () => {
    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue(mockedUser)
    jest.spyOn(passwordHasher, "compare").mockResolvedValue(false)

    await expect(signinUseCase.execute(mockInput)).rejects.toThrow(new InvalidEmailOrPasswordError())

    expect(userRepository.findOneByEmail).toHaveBeenCalledWith(mockInput.email)
    expect(passwordHasher.compare).toHaveBeenCalledWith(mockInput.password, mockedUser.passwordHash)
    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled()
    expect(tokenGenerator.generateRefreshToken).not.toHaveBeenCalled()
  })

  it("Deve fazer login corretamente", async () => {
    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue(mockedUser)
    jest.spyOn(passwordHasher, "compare").mockResolvedValue(true)
    jest.spyOn(tokenGenerator, "generateAccessToken").mockResolvedValue(mockedAccessToken)
    jest.spyOn(tokenGenerator, "generateRefreshToken").mockResolvedValue(mockedRefreshToken)

    const result = await signinUseCase.execute(mockInput)

    expect(userRepository.findOneByEmail).toHaveBeenCalledWith(mockInput.email)
    expect(passwordHasher.compare).toHaveBeenCalledWith(mockInput.password, mockedUser.passwordHash)
    expect(tokenGenerator.generateAccessToken).toHaveBeenCalledWith(mockedUser.id)
    expect(tokenGenerator.generateRefreshToken).toHaveBeenCalledWith(mockedUser.id)
    expect(result).toEqual({
      accessToken: mockedAccessToken,
      refreshToken: mockedRefreshToken,
    })
  })
})
