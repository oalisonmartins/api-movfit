import { ConfigService } from "@nestjs/config"
import * as jose from "jose"
import { InvalidSocialTokenError } from "../../application/errors/invalid-social-token.error"
import { SocialProviderNotConfiguredError } from "../../application/errors/social-provider-not-configured.error"
import { AppleTokenVerifier } from "./apple-token-verifier.provider"

jest.mock("jose", () => {
  const actualJose = jest.requireActual<typeof import("jose")>("jose")
  return { ...actualJose, createRemoteJWKSet: jest.fn() }
})

const BUNDLE_ID = "app.movfit.test"
const KEY_ID = "apple-test-key"

const makeSut = async (bundleId: string | undefined = BUNDLE_ID) => {
  const { publicKey, privateKey } = await jose.generateKeyPair("RS256")
  const publicJwk = { ...(await jose.exportJWK(publicKey)), kid: KEY_ID, alg: "RS256" }
  const localKeySet = jose.createLocalJWKSet({ keys: [publicJwk] })
  jest
    .mocked(jose.createRemoteJWKSet)
    .mockReturnValue(localKeySet as unknown as ReturnType<typeof jose.createRemoteJWKSet>)

  const configService = { get: jest.fn().mockReturnValue(bundleId) } as unknown as ConfigService
  const sut = new AppleTokenVerifier(configService)

  const signToken = (claims: jose.JWTPayload, audience = BUNDLE_ID) =>
    new jose.SignJWT(claims)
      .setProtectedHeader({ alg: "RS256", kid: KEY_ID })
      .setIssuer("https://appleid.apple.com")
      .setAudience(audience)
      .setSubject("apple-user-1")
      .setIssuedAt()
      .setExpirationTime("5m")
      .sign(privateKey)

  return { sut, signToken }
}

describe("AppleTokenVerifier", () => {
  it("returns the identity of a valid token", async () => {
    const { sut, signToken } = await makeSut()
    const identityToken = await signToken({ email: "user@privaterelay.appleid.com", email_verified: "true" })

    await expect(sut.verify(identityToken)).resolves.toEqual({
      providerUserId: "apple-user-1",
      email: "user@privaterelay.appleid.com",
      isEmailVerified: true,
      name: null,
    })
  })

  it("rejects a token issued for another audience", async () => {
    const { sut, signToken } = await makeSut()
    const identityToken = await signToken({ email: "user@example.com" }, "another.app")

    await expect(sut.verify(identityToken)).rejects.toBeInstanceOf(InvalidSocialTokenError)
  })

  it("rejects a malformed token", async () => {
    const { sut } = await makeSut()

    await expect(sut.verify("not-a-token")).rejects.toBeInstanceOf(InvalidSocialTokenError)
  })

  it("throws when the bundle id is not configured", async () => {
    const { sut, signToken } = await makeSut("")
    const identityToken = await signToken({})

    await expect(sut.verify(identityToken)).rejects.toBeInstanceOf(SocialProviderNotConfiguredError)
  })
})
