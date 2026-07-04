import { SignoutUsecase } from 'src/modules/auth/application/usecases/signout.usecase'
import { TokenBlacklist } from 'src/modules/auth/domain/contracts/token-blacklist.contract'
import { TokenVerificator } from 'src/modules/auth/domain/contracts/token-verificator.contract'

describe('SignoutUsecase', () => {
  let sut: SignoutUsecase

  let tokenBlacklist: jest.Mocked<Pick<TokenBlacklist, 'add'>>
  let tokenVerificator: jest.Mocked<TokenVerificator>

  const mockedInput = {
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
  }

  const frozenDate = new Date('2026-01-01T00:00:00Z')

  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(frozenDate)

    tokenBlacklist = {
      add: jest.fn(),
    }

    tokenVerificator = {
      verify: jest.fn(),
    }

    sut = new SignoutUsecase(tokenBlacklist as unknown as TokenBlacklist, tokenVerificator)
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('Deve inicializar corretamente', () => {
    expect(sut).toBeDefined()
    expect(tokenBlacklist).toBeDefined()
    expect(tokenVerificator).toBeDefined()
  })

  it('Deve revogar os tokens corretamente', async () => {
    const now = Math.floor(Date.now() / 1000)

    const mockedAccessTokenPayload = {
      exp: now + 300,
      iat: now,
      jti: '1000',
      sub: 'user-1',
    }

    const mockedRefreshTokenPayload = {
      exp: now + 600,
      iat: now,
      jti: '1500',
      sub: 'user-1',
    }

    tokenVerificator.verify.mockImplementation(async (token) => {
      return token === mockedInput.accessToken
        ? mockedAccessTokenPayload
        : mockedRefreshTokenPayload
    })

    await sut.execute(mockedInput)

    expect(tokenVerificator.verify).toHaveBeenCalledTimes(2)
    expect(tokenVerificator.verify).toHaveBeenCalledWith(mockedInput.accessToken)
    expect(tokenVerificator.verify).toHaveBeenCalledWith(mockedInput.refreshToken)

    expect(tokenBlacklist.add).toHaveBeenCalledTimes(2)
    expect(tokenBlacklist.add).toHaveBeenCalledWith(mockedAccessTokenPayload.jti, 300)
    expect(tokenBlacklist.add).toHaveBeenCalledWith(mockedRefreshTokenPayload.jti, 600)
  })
})
