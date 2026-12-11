import { Test, TestingModule } from "@nestjs/testing"
import { SignoutInput } from "../../application/types/signout.type"
import { SignoutUseCase } from "../../application/use-cases/signout.use-case"
import { SignoutController } from "./signout.controller"

describe("SignoutController", () => {
  let module: TestingModule
  let controller: SignoutController
  let signoutUseCaseMock: jest.Mocked<Pick<SignoutUseCase, "execute">>

  beforeEach(async () => {
    signoutUseCaseMock = {
      execute: jest.fn(),
    }

    module = await Test.createTestingModule({
      controllers: [SignoutController],
      providers: [
        {
          provide: SignoutUseCase,
          useValue: signoutUseCaseMock,
        },
      ],
    }).compile()

    controller = module.get(SignoutController)
  })

  afterEach(async () => {
    await module.close()
  })

  it("should correctly call SignoutUseCase ", async () => {
    const input: SignoutInput = {
      accessToken: "access-token",
      refreshToken: "refresh-token",
    }

    const result = await controller.handle(input)

    expect(result).toBeUndefined()
    expect(signoutUseCaseMock.execute).toHaveBeenCalledWith(input)
    expect(signoutUseCaseMock.execute).toHaveBeenCalledTimes(1)
  })
})
