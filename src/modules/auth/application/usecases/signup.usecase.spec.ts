import { ConflictException } from '@nestjs/common'
import { SignupUsecase } from 'src/modules/auth/application/usecases/signup.usecase'
import { PasswordHasher } from 'src/modules/auth/domain/contracts/password-hasher.contract'
import { TokenGenerator } from 'src/modules/auth/domain/contracts/token-generator.contract'
import { UsersRepository } from 'src/modules/users/repositories/users-repository'

describe('SignupUsecase', () => {
  let sut: SignupUsecase

  let userRepository: jest.Mocked<Pick<UsersRepository, 'findOneByEmail' | 'create'>>
  let passwordHasher: jest.Mocked<Pick<PasswordHasher, 'hash'>>
  let tokenGenerator: jest.Mocked<TokenGenerator>

  const mockedInput = {
    name: 'Teste',
    email: 'teste@teste.com',
    password: '12345678aA@',
  }

  const mockedUser = {
    id: 'user-1',
    name: mockedInput.name,
    email: mockedInput.email,
    hasCompletedOnboarding: true,
    passwordHash: mockedInput.password,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const mockedPasswordHash = 'aAucma@mafj#11249'
  const mockedAccessToken = 'access-token'
  const mockedRefreshToken = 'refresh-token'

  beforeEach(() => {
    jest.clearAllMocks()

    userRepository = {
      create: jest.fn(),
      findOneByEmail: jest.fn(),
    }

    passwordHasher = {
      hash: jest.fn(),
    }

    tokenGenerator = {
      generateAccessToken: jest.fn(),
      generateRefreshToken: jest.fn(),
    }

    sut = new SignupUsecase(
      userRepository as unknown as UsersRepository,
      passwordHasher as unknown as PasswordHasher,
      tokenGenerator,
    )
  })

  it('Deve lançar uma exceção caso o e-mail recebido já estiver em uso.', async () => {
    userRepository.findOneByEmail.mockResolvedValue(mockedUser)

    await expect(sut.execute(mockedInput)).rejects.toThrow(
      new ConflictException({
        message: 'Este e-mail já está em uso.',
        code: 'EMAIL_ALREADY_IN_USE',
      }),
    )

    expect(passwordHasher.hash).toHaveBeenCalledWith(mockedInput.password)
    expect(userRepository.findOneByEmail).toHaveBeenCalledWith(mockedInput.email)
  })

  it('Deve criar o usuário corretamente', async () => {
    passwordHasher.hash.mockResolvedValue(mockedPasswordHash)
    userRepository.create.mockResolvedValue(mockedUser)
    tokenGenerator.generateAccessToken.mockResolvedValue(mockedAccessToken)
    tokenGenerator.generateRefreshToken.mockResolvedValue(mockedRefreshToken)

    const result = await sut.execute(mockedInput)

    expect(passwordHasher.hash).toHaveBeenCalledWith(mockedInput.password)

    expect(userRepository.findOneByEmail).toHaveBeenCalledWith(mockedInput.email)

    expect(userRepository.create).toHaveBeenCalledWith({
      ...mockedInput,
      password: mockedPasswordHash,
    })

    expect(tokenGenerator.generateAccessToken).toHaveBeenCalledWith(mockedUser.id)

    expect(tokenGenerator.generateRefreshToken).toHaveBeenCalledWith(mockedUser.id)

    expect(result).toEqual({
      accessToken: mockedAccessToken,
      refreshToken: mockedRefreshToken,
    })
  })
})
