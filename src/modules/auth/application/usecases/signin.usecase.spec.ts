import { BadRequestException } from '@nestjs/common'
import { SigninUsecase } from 'src/modules/auth/application/usecases/signin.usecase'
import { PasswordHasher } from 'src/modules/auth/domain/contracts/password-hasher.contract'
import { TokenGenerator } from 'src/modules/auth/domain/contracts/token-generator.contract'
import { UsersRepository } from 'src/modules/users/repositories/users-repository'

describe('SigninUsecase', () => {
  let sut: SigninUsecase

  let userRepository: jest.Mocked<Pick<UsersRepository, 'findOneByEmail'>>
  let passwordHasher: jest.Mocked<Pick<PasswordHasher, 'compare'>>
  let tokenGenerator: jest.Mocked<TokenGenerator>

  const mockInput = {
    email: 'teste@teste.com',
    password: '12345678aA@',
    confirmPassword: '12345678aA@',
  }

  const mockedUser = {
    id: 'user-1',
    name: 'user',
    email: mockInput.email,
    hasCompletedOnboarding: true,
    passwordHash: 'hash-da-senha',
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const mockedAccessToken = 'access-token'
  const mockedRefreshToken = 'refresh-token'

  beforeEach(() => {
    jest.clearAllMocks()

    userRepository = {
      findOneByEmail: jest.fn(),
    }

    passwordHasher = {
      compare: jest.fn(),
    }

    tokenGenerator = {
      generateAccessToken: jest.fn(),
      generateRefreshToken: jest.fn(),
    }

    sut = new SigninUsecase(
      userRepository as unknown as UsersRepository,
      passwordHasher as unknown as PasswordHasher,
      tokenGenerator,
    )
  })

  it('Deve inicializar corretamtente', () => {
    expect(userRepository).toBeDefined()
    expect(passwordHasher).toBeDefined()
    expect(tokenGenerator).toBeDefined()
    expect(sut).toBeDefined()
  })

  it('Deve lançar erro se usuário não for encontrado/credenciais inválidas', async () => {
    userRepository.findOneByEmail.mockResolvedValue(null)

    await expect(sut.execute(mockInput)).rejects.toThrow(
      new BadRequestException({
        message: 'E-mail ou senha inválidos.',
        code: 'INVALID_EMAIL_OR_PASSWORD',
      }),
    )

    expect(userRepository.findOneByEmail).toHaveBeenCalledWith(mockInput.email)
    expect(passwordHasher.compare).not.toHaveBeenCalled()
    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled()
    expect(tokenGenerator.generateRefreshToken).not.toHaveBeenCalled()
  })

  it('Deve lançar erro se a senha passada for inválida', async () => {
    userRepository.findOneByEmail.mockResolvedValue(mockedUser)
    passwordHasher.compare.mockResolvedValue(false)

    await expect(sut.execute(mockInput)).rejects.toThrow(
      new BadRequestException({
        message: 'E-mail ou senha inválidos.',
        code: 'INVALID_EMAIL_OR_PASSWORD',
      }),
    )

    expect(userRepository.findOneByEmail).toHaveBeenCalledWith(mockInput.email)
    expect(passwordHasher.compare).toHaveBeenCalledWith(mockInput.password, mockedUser.passwordHash)
    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled()
    expect(tokenGenerator.generateRefreshToken).not.toHaveBeenCalled()
  })

  it('Deve fazer login corretamente', async () => {
    userRepository.findOneByEmail.mockResolvedValue(mockedUser)
    passwordHasher.compare.mockResolvedValue(true)
    tokenGenerator.generateAccessToken.mockResolvedValue(mockedAccessToken)
    tokenGenerator.generateRefreshToken.mockResolvedValue(mockedRefreshToken)

    const result = await sut.execute(mockInput)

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
