import { OnboardingStatusByStep } from "../../application/types/get-onboarding-status.type"

export class OnboardingStatusDto {
  totalSteps!: number
  totalCompletedSteps!: number
  totalRemainingSteps!: number
  isOnboardingCompleted!: boolean
  statusByStep!: OnboardingStatusByStep
}

export class GetOnboardingStatusResponseDto {
  onboardingStatus!: OnboardingStatusDto
}
