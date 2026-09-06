export interface OnboardingStatusResponse {
  totalSteps: number
  totalCompletedSteps: number
  totalRemainingSteps: number
  isOnboardingCompleted: boolean
  statusByStep: {
    profile: {
      isCompleted: boolean
    }
    dietPreference: {
      isCompleted: boolean
    }
    workoutPreference: {
      isCompleted: boolean
    }
  }
}
