import { SetMetadata } from "@nestjs/common"

export const SKIP_ONBOARDING_KEY = "skip_onboarding" as const

export function SkipOnboarding() {
  return SetMetadata(SKIP_ONBOARDING_KEY, true)
}
