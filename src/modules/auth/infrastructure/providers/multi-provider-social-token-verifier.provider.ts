import { Injectable } from "@nestjs/common"
import { SocialTokenVerifier } from "../../domain/contracts/social-token-verifier.contract"
import type { SocialIdentity } from "../../domain/contracts/types/social-identity.type"
import type { VerifySocialTokenInput } from "../../domain/contracts/types/verify-social-token.type"
import { AppleTokenVerifier } from "./apple-token-verifier.provider"
import { GoogleTokenVerifier } from "./google-token-verifier.provider"

@Injectable()
export class MultiProviderSocialTokenVerifier extends SocialTokenVerifier {
  constructor(
    private readonly appleTokenVerifier: AppleTokenVerifier,
    private readonly googleTokenVerifier: GoogleTokenVerifier,
  ) {
    super()
  }

  verify({ provider, identityToken }: VerifySocialTokenInput): Promise<SocialIdentity> {
    switch (provider) {
      case "APPLE":
        return this.appleTokenVerifier.verify(identityToken)
      case "GOOGLE":
        return this.googleTokenVerifier.verify(identityToken)
    }
  }
}
