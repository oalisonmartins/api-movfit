import { Test } from "@nestjs/testing"
import { AuthOutput } from "../../application/types/auth.type"
import { SocialSigninInput } from "../../application/types/social-signin.type"
import { SocialSigninUseCase } from "../../application/use-cases/social-signin.use-case"
import { SocialSigninController } from "./social-signin.controller"

describe("SocialSigninController", () => {
  let controller: SocialSigninController
  let socialSigninUseCaseMock: jest.Mocked<Pick<SocialSigninUseCase, "execute">>

  beforeEach(async () => {
    socialSigninUseCaseMock = {
      execute: jest.fn(),
    }

    const module = await Test.createTestingModule({
      controllers: [SocialSigninController],
      providers: [
        {
          provide: SocialSigninUseCase,
          useValue: socialSigninUseCaseMock,
        },
      ],
    }).compile()

    controller = module.get(SocialSigninController)
  })

  it("should correctly call SocialSigninUseCase", async () => {
    const input: SocialSigninInput = {
      provider: "GOOGLE",
      identityToken: "identiy-token",
      name: "Alison",
    }

    const output: AuthOutput = {
      accessToken: "access-token",
      refreshToken: "refresh-token",
    }

    socialSigninUseCaseMock.execute.mockResolvedValueOnce(output)

    const result = await controller.handle(input)

    expect(result).toEqual(output)
    expect(socialSigninUseCaseMock.execute).toHaveBeenCalledWith(input)
    expect(socialSigninUseCaseMock.execute).toHaveBeenCalledTimes(1)
  })
})
