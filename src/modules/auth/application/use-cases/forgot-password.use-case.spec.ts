import type { TestingModule } from "@nestjs/testing"
import { Test } from "@nestjs/testing"
import { ForgotPasswordUseCase } from "src/modules/auth/application/use-cases/forgot-password.use-case"
import { TokenGenerator } from "src/modules/auth/domain/contracts/token-generator.contract"
import { MailSender } from "src/modules/mail/domain/contracts/mail-sender.contract"
import type { User } from "src/modules/user/domain/entities/user.entity"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import type { ForgotPasswordInput } from "../types/forgot-password.type"

describe("ForgotPasswordUseCase", () => {
  let forgotPasswordUseCase: ForgotPasswordUseCase
  let userRepository: UserRepository
  let tokenGenerator: TokenGenerator
  let mailSender: MailSender

  const mockedInput: ForgotPasswordInput = {
    email: "user@email.test",
  }

  const mockedUser: User = {
    id: "user-1",
    name: "user",
    email: mockedInput.email,
    passwordHash: "hash_da_senha",
    hasCompletedOnboarding: true,
    lastWeightReminderSentAt: null,
    passwordChangedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const mockedToken = "password_reset_token"

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ForgotPasswordUseCase,
        {
          provide: UserRepository,
          useValue: {
            findOneByEmail: jest.fn(),
          },
        },
        {
          provide: TokenGenerator,
          useValue: {
            generatePasswordResetToken: jest.fn(),
          },
        },
        {
          provide: MailSender,
          useValue: {
            sendPasswordResetEmail: jest.fn(),
          },
        },
      ],
    }).compile()

    forgotPasswordUseCase = module.get(ForgotPasswordUseCase)
    userRepository = module.get(UserRepository)
    tokenGenerator = module.get(TokenGenerator)
    mailSender = module.get(MailSender)
  })

  it("Deve enviar o e-mail de redefinição com o token gerado", async () => {
    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue(mockedUser)
    jest.spyOn(tokenGenerator, "generatePasswordResetToken").mockResolvedValue(mockedToken)

    await forgotPasswordUseCase.execute(mockedInput)

    expect(userRepository.findOneByEmail).toHaveBeenCalledWith(mockedInput.email)
    expect(tokenGenerator.generatePasswordResetToken).toHaveBeenCalledWith({
      sub: mockedUser.id,
      email: mockedUser.email,
      purpose: "password_reset",
    })
    expect(mailSender.sendPasswordResetEmail).toHaveBeenCalledWith({
      name: mockedUser.name,
      email: mockedUser.email,
      token: mockedToken,
    })
  })

  it("Deve enviar o link também para contas sem senha, permitindo criar a primeira senha", async () => {
    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue({ ...mockedUser, passwordHash: null })
    jest.spyOn(tokenGenerator, "generatePasswordResetToken").mockResolvedValue(mockedToken)

    await forgotPasswordUseCase.execute(mockedInput)

    expect(mailSender.sendPasswordResetEmail).toHaveBeenCalledWith({
      name: mockedUser.name,
      email: mockedUser.email,
      token: mockedToken,
    })
  })

  it("Não deve revelar que o e-mail não existe nem enviar e-mail", async () => {
    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue(null)

    await expect(forgotPasswordUseCase.execute(mockedInput)).resolves.toBeUndefined()

    expect(tokenGenerator.generatePasswordResetToken).not.toHaveBeenCalled()
    expect(mailSender.sendPasswordResetEmail).not.toHaveBeenCalled()
  })
})
