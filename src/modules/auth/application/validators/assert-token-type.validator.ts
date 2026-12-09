import { InvalidJwtError } from "src/application/errors/invalid-jwt.error"
import type { Payload } from "../../types/payload.type"

export const assertTokenType = (payload: Payload, expected: NonNullable<Payload["type"]>): void => {
  if (payload.type !== expected) {
    throw new InvalidJwtError()
  }
}
