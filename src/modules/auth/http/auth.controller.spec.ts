import type { ConfigService } from "@nestjs/config"
import { AuthOutput } from "../application/types/auth.type"
import { ChangePasswordInput } from "../application/types/change-password.type"
import { ForgotPasswordInput } from "../application/types/forgot-password.type"
import { RefreshTokensInput } from "../application/types/refresh-tokens.type"
import { ResetPasswordInput } from "../application/types/reset-password.type"
import { SigninInput } from "../application/types/signin.type"
import { SignoutInput } from "../application/types/signout.type"
import { SignupInput } from "../application/types/signup.type"
import { ChangePasswordUseCase } from "../application/use-cases/change-password.use-case"
import { ForgotPasswordUseCase } from "../application/use-cases/forgot-password.use-case"
import { ResetPasswordUseCase } from "../application/use-cases/reset-password.use-case"
import { SigninWithSocialProviderUseCase } from "../application/use-cases/signin-with-social-provider.use-case"
import { AuthController } from "./auth.controller"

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

  const forgotPasswordUseCaseMock = {
    execute: jest.fn(),
  }

  const resetPasswordUseCaseMock = {
    execute: jest.fn(),
  }

  const changePasswordUseCaseMock = {
    execute: jest.fn(),
  }

  const signinWithSocialProviderUseCaseMock = {
    execute: jest.fn(),
  }

  const configServiceMock = {
    getOrThrow: jest.fn().mockReturnValue("movfit-app://reset-password"),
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
      forgotPasswordUseCaseMock as unknown as ForgotPasswordUseCase,
      resetPasswordUseCaseMock as unknown as ResetPasswordUseCase,
      changePasswordUseCaseMock as unknown as ChangePasswordUseCase,
      signinWithSocialProviderUseCaseMock as unknown as SigninWithSocialProviderUseCase,
      configServiceMock as unknown as ConfigService,
    )
  })

  it("Should call SigninUseCase correctly", async () => {
    const signinRequestDto: SigninInput = {
      email: "user@email.test",
      password: "12345678aA@",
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

  it("Should call ForgotPasswordUseCase correctly", async () => {
    const forgotPasswordRequestDto: ForgotPasswordInput = {
      email: "user@email.test",
    }

    const forgotPasswordResponse = await controller.forgotPassword(forgotPasswordRequestDto)

    expect(forgotPasswordUseCaseMock.execute).toHaveBeenCalledWith(forgotPasswordRequestDto)
    expect(forgotPasswordResponse).toBe(undefined)
  })

  it("Should call ResetPasswordUseCase correctly", async () => {
    const resetPasswordRequestDto: ResetPasswordInput = {
      token: "password_reset_token",
      newPassword: "87654321aA@",
    }

    const resetPasswordResponse = await controller.resetPassword(resetPasswordRequestDto)

    expect(resetPasswordUseCaseMock.execute).toHaveBeenCalledWith(resetPasswordRequestDto)
    expect(resetPasswordResponse).toBe(undefined)
  })

  it("Should call ChangePasswordUseCase correctly", async () => {
    const changePasswordRequestDto: ChangePasswordInput = {
      currentPassword: "12345678aA@",
      newPassword: "87654321aA@",
    }

    changePasswordUseCaseMock.execute.mockResolvedValue(authResponseDto)

    const changePasswordResponse = await controller.changePassword(changePasswordRequestDto)

    expect(changePasswordUseCaseMock.execute).toHaveBeenCalledWith(changePasswordRequestDto)
    expect(changePasswordResponse).toEqual(authResponseDto)
  })

  it("Should call SigninWithSocialProviderUseCase correctly", async () => {
    signinWithSocialProviderUseCaseMock.execute.mockResolvedValue(authResponseDto)

    const response = await controller.signinWithSocialProvider({
      provider: "APPLE",
      identityToken: "identity-token",
      name: "Maria",
    })

    expect(signinWithSocialProviderUseCaseMock.execute).toHaveBeenCalledWith({
      provider: "APPLE",
      identityToken: "identity-token",
      name: "Maria",
    })
    expect(response).toEqual(authResponseDto)
  })

  it("Should render the page that opens the reset password deep link", () => {
    const replyMock = { type: jest.fn() }

    const html = controller.openResetPasswordLink({ token: "header.payload.signature" }, replyMock)

    expect(replyMock.type).toHaveBeenCalledWith("text/html; charset=utf-8")

    expect(configServiceMock.getOrThrow).toHaveBeenCalledWith("PASSWORD_RESET_DEEP_LINK")
    expect(html).toContain('href="movfit-app://reset-password?token=header.payload.signature"')
  })
})
