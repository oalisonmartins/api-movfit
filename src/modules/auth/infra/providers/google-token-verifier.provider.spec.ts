import { ConfigService } from "@nestjs/config"
import * as jose from "jose"
import { InvalidSocialTokenError } from "../../application/errors/invalid-social-token.error"
import { GoogleTokenVerifier } from "./google-token-verifier.provider"

jest.mock("jose", () => {
  const actualJose = jest.requireActual<typeof import("jose")>("jose")
  return { ...actualJose, createRemoteJWKSet: jest.fn() }
})

const WEB_CLIENT_ID = "web-client.apps.googleusercontent.com"
const IOS_CLIENT_ID = "ios-client.apps.googleusercontent.com"
const KEY_ID = "google-test-key"

const makeSut = async () => {
  const { publicKey, privateKey } = await jose.generateKeyPair("RS256")
  const publicJwk = { ...(await jose.exportJWK(publicKey)), kid: KEY_ID, alg: "RS256" }
  const localKeySet = jose.createLocalJWKSet({ keys: [publicJwk] })
  jest
    .mocked(jose.createRemoteJWKSet)
    .mockReturnValue(localKeySet as unknown as ReturnType<typeof jose.createRemoteJWKSet>)

  const configService = {
    get: jest.fn().mockReturnValue(`${WEB_CLIENT_ID}, ${IOS_CLIENT_ID}`),
  } as unknown as ConfigService
  const sut = new GoogleTokenVerifier(configService)

  const signToken = (claims: jose.JWTPayload, issuer = "https://accounts.google.com") =>
    new jose.SignJWT(claims)
      .setProtectedHeader({ alg: "RS256", kid: KEY_ID })
      .setIssuer(issuer)
      .setAudience(IOS_CLIENT_ID)
      .setSubject("google-user-1")
      .setIssuedAt()
      .setExpirationTime("5m")
      .sign(privateKey)

  return { sut, signToken }
}

describe("GoogleTokenVerifier", () => {
  it("returns the identity of a token issued for any configured client id", async () => {
    const { sut, signToken } = await makeSut()
    const identityToken = await signToken({ email: "user@gmail.com", email_verified: true, name: " User Name " })

    await expect(sut.verify(identityToken)).resolves.toEqual({
      providerUserId: "google-user-1",
      email: "user@gmail.com",
      isEmailVerified: true,
      name: "User Name",
    })
  })

  it("marks the email as not verified when the claim is false", async () => {
    const { sut, signToken } = await makeSut()
    const identityToken = await signToken({ email: "user@gmail.com", email_verified: false })

    await expect(sut.verify(identityToken)).resolves.toMatchObject({ isEmailVerified: false, name: null })
  })

  it("rejects a token from another issuer", async () => {
    const { sut, signToken } = await makeSut()
    const identityToken = await signToken({ email: "user@gmail.com" }, "https://evil.example.com")

    await expect(sut.verify(identityToken)).rejects.toBeInstanceOf(InvalidSocialTokenError)
  })
})
