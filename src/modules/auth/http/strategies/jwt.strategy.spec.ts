import type { ConfigService } from "@nestjs/config"
import { InvalidJwtError } from "src/application/errors/invalid-jwt.error"
import type { TokenBlacklist } from "src/modules/auth/domain/contracts/token-blacklist.contract"
import type { UserRepository } from "src/modules/user/domain/repositories/user.repository"
import type { Payload } from "../../types/payload.type"
import { JwtStrategy } from "./jwt.strategy"

describe("JwtStrategy", () => {
  const user = { id: "user-1", email: "a@a.com", passwordChangedAt: null }
  const basePayload: Payload = { sub: "user-1", jti: "jti-1", iat: 1, exp: 2, type: "access" }
  const userRepository = { findOneById: jest.fn().mockResolvedValue(user) }
  const tokenBlacklist = { has: jest.fn().mockResolvedValue(false) }
  let strategy: JwtStrategy

  beforeAll(() => {
    const configService = { getOrThrow: jest.fn().mockReturnValue("secret") }

    strategy = new JwtStrategy(
      userRepository as unknown as UserRepository,
      tokenBlacklist as unknown as TokenBlacklist,
      configService as unknown as ConfigService,
    )
  })

  it("Deve aceitar um access token", async () => {
    await expect(strategy.validate(basePayload)).resolves.toEqual({ id: "user-1", email: "a@a.com" })
  })

  it("Deve rejeitar um refresh token usado como access token", async () => {
    await expect(strategy.validate({ ...basePayload, type: "refresh" })).rejects.toBeInstanceOf(InvalidJwtError)
  })

  it("Deve rejeitar token sem o claim type", async () => {
    await expect(strategy.validate({ ...basePayload, type: undefined })).rejects.toBeInstanceOf(InvalidJwtError)
  })
})
