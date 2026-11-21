import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { createRemoteJWKSet } from "jose"
import { SocialProviderNotConfiguredError } from "../../application/errors/social-provider-not-configured.error"
import type { SocialIdentity } from "../../domain/contracts/types/social-identity.type"
import { isTruthyClaim } from "../utils/is-truthy-claim.util"
import { parseCommaSeparatedList } from "../utils/parse-comma-separated-list.util"
import { verifyIdentityToken } from "../utils/verify-identity-token.util"

const APPLE_ISSUER = "https://appleid.apple.com"
const APPLE_KEYS_URL = new URL("https://appleid.apple.com/auth/keys")

@Injectable()
export class AppleTokenVerifier {
  private readonly keySet = createRemoteJWKSet(APPLE_KEYS_URL)

  constructor(private readonly configService: ConfigService) {}

  async verify(identityToken: string): Promise<SocialIdentity> {
    const audiences = parseCommaSeparatedList(this.configService.get<string>("APPLE_BUNDLE_ID"))

    if (audiences.length === 0) {
      throw new SocialProviderNotConfiguredError()
    }

    const payload = await verifyIdentityToken({
      identityToken,
      keySet: this.keySet,
      issuers: [APPLE_ISSUER],
      audiences,
    })

    return {
      providerUserId: payload.sub,
      email: typeof payload.email === "string" ? payload.email : null,
      isEmailVerified: isTruthyClaim(payload.email_verified),
      name: null,
    }
  }
}
