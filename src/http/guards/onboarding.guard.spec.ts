import type { ExecutionContext } from "@nestjs/common"
import type { Reflector } from "@nestjs/core"
import { IncompleteOnboardingError } from "src/application/errors/incomplete-onboarding.error"
import type { OnboardingService } from "src/modules/onboarding/application/services/onboarding.service"
import type { RequestContextService } from "src/shared/context/request-context.service"
import { OnboardingGuard } from "./onboarding.guard"

const makeSut = ({ skip, completed }: { skip: boolean; completed: boolean }) => {
  const onboardingService = { hasCompleted: jest.fn().mockResolvedValue(completed) }
  const reflector = { getAllAndOverride: jest.fn().mockReturnValue(skip) } as unknown as Reflector
  const requestContext = { getUserId: jest.fn().mockReturnValue("user-1") } as unknown as RequestContextService
  const context = { getHandler: jest.fn(), getClass: jest.fn() } as unknown as ExecutionContext

  return {
    sut: new OnboardingGuard(onboardingService as unknown as OnboardingService, reflector, requestContext),
    context,
    onboardingService,
  }
}

describe("OnboardingGuard", () => {
  it("skips the check on routes marked to skip onboarding", async () => {
    const { sut, context, onboardingService } = makeSut({ skip: true, completed: false })

    await expect(sut.canActivate(context)).resolves.toBe(true)
    expect(onboardingService.hasCompleted).not.toHaveBeenCalled()
  })

  it("blocks users who have not completed onboarding", async () => {
    const { sut, context, onboardingService } = makeSut({ skip: false, completed: false })

    await expect(sut.canActivate(context)).rejects.toBeInstanceOf(IncompleteOnboardingError)
    expect(onboardingService.hasCompleted).toHaveBeenCalledWith("user-1")
  })

  it("lets users who completed onboarding through", async () => {
    const { sut, context } = makeSut({ skip: false, completed: true })

    await expect(sut.canActivate(context)).resolves.toBe(true)
  })
})
