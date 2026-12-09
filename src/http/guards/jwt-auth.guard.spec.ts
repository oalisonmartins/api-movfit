import type { ExecutionContext } from "@nestjs/common"
import type { Reflector } from "@nestjs/core"
import { JsonWebTokenError, TokenExpiredError } from "@nestjs/jwt"
import { ExpiredJwtError } from "src/application/errors/expired-jwt.error"
import { InvalidJwtError } from "src/application/errors/invalid-jwt.error"
import { UnauthenticatedUserError } from "src/application/errors/unauthenticated-user.error"
import type { AuthUser } from "src/modules/auth/types/auth-user.type"
import type { RequestContextService } from "src/shared/context/request-context.service"
import { JwtAuthGuard } from "./jwt-auth.guard"

const makeSut = (isPublic: boolean, request: { user?: { id: string } } = {}) => {
  const reflector = { getAllAndOverride: jest.fn().mockReturnValue(isPublic) } as unknown as Reflector
  const requestContext = { setUserId: jest.fn() }
  const context = {
    getHandler: jest.fn(),
    getClass: jest.fn(),
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext
  const parentCanActivate = jest.spyOn(Object.getPrototypeOf(JwtAuthGuard.prototype), "canActivate")

  parentCanActivate.mockResolvedValue(true)

  return {
    sut: new JwtAuthGuard(reflector, requestContext as unknown as RequestContextService),
    context,
    requestContext,
    parentCanActivate,
  }
}

describe("JwtAuthGuard", () => {
  afterEach(() => jest.restoreAllMocks())

  it("lets public routes through without checking the token", async () => {
    const { sut, context, parentCanActivate } = makeSut(true)

    await expect(sut.canActivate(context)).resolves.toBe(true)
    expect(parentCanActivate).not.toHaveBeenCalled()
  })

  it("stores the user id of an authenticated request", async () => {
    const { sut, context, requestContext } = makeSut(false, { user: { id: "user-1" } })

    await expect(sut.canActivate(context)).resolves.toBe(true)
    expect(requestContext.setUserId).toHaveBeenCalledWith("user-1")
  })

  it("rejects a request that finished authentication without a user", async () => {
    const { sut, context } = makeSut(false, {})

    await expect(sut.canActivate(context)).rejects.toBeInstanceOf(UnauthenticatedUserError)
  })

  it("maps an expired token", () => {
    const { sut } = makeSut(false)

    expect(() => sut.handleRequest(null, false, new TokenExpiredError("expired", new Date()))).toThrow(ExpiredJwtError)
  })

  it("maps a malformed token", () => {
    const { sut } = makeSut(false)

    expect(() => sut.handleRequest(null, false, new JsonWebTokenError("bad"))).toThrow(InvalidJwtError)
  })

  it("maps a missing token", () => {
    const { sut } = makeSut(false)

    expect(() => sut.handleRequest(null, false, new Error("No auth token"))).toThrow(UnauthenticatedUserError)
  })

  it("returns the user when the strategy accepted the token", () => {
    const { sut } = makeSut(false)
    const user = { id: "user-1" } as AuthUser

    expect(sut.handleRequest(null, user, null)).toBe(user)
  })
})
