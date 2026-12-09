import { Test } from "@nestjs/testing"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import { TransactionRunner } from "src/shared/contracts/transaction.contract"
import { SocialTokenVerifier } from "../../domain/contracts/social-token-verifier.contract"
import { TokenGenerator } from "../../domain/contracts/token-generator.contract"
import type { SocialIdentity } from "../../domain/contracts/types/social-identity.type"
import { UserAuthProviderRepository } from "../../domain/repositories/user-auth-provider.repository"
import { InvalidSocialTokenError } from "../errors/invalid-social-token.error"
import { SocialEmailNotVerifiedError } from "../errors/social-email-not-verified.error"
import { SigninWithSocialProviderUseCase } from "./signin-with-social-provider.use-case"

const verifiedIdentity: SocialIdentity = {
  providerUserId: "google-user-1",
  email: "user@gmail.com",
  isEmailVerified: true,
  name: "Google Name",
}

const makeSut = async () => {
  const socialTokenVerifier = { verify: jest.fn().mockResolvedValue(verifiedIdentity) }
  const userAuthProviderRepository = {
    findOne: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockResolvedValue({ id: "link-1" }),
  }
  const userRepository = {
    findOneById: jest.fn().mockResolvedValue({ id: "linked-user" }),
    findOneByEmail: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockResolvedValue({ id: "new-user" }),
    clearPassword: jest.fn().mockResolvedValue(undefined),
  }
  const tokenGenerator = {
    generateAccessToken: jest.fn().mockResolvedValue("access-token"),
    generateRefreshToken: jest.fn().mockResolvedValue("refresh-token"),
  }
  const transaction = { run: jest.fn().mockImplementation((callback: () => Promise<unknown>) => callback()) }

  const module = await Test.createTestingModule({
    providers: [
      SigninWithSocialProviderUseCase,
      { provide: SocialTokenVerifier, useValue: socialTokenVerifier },
      { provide: UserAuthProviderRepository, useValue: userAuthProviderRepository },
      { provide: UserRepository, useValue: userRepository },
      { provide: TokenGenerator, useValue: tokenGenerator },
      { provide: TransactionRunner, useValue: transaction },
    ],
  }).compile()

  return {
    sut: module.get(SigninWithSocialProviderUseCase),
    socialTokenVerifier,
    userAuthProviderRepository,
    userRepository,
    tokenGenerator,
  }
}

describe("SigninWithSocialProviderUseCase", () => {
  it("signs in the user already linked to the provider account", async () => {
    const { sut, userAuthProviderRepository, userRepository, tokenGenerator } = await makeSut()
    userAuthProviderRepository.findOne.mockResolvedValue({ userId: "linked-user" })

    const output = await sut.execute({ provider: "GOOGLE", identityToken: "token" })

    expect(output).toEqual({ accessToken: "access-token", refreshToken: "refresh-token" })
    expect(userRepository.findOneById).toHaveBeenCalledWith("linked-user")
    expect(userAuthProviderRepository.create).not.toHaveBeenCalled()
    expect(tokenGenerator.generateAccessToken).toHaveBeenCalledWith("linked-user")
  })

  it("links the provider to an existing user with the same verified email", async () => {
    const { sut, userAuthProviderRepository, userRepository, tokenGenerator } = await makeSut()
    userRepository.findOneByEmail.mockResolvedValue({ id: "existing-user" })

    await sut.execute({ provider: "GOOGLE", identityToken: "token" })

    expect(userRepository.create).not.toHaveBeenCalled()
    expect(userAuthProviderRepository.create).toHaveBeenCalledWith({
      userId: "existing-user",
      provider: "GOOGLE",
      providerUserId: "google-user-1",
    })
    expect(tokenGenerator.generateAccessToken).toHaveBeenCalledWith("existing-user")
  })

  it("clears the password of an existing user registered by password, revoking its tokens", async () => {
    const { sut, userRepository, tokenGenerator } = await makeSut()
    userRepository.findOneByEmail.mockResolvedValue({ id: "existing-user", passwordHash: "hash" })

    await sut.execute({ provider: "GOOGLE", identityToken: "token" })

    expect(userRepository.clearPassword).toHaveBeenCalledWith("existing-user")
    expect(userRepository.clearPassword.mock.invocationCallOrder[0]).toBeLessThan(
      tokenGenerator.generateAccessToken.mock.invocationCallOrder[0],
    )
  })

  it("does not touch the password of a user that has none", async () => {
    const { sut, userRepository } = await makeSut()
    userRepository.findOneByEmail.mockResolvedValue({ id: "existing-user", passwordHash: null })

    await sut.execute({ provider: "GOOGLE", identityToken: "token" })

    expect(userRepository.clearPassword).not.toHaveBeenCalled()
  })

  it("creates a user without password using the informed name", async () => {
    const { sut, userAuthProviderRepository, userRepository } = await makeSut()

    await sut.execute({ provider: "APPLE", identityToken: "token", name: "  Maria Silva  " })

    expect(userRepository.create).toHaveBeenCalledWith({ name: "Maria Silva", email: "user@gmail.com" })
    expect(userAuthProviderRepository.create).toHaveBeenCalledWith({
      userId: "new-user",
      provider: "APPLE",
      providerUserId: "google-user-1",
    })
  })

  it("falls back to the provider name and then to the email local part", async () => {
    const { sut, socialTokenVerifier, userRepository } = await makeSut()

    await sut.execute({ provider: "GOOGLE", identityToken: "token" })
    expect(userRepository.create).toHaveBeenLastCalledWith({ name: "Google Name", email: "user@gmail.com" })

    socialTokenVerifier.verify.mockResolvedValue({ ...verifiedIdentity, name: null })
    await sut.execute({ provider: "APPLE", identityToken: "token" })
    expect(userRepository.create).toHaveBeenLastCalledWith({ name: "user", email: "user@gmail.com" })
  })

  it("rejects new accounts whose email was not verified by the provider", async () => {
    const { sut, socialTokenVerifier, userRepository } = await makeSut()
    socialTokenVerifier.verify.mockResolvedValue({ ...verifiedIdentity, isEmailVerified: false })

    await expect(sut.execute({ provider: "GOOGLE", identityToken: "token" })).rejects.toBeInstanceOf(
      SocialEmailNotVerifiedError,
    )
    expect(userRepository.create).not.toHaveBeenCalled()
  })

  it("rejects new accounts without email", async () => {
    const { sut, socialTokenVerifier } = await makeSut()
    socialTokenVerifier.verify.mockResolvedValue({ ...verifiedIdentity, email: null })

    await expect(sut.execute({ provider: "APPLE", identityToken: "token" })).rejects.toBeInstanceOf(
      SocialEmailNotVerifiedError,
    )
  })

  it("propagates invalid token errors", async () => {
    const { sut, socialTokenVerifier, userAuthProviderRepository } = await makeSut()
    socialTokenVerifier.verify.mockRejectedValue(new InvalidSocialTokenError())

    await expect(sut.execute({ provider: "APPLE", identityToken: "token" })).rejects.toBeInstanceOf(
      InvalidSocialTokenError,
    )
    expect(userAuthProviderRepository.findOne).not.toHaveBeenCalled()
  })

  it("throws when the linked user no longer exists", async () => {
    const { sut, userAuthProviderRepository, userRepository } = await makeSut()
    userAuthProviderRepository.findOne.mockResolvedValue({ userId: "deleted-user" })
    userRepository.findOneById.mockResolvedValue(null)

    await expect(sut.execute({ provider: "GOOGLE", identityToken: "token" })).rejects.toBeInstanceOf(UserNotFoundError)
  })
})
