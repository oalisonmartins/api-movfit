import type { ExecutionContext } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { JsonWebTokenError, TokenExpiredError } from "@nestjs/jwt"
import { Test } from "@nestjs/testing"
import { ExpiredJwtError } from "src/application/errors/expired-jwt.error"
import { InvalidJwtError } from "src/application/errors/invalid-jwt.error"
import { UnauthenticatedUserError } from "src/application/errors/unauthenticated-user.error"
import { UserNotFoundError } from "src/application/errors/user-not-found.error"
import { RequestContextService } from "src/shared/context/request-context.service"
import type { AuthUser } from "../types/auth-user.type"
import { JwtAuthGuard } from "./jwt-auth.guard"

describe("JwtAuthGuard", () => {
  let sut: JwtAuthGuard
  let context: ExecutionContext
  let parentCanActivate: jest.SpyInstance

  let reflector: jest.Mocked<Pick<Reflector, "getAllAndOverride">>
  let requestContext: jest.Mocked<Pick<RequestContextService, "setUserId">>

  let request: { user?: AuthUser }

  beforeEach(async () => {
    request = {}

    reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(false),
    }

    requestContext = {
      setUserId: jest.fn(),
    }

    context = {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(request),
      }),
    } as unknown as ExecutionContext

    parentCanActivate = jest.spyOn(Object.getPrototypeOf(JwtAuthGuard.prototype), "canActivate").mockResolvedValue(true)

    const module = await Test.createTestingModule({
      providers: [
        JwtAuthGuard,
        {
          provide: Reflector,
          useValue: reflector,
        },
        {
          provide: RequestContextService,
          useValue: requestContext,
        },
      ],
    }).compile()

    sut = module.get(JwtAuthGuard)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  describe("canActivate", () => {
    it("should allow public routes without authentication", async () => {
      reflector.getAllAndOverride.mockReturnValueOnce(true)

      const output = await sut.canActivate(context)

      expect(output).toBe(true)
      expect(parentCanActivate).not.toHaveBeenCalled()
      expect(requestContext.setUserId).not.toHaveBeenCalled()
    })

    it("should store the authenticated user id in the request context", async () => {
      request.user = { id: "user-1" }

      const output = await sut.canActivate(context)

      expect(output).toBe(true)
      expect(parentCanActivate).toHaveBeenCalledWith(context)
      expect(requestContext.setUserId).toHaveBeenCalledTimes(1)
      expect(requestContext.setUserId).toHaveBeenCalledWith("user-1")
    })

    it("should return false when authentication fails", async () => {
      parentCanActivate.mockResolvedValueOnce(false)

      const output = await sut.canActivate(context)

      expect(output).toBe(false)
      expect(requestContext.setUserId).not.toHaveBeenCalled()
    })

    it("should throw when the authenticated user is missing", async () => {
      await expect(sut.canActivate(context)).rejects.toThrow(UnauthenticatedUserError)

      expect(requestContext.setUserId).not.toHaveBeenCalled()
    })

    it("should propagate authentication errors", async () => {
      const error = new InvalidJwtError()

      parentCanActivate.mockRejectedValueOnce(error)

      await expect(sut.canActivate(context)).rejects.toBe(error)

      expect(requestContext.setUserId).not.toHaveBeenCalled()
    })
  })

  describe("handleRequest", () => {
    it("should throw when the token is expired", () => {
      const error = new TokenExpiredError("expired", new Date())

      expect(() => sut.handleRequest(null, false, error)).toThrow(ExpiredJwtError)
    })

    it("should throw when the token is invalid", () => {
      const error = new JsonWebTokenError("invalid token")

      expect(() => sut.handleRequest(null, false, error)).toThrow(InvalidJwtError)
    })

    it("should throw when the token is missing", () => {
      const error = new Error("No auth token")

      expect(() => sut.handleRequest(null, false, error)).toThrow(UnauthenticatedUserError)
    })

    it("should throw unauthenticated when the token user no longer exists", () => {
      const error = new UserNotFoundError()

      expect(() => sut.handleRequest(error, false, null)).toThrow(UnauthenticatedUserError)
    })

    it("should propagate unexpected errors", () => {
      const error = new Error("Database connection failed")

      expect(() => sut.handleRequest(error, false, null)).toThrow(error)
    })

    it("should return the authenticated user", () => {
      const user: AuthUser = {
        id: "user-1",
      }

      const output = sut.handleRequest(null, user, null)

      expect(output).toBe(user)
    })
  })
})
