import type { CallHandler, ExecutionContext } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { of } from "rxjs"
import { IncompleteAccountError } from "src/application/errors/incomplete-account.error"
import type { ProfileRepository } from "src/modules/profile/domain/repositories/profile.repository"
import type { RequestContextService } from "src/shared/context/request-context.service"
import { REQUIRE_LANGUAGE_KEY } from "../decorators/require-language.decorator"
import { REQUIRE_TIMEZONE_KEY } from "../decorators/require-timezone.decorator"
import { REQUIRE_UNIT_SYSTEM_KEY } from "../decorators/require-unit-system.decorator"
import { ProfileContextInterceptor } from "./profile-context.interceptor"

const makeSut = (
  metadata: Record<string, boolean>,
  profile: unknown = { timezone: "America/Sao_Paulo", language: "pt", unitSystem: "IMPERIAL" },
) => {
  const reflector = new Reflector()
  jest.spyOn(reflector, "getAllAndOverride").mockImplementation((key: unknown) => metadata[key as string])

  const profileRepository = { findOne: jest.fn().mockResolvedValue(profile) }
  const requestContext = {
    getUserId: jest.fn().mockReturnValue("user-1"),
    setTimezone: jest.fn(),
    setLanguage: jest.fn(),
    setUnitSystem: jest.fn(),
  }
  const sut = new ProfileContextInterceptor(
    reflector,
    profileRepository as unknown as ProfileRepository,
    requestContext as unknown as RequestContextService,
  )
  const context = { getHandler: jest.fn(), getClass: jest.fn() } as unknown as ExecutionContext
  const next: CallHandler = { handle: jest.fn(() => of(null)) }

  return { sut, profileRepository, requestContext, context, next }
}

describe("ProfileContextInterceptor", () => {
  it("does not query the profile when the route requires nothing", async () => {
    const { sut, profileRepository, context, next } = makeSut({})

    await sut.intercept(context, next)

    expect(profileRepository.findOne).not.toHaveBeenCalled()
    expect(next.handle).toHaveBeenCalledTimes(1)
  })

  it("loads every requested value with a single profile query", async () => {
    const { sut, profileRepository, requestContext, context, next } = makeSut({
      [REQUIRE_TIMEZONE_KEY]: true,
      [REQUIRE_UNIT_SYSTEM_KEY]: true,
    })

    await sut.intercept(context, next)

    expect(profileRepository.findOne).toHaveBeenCalledTimes(1)
    expect(profileRepository.findOne).toHaveBeenCalledWith("user-1")
    expect(requestContext.setTimezone).toHaveBeenCalledWith("America/Sao_Paulo")
    expect(requestContext.setUnitSystem).toHaveBeenCalledWith("IMPERIAL")
    expect(requestContext.setLanguage).not.toHaveBeenCalled()
  })

  it("sets the language when required", async () => {
    const { sut, requestContext, context, next } = makeSut({ [REQUIRE_LANGUAGE_KEY]: true })

    await sut.intercept(context, next)

    expect(requestContext.setLanguage).toHaveBeenCalledWith("pt")
  })

  it("throws when the user has no profile", async () => {
    const { sut, context, next } = makeSut({ [REQUIRE_TIMEZONE_KEY]: true }, null)

    await expect(sut.intercept(context, next)).rejects.toBeInstanceOf(IncompleteAccountError)
    expect(next.handle).not.toHaveBeenCalled()
  })
})
