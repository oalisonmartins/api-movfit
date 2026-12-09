import { Logger } from "@nestjs/common"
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
            sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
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

  it("Não deve aguardar o envio do e-mail, respondendo igual para e-mails existentes e desconhecidos", async () => {
    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue(mockedUser)
    jest.spyOn(tokenGenerator, "generatePasswordResetToken").mockResolvedValue(mockedToken)
    jest.spyOn(mailSender, "sendPasswordResetEmail").mockReturnValue(new Promise(() => {}))

    const known = await Promise.race([
      forgotPasswordUseCase.execute(mockedInput),
      new Promise(resolve => setTimeout(resolve, 50, "pending")),
    ])

    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue(null)
    const unknown = await forgotPasswordUseCase.execute(mockedInput)

    expect(known).toBeUndefined()
    expect(unknown).toBeUndefined()
  })

  it("Deve registrar a falha do envio sem e-mail nem token, sem lançar erro", async () => {
    const logError = jest.spyOn(Logger.prototype, "error").mockImplementation()
    jest.spyOn(userRepository, "findOneByEmail").mockResolvedValue(mockedUser)
    jest.spyOn(tokenGenerator, "generatePasswordResetToken").mockResolvedValue(mockedToken)
    jest
      .spyOn(mailSender, "sendPasswordResetEmail")
      .mockRejectedValue(new Error(`smtp down for ${mockedUser.email} ${mockedToken}`))

    await expect(forgotPasswordUseCase.execute(mockedInput)).resolves.toBeUndefined()
    await new Promise(process.nextTick)

    expect(logError).toHaveBeenCalledTimes(1)
    const logged = JSON.stringify(logError.mock.calls)
    expect(logged).not.toContain(mockedUser.email)
    expect(logged).not.toContain(mockedToken)
  })
})
