import type { AppleTokenVerifier } from "./apple-token-verifier.provider"
import type { GoogleTokenVerifier } from "./google-token-verifier.provider"
import { MultiProviderSocialTokenVerifier } from "./multi-provider-social-token-verifier.provider"

const makeSut = () => {
  const appleTokenVerifier = { verify: jest.fn().mockResolvedValue({ providerUserId: "apple" }) }
  const googleTokenVerifier = { verify: jest.fn().mockResolvedValue({ providerUserId: "google" }) }
  const sut = new MultiProviderSocialTokenVerifier(
    appleTokenVerifier as unknown as AppleTokenVerifier,
    googleTokenVerifier as unknown as GoogleTokenVerifier,
  )

  return { sut, appleTokenVerifier, googleTokenVerifier }
}

describe("MultiProviderSocialTokenVerifier", () => {
  it("delegates apple tokens to the apple verifier", async () => {
    const { sut, appleTokenVerifier, googleTokenVerifier } = makeSut()

    await expect(sut.verify({ provider: "APPLE", identityToken: "token" })).resolves.toEqual({
      providerUserId: "apple",
    })
    expect(appleTokenVerifier.verify).toHaveBeenCalledWith("token")
    expect(googleTokenVerifier.verify).not.toHaveBeenCalled()
  })

  it("delegates google tokens to the google verifier", async () => {
    const { sut, googleTokenVerifier } = makeSut()

    await expect(sut.verify({ provider: "GOOGLE", identityToken: "token" })).resolves.toEqual({
      providerUserId: "google",
    })
    expect(googleTokenVerifier.verify).toHaveBeenCalledWith("token")
  })
})
