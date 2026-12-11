import type { ExecutionContext } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { Test, type TestingModule } from "@nestjs/testing"
import { IncompleteOnboardingError } from "src/application/errors/incomplete-onboarding.error"
import { IS_PUBLIC_KEY } from "src/modules/auth/http/decorators/is-public.decorator"
import { OnboardingService } from "src/modules/onboarding/application/services/onboarding.service"
import { RequestContextService } from "src/shared/context/request-context.service"
import { SKIP_ONBOARDING_KEY } from "../../http/decorators/skip-onboarding.decorator"
import { OnboardingGuard } from "./onboarding.guard"

describe("OnboardingGuard", () => {
  let module: TestingModule
  let sut: OnboardingGuard
  let context: ExecutionContext

  let onboardingService: jest.Mocked<Pick<OnboardingService, "hasCompleted">>
  let reflector: jest.Mocked<Pick<Reflector, "getAllAndOverride">>
  let requestContext: jest.Mocked<Pick<RequestContextService, "getUserId">>

  beforeEach(async () => {
    onboardingService = {
      hasCompleted: jest.fn(),
    }

    reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(false),
    }

    requestContext = {
      getUserId: jest.fn().mockReturnValue("user-1"),
    }

    context = {
      getHandler: jest.fn(),
      getClass: jest.fn(),
    } as unknown as ExecutionContext

    module = await Test.createTestingModule({
      providers: [
        OnboardingGuard,
        { provide: OnboardingService, useValue: onboardingService },
        { provide: Reflector, useValue: reflector },
        { provide: RequestContextService, useValue: requestContext },
      ],
    }).compile()

    sut = module.get(OnboardingGuard)
  })

  afterEach(async () => {
    await module.close()
  })

  describe("canActivate", () => {
    it("should allow public routes without checking onboarding", async () => {
      reflector.getAllAndOverride.mockImplementation(key => key === IS_PUBLIC_KEY)

      const output = await sut.canActivate(context)

      expect(output).toBe(true)
      expect(requestContext.getUserId).not.toHaveBeenCalled()
      expect(onboardingService.hasCompleted).not.toHaveBeenCalled()
    })

    it("should allow routes marked to skip onboarding", async () => {
      reflector.getAllAndOverride.mockImplementation(key => key === SKIP_ONBOARDING_KEY)

      const output = await sut.canActivate(context)

      expect(output).toBe(true)
      expect(requestContext.getUserId).not.toHaveBeenCalled()
      expect(onboardingService.hasCompleted).not.toHaveBeenCalled()
    })

    it("should allow users who have completed onboarding", async () => {
      onboardingService.hasCompleted.mockResolvedValueOnce(true)

      const output = await sut.canActivate(context)

      expect(output).toBe(true)
      expect(requestContext.getUserId).toHaveBeenCalledTimes(1)
      expect(onboardingService.hasCompleted).toHaveBeenCalledTimes(1)
      expect(onboardingService.hasCompleted).toHaveBeenCalledWith("user-1")
    })

    it("should reject users who have not completed onboarding", async () => {
      onboardingService.hasCompleted.mockResolvedValueOnce(false)

      await expect(sut.canActivate(context)).rejects.toThrow(IncompleteOnboardingError)

      expect(onboardingService.hasCompleted).toHaveBeenCalledWith("user-1")
    })

    it("should propagate unexpected onboarding service errors", async () => {
      const error = new Error("Database connection failed")

      onboardingService.hasCompleted.mockRejectedValueOnce(error)

      await expect(sut.canActivate(context)).rejects.toBe(error)
    })

    it("should propagate request context errors", async () => {
      const error = new Error("User id not found in request context")

      requestContext.getUserId.mockImplementationOnce(() => {
        throw error
      })

      await expect(sut.canActivate(context)).rejects.toBe(error)

      expect(onboardingService.hasCompleted).not.toHaveBeenCalled()
    })
  })
})
