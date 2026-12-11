import { applyDecorators, SetMetadata } from "@nestjs/common"
import { SkipThrottle as SkipDefaultThrottler } from "@nestjs/throttler"

export const SKIP_THROTTLE_KEY = "skip_throttle" as const

export function SkipThrottle() {
  return applyDecorators(SetMetadata(SKIP_THROTTLE_KEY, true), SkipDefaultThrottler())
}
