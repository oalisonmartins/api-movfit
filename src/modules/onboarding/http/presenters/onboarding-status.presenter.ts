import type { GetOnboardingStatusOutput } from "../../application/types/get-onboarding-status.type"

export type OnboardingStatusHttpResponse = GetOnboardingStatusOutput

export class OnboardingStatusPresenter {
  static toHttp(status: GetOnboardingStatusOutput): OnboardingStatusHttpResponse {
    return {
      totalSteps: status.totalSteps,
      totalCompletedSteps: status.totalCompletedSteps,
      totalRemainingSteps: status.totalRemainingSteps,
      isOnboardingCompleted: status.isOnboardingCompleted,
      statusByStep: status.statusByStep,
    }
  }
}
