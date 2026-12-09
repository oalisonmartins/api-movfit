import { ConfigService } from "@nestjs/config"
import { JwtService } from "@nestjs/jwt"
import { JwtTokenGenerator } from "./jwt-token-generator.provider"

describe("JwtTokenGenerator", () => {
  const config: Record<string, string | number> = {
    JWT_TOKEN_AUDIENCE: "aud",
    JWT_TOKEN_ISSUER: "iss",
    JWT_SECRET: "secret",
    JWT_TOKEN_TTL: 300,
    JWT_REFRESH_TOKEN_TTL: 600,
  }
  const jwtService = new JwtService()
  const generator = new JwtTokenGenerator(jwtService, { getOrThrow: (key: string) => config[key] } as ConfigService)

  it("Deve emitir o access token com o claim type=access", async () => {
    const token = await generator.generateAccessToken("user-1")

    expect(jwtService.decode<{ type?: string }>(token).type).toBe("access")
  })

  it("Deve emitir o refresh token com o claim type=refresh", async () => {
    const token = await generator.generateRefreshToken("user-1")

    expect(jwtService.decode<{ type?: string }>(token).type).toBe("refresh")
  })
})
