import { SetMetadata } from "@nestjs/common"

export const SKIP_ONBOARDING_KEY = "skip_onboarding" as const

export const SkipOnboarding = () => SetMetadata(SKIP_ONBOARDING_KEY, true)
