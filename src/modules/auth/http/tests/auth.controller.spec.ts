import { AuthOutput } from "../../application/types/auth.types"
import { RefreshTokensInput } from "../../application/types/refresh-tokens.types"
import { SigninInput } from "../../application/types/signin.types"
import { SignoutInput } from "../../application/types/signout.types"
import { SignupInput } from "../../application/types/signup.types"
import { AuthController } from "../auth.controller"

describe("AuthController", () => {
  let controller: AuthController

  const signupUseCaseMock = {
    execute: jest.fn(),
  }

  const signinUseCaseMock = {
    execute: jest.fn(),
  }

  const signoutUseCaseMock = {
    execute: jest.fn(),
  }

  const refreshTokensUseCaseMock = {
    execute: jest.fn(),
  }

  const authResponseDto: AuthOutput = {
    accessToken: "access_token",
    refreshToken: "refresh_token",
  }

  beforeEach(() => {
    controller = new AuthController(
      signinUseCaseMock as any,
      signupUseCaseMock as any,
      signoutUseCaseMock as any,
      refreshTokensUseCaseMock as any,
    )
  })

  it("Should call SigninUseCase correctly", async () => {
    const signinRequestDto: SigninInput = {
      email: "user@email.test",
      password: "12345678aA@",
      passwordConfirmation: "12345678aA@",
    }

    signinUseCaseMock.execute.mockResolvedValue(authResponseDto)

    const signinResponse = await controller.signin(signinRequestDto)

    expect(signinUseCaseMock.execute).toHaveBeenCalledWith(signinRequestDto)
    expect(signinResponse).toEqual(authResponseDto)
  })

  it("Should call SignupUseCase correctly", async () => {
    const signupRequestDto: SignupInput = {
      name: "User",
      email: "user@email.test",
      password: "12345678aA@",
    }

    signupUseCaseMock.execute.mockResolvedValue(authResponseDto)

    const signupResponse = await controller.signup(signupRequestDto)

    expect(signupUseCaseMock.execute).toHaveBeenCalledWith(signupRequestDto)
    expect(signupResponse).toEqual(authResponseDto)
  })

  it("Should call SignoutUseCase correctly", async () => {
    const signoutRequestDto: SignoutInput = {
      accessToken: "access_token",
      refreshToken: "refresh_token",
    }

    const signoutResponse = await controller.signout(signoutRequestDto)

    expect(signoutUseCaseMock.execute).toHaveBeenCalledWith(signoutRequestDto)
    expect(signoutResponse).toBe(undefined)
  })

  it("Should call RefreshTokensUseCase correctly", async () => {
    const refreshTokensRequestDto: RefreshTokensInput = {
      refreshToken: "refresh_token",
    }

    refreshTokensUseCaseMock.execute.mockResolvedValueOnce(authResponseDto)

    const refreshTokensOutput = await controller.refreshTokens(refreshTokensRequestDto)

    expect(refreshTokensUseCaseMock.execute).toHaveBeenCalledWith(refreshTokensRequestDto)
    expect(refreshTokensOutput).toEqual(authResponseDto)
  })
})
