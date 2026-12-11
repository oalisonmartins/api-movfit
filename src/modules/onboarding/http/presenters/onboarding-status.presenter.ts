import type { GetOnboardingStatusOutput } from "../../application/types/get-onboarding-status.type"

export interface OnboardingStatusHttpResponse {
  onboardingStatus: GetOnboardingStatusOutput
}

export class OnboardingStatusPresenter {
  static toHttp(status: GetOnboardingStatusOutput): OnboardingStatusHttpResponse {
    return {
      onboardingStatus: {
        totalSteps: status.totalSteps,
        totalCompletedSteps: status.totalCompletedSteps,
        totalRemainingSteps: status.totalRemainingSteps,
        isOnboardingCompleted: status.isOnboardingCompleted,
        statusByStep: status.statusByStep,
      },
    }
  }
}
