import { UnauthorizedException } from '@nestjs/common'
import { RefreshTokensUsecase } from 'src/modules/auth/application/usecases/refresh-tokens.usecase'
import { TokenGenerator } from 'src/modules/auth/domain/contracts/token-generator.contract'
import { TokenVerificator } from 'src/modules/auth/domain/contracts/token-verificator.contract'
import { UsersRepository } from 'src/modules/users/repositories/users-repository'

describe('RefreshTokensUsecase', () => {
  let sut: RefreshTokensUsecase

  let tokenGenerator: jest.Mocked<TokenGenerator>
  let tokenVerificator: jest.Mocked<TokenVerificator>
  let userRepository: jest.Mocked<Pick<UsersRepository, 'findOneById'>>

  const mockInput = { refreshToken: 'refresh-token-1' }

  const mockPayload = {
    sub: 'usuario-1',
    exp: 100,
    iat: 100,
    jti: 'id-1',
  }

  const mockUser = {
    id: mockPayload.sub,
    name: 'alison',
    email: 'teste@teste.com',
    passwordHash: '12345678aA@',
    hasCompletedOnboarding: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const mockedAccessTokenResult = 'access-token-1'
  const mockedRefreshTokenResult = 'refresh-token-1'

  beforeEach(() => {
    jest.clearAllMocks()

    tokenGenerator = {
      generateAccessToken: jest.fn(),
      generateRefreshToken: jest.fn(),
    }

    tokenVerificator = {
      verify: jest.fn(),
    }

    userRepository = {
      findOneById: jest.fn(),
    }

    sut = new RefreshTokensUsecase(
      tokenGenerator,
      tokenVerificator,
      userRepository as unknown as UsersRepository,
    )

    tokenVerificator.verify.mockResolvedValue(mockPayload)
  })

  it('Deve inicializar corretamente', () => {
    expect(sut).toBeDefined()
    expect(tokenGenerator).toBeDefined()
    expect(tokenVerificator).toBeDefined()
    expect(userRepository).toBeDefined()
  })

  it('Deve lançar erro para usuário não existente', async () => {
    userRepository.findOneById.mockResolvedValue(null)

    await expect(sut.execute(mockInput)).rejects.toThrow(
      new UnauthorizedException({
        message: 'Usuário não existente',
        code: 'NONEXISTENT_USER',
      }),
    )

    expect(tokenVerificator.verify).toHaveBeenCalledWith(mockInput.refreshToken)
    expect(userRepository.findOneById).toHaveBeenCalledWith(mockPayload.sub)
    expect(tokenGenerator.generateAccessToken).not.toHaveBeenCalled()
    expect(tokenGenerator.generateRefreshToken).not.toHaveBeenCalled()
  })

  it('Deve gerar os tokens corretamente', async () => {
    userRepository.findOneById.mockResolvedValue(mockUser)
    tokenGenerator.generateAccessToken.mockResolvedValue(mockedAccessTokenResult)
    tokenGenerator.generateRefreshToken.mockResolvedValue(mockedRefreshTokenResult)

    const result = await sut.execute(mockInput)

    expect(tokenVerificator.verify).toHaveBeenCalledWith(mockInput.refreshToken)
    expect(userRepository.findOneById).toHaveBeenCalledWith(mockPayload.sub)
    expect(tokenGenerator.generateAccessToken).toHaveBeenCalledWith(mockPayload.sub)
    expect(tokenGenerator.generateRefreshToken).toHaveBeenCalledWith(mockPayload.sub)
    expect(result).toEqual({
      accessToken: mockedAccessTokenResult,
      refreshToken: mockedRefreshTokenResult,
    })
  })
})
