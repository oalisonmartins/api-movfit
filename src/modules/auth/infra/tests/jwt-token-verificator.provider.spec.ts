import { JsonWebTokenError, TokenExpiredError } from "@nestjs/jwt"
import { ExpiredJsonWebTokenError } from "src/application/errors/expired-json-web-token.error"
import { InvalidJsonWebTokenError } from "src/application/errors/invalid-json-web-token.error"
import { JwtTokenVerificator } from "../providers/jwt-token-verificator.provider"

const makeSut = (verifyAsync: jest.Mock) => new JwtTokenVerificator({ verifyAsync } as any)

describe("JwtTokenVerificator", () => {
  it("returns the decoded payload when the token is valid", async () => {
    const payload = { sub: "user-1", jti: "jti-1", iat: 1, exp: 2 }
    const sut = makeSut(jest.fn().mockResolvedValue(payload))

    await expect(sut.verify("token")).resolves.toEqual(payload)
  })

  it("maps an expired token to ExpiredJsonWebTokenError", async () => {
    const sut = makeSut(jest.fn().mockRejectedValue(new TokenExpiredError("jwt expired", new Date())))

    await expect(sut.verify("token")).rejects.toBeInstanceOf(ExpiredJsonWebTokenError)
  })

  it("maps any other verification failure to InvalidJsonWebTokenError", async () => {
    const sut = makeSut(jest.fn().mockRejectedValue(new JsonWebTokenError("invalid signature")))

    await expect(sut.verify("token")).rejects.toBeInstanceOf(InvalidJsonWebTokenError)
  })
})
