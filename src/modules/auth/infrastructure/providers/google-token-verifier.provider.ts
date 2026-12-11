import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { createRemoteJWKSet } from "jose"
import { SocialProviderNotConfiguredError } from "../../application/errors/social-provider-not-configured.error"
import type { SocialIdentity } from "../../domain/contracts/types/social-identity.type"
import { isTruthyClaim } from "../utils/is-truthy-claim.util"
import { parseCommaSeparatedList } from "../utils/parse-comma-separated-list.util"
import { verifyIdentityToken } from "../utils/verify-identity-token.util"

const GOOGLE_ISSUERS = ["accounts.google.com", "https://accounts.google.com"]
const GOOGLE_KEYS_URL = new URL("https://www.googleapis.com/oauth2/v3/certs")

@Injectable()
export class GoogleTokenVerifier {
  private readonly keySet = createRemoteJWKSet(GOOGLE_KEYS_URL)

  constructor(private readonly configService: ConfigService) {}

  async verify(identityToken: string): Promise<SocialIdentity> {
    const audiences = parseCommaSeparatedList(this.configService.get<string>("GOOGLE_CLIENT_IDS"))

    if (audiences.length === 0) {
      throw new SocialProviderNotConfiguredError()
    }

    const payload = await verifyIdentityToken({
      identityToken,
      keySet: this.keySet,
      issuers: GOOGLE_ISSUERS,
      audiences,
    })

    return {
      providerUserId: payload.sub,
      email: typeof payload.email === "string" ? payload.email : null,
      isEmailVerified: isTruthyClaim(payload.email_verified),
      name: typeof payload.name === "string" && payload.name.trim().length > 0 ? payload.name.trim() : null,
    }
  }
}
