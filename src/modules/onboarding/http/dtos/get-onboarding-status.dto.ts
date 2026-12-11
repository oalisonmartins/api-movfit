import { OnboardingStatusByStep } from "../../application/types/get-onboarding-status.type"

export class GetOnboardingStatusResponseDto {
  totalSteps!: number
  totalCompletedSteps!: number
  totalRemainingSteps!: number
  isOnboardingCompleted!: boolean
  statusByStep!: OnboardingStatusByStep
}
