import { ConfigService } from "@nestjs/config"
import { Test, TestingModule } from "@nestjs/testing"
import type { OpenResetPasswordLinkQueryDto } from "../dtos/open-reset-password-link.dto"
import { OpenResetPasswordLinkController } from "./open-reset-password-link.controller"

describe("OpenResetPasswordLinkController", () => {
  let module: TestingModule
  let controller: OpenResetPasswordLinkController
  let configServiceMock: jest.Mocked<Pick<ConfigService, "getOrThrow">>

  beforeEach(async () => {
    configServiceMock = {
      getOrThrow: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [OpenResetPasswordLinkController],
      providers: [
        {
          provide: ConfigService,
          useValue: configServiceMock,
        },
      ],
    }).compile()

    controller = module.get(OpenResetPasswordLinkController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should render the page that opens the reset password deep link", () => {
    const input: OpenResetPasswordLinkQueryDto = {
      token: "reset-password-link-token",
    }

    const resetPasswordDeepLink = "movfit-app://reset-password"

    const responseMock = {
      type: jest.fn(),
    }

    configServiceMock.getOrThrow.mockReturnValueOnce(resetPasswordDeepLink)

    const htmlResult = controller.handle(input, responseMock)

    expect(responseMock.type).toHaveBeenCalledWith("text/html; charset=utf-8")
    expect(responseMock.type).toHaveBeenCalledTimes(1)
    expect(htmlResult).toContain(`href="${resetPasswordDeepLink}?token=${input.token}"`)
    expect(configServiceMock.getOrThrow).toHaveBeenCalledWith("PASSWORD_RESET_DEEP_LINK")
    expect(configServiceMock.getOrThrow).toHaveBeenCalledTimes(1)
  })
})
