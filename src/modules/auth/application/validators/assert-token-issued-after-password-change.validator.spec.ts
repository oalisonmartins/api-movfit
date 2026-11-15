import { RevokedJwtError } from "src/application/errors/revoked-jwt.error"
import { assertTokenIssuedAfterPasswordChange } from "./assert-token-issued-after-password-change.validator"

describe("assertTokenIssuedAfterPasswordChange", () => {
  const passwordChangedAt = new Date("2026-01-01T00:00:00Z")
  const passwordChangedAtInSeconds = passwordChangedAt.getTime() / 1000

  it("Deve aceitar quando a senha nunca foi trocada", () => {
    expect(() => assertTokenIssuedAfterPasswordChange({ issuedAt: 0, passwordChangedAt: null })).not.toThrow()
  })

  it("Deve aceitar token emitido no mesmo segundo ou depois da troca", () => {
    expect(() =>
      assertTokenIssuedAfterPasswordChange({ issuedAt: passwordChangedAtInSeconds, passwordChangedAt }),
    ).not.toThrow()
  })

  it("Deve rejeitar token emitido antes da troca", () => {
    expect(() =>
      assertTokenIssuedAfterPasswordChange({ issuedAt: passwordChangedAtInSeconds - 1, passwordChangedAt }),
    ).toThrow(RevokedJwtError)
  })
})
