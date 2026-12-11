import { errors, type JWTPayload, type JWTVerifyGetKey, jwtVerify } from "jose"
import { InvalidSocialTokenError } from "../../application/errors/invalid-social-token.error"

interface VerifyIdentityTokenInput {
  identityToken: string
  keySet: JWTVerifyGetKey
  issuers: string[]
  audiences: string[]
}

export interface VerifiedIdentityTokenPayload extends JWTPayload {
  sub: string
}

const verifyWithKeySet = async ({
  identityToken,
  keySet,
  issuers,
  audiences,
}: VerifyIdentityTokenInput): Promise<JWTPayload> => {
  try {
    const { payload } = await jwtVerify(identityToken, keySet, {
      issuer: issuers,
      audience: audiences,
      algorithms: ["RS256"],
    })

    return payload
  } catch (error) {
    if (error instanceof errors.JOSEError && !(error instanceof errors.JWKSTimeout)) {
      throw new InvalidSocialTokenError({ cause: error })
    }

    throw error
  }
}

export const verifyIdentityToken = async (input: VerifyIdentityTokenInput): Promise<VerifiedIdentityTokenPayload> => {
  const payload = await verifyWithKeySet(input)

  if (typeof payload.sub !== "string" || payload.sub.length === 0) {
    throw new InvalidSocialTokenError()
  }

  return { ...payload, sub: payload.sub }
}
