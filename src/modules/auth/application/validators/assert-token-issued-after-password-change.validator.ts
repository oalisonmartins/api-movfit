import { RevokedJwtError } from "src/application/errors/revoked-jwt.error"

interface AssertTokenIssuedAfterPasswordChangeInput {
  issuedAt: number
  passwordChangedAt: Date | null
}

export const assertTokenIssuedAfterPasswordChange = ({
  issuedAt,
  passwordChangedAt,
}: AssertTokenIssuedAfterPasswordChangeInput): void => {
  if (passwordChangedAt === null) {
    return
  }

  const passwordChangedAtInSeconds = Math.floor(passwordChangedAt.getTime() / 1000)

  if (issuedAt < passwordChangedAtInSeconds) {
    throw new RevokedJwtError()
  }
}
