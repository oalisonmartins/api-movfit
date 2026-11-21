import type { SocialIdentity } from "./types/social-identity.type"
import type { VerifySocialTokenInput } from "./types/verify-social-token.type"

export abstract class SocialTokenVerifier {
  abstract verify(input: VerifySocialTokenInput): Promise<SocialIdentity>
}
