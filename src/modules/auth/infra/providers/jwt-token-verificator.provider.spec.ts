import { JsonWebTokenError, TokenExpiredError } from "@nestjs/jwt"
import { ExpiredJwtError } from "src/application/errors/expired-jwt.error"
import { InvalidJwtError } from "src/application/errors/invalid-jwt.error"
import { JwtTokenVerificator } from "../providers/jwt-token-verificator.provider"

const makeSut = (verifyAsync: jest.Mock) => new JwtTokenVerificator({ verifyAsync } as any)

describe("JwtTokenVerificator", () => {
  it("returns the decoded payload when the token is valid", async () => {
    const payload = { sub: "user-1", jti: "jti-1", iat: 1, exp: 2 }
    const sut = makeSut(jest.fn().mockResolvedValue(payload))

    await expect(sut.verify("token")).resolves.toEqual(payload)
  })

  it("maps an expired token to ExpiredJwtError", async () => {
    const sut = makeSut(jest.fn().mockRejectedValue(new TokenExpiredError("jwt expired", new Date())))

    await expect(sut.verify("token")).rejects.toBeInstanceOf(ExpiredJwtError)
  })

  it("maps any other verification failure to InvalidJwtError", async () => {
    const sut = makeSut(jest.fn().mockRejectedValue(new JsonWebTokenError("invalid signature")))

    await expect(sut.verify("token")).rejects.toBeInstanceOf(InvalidJwtError)
  })
})
