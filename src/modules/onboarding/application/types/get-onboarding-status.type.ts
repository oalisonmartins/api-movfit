interface OnboardingStepStatus {
  isCompleted: boolean
  isOptional: boolean
}

export interface OnboardingStatusByStep {
  profile: OnboardingStepStatus
  dietPreference: OnboardingStepStatus
  workoutPreference: OnboardingStepStatus
  bodyMeasurement: OnboardingStepStatus
}

export interface GetOnboardingStatusOutput {
  totalSteps: number
  totalCompletedSteps: number
  totalRemainingSteps: number
  isOnboardingCompleted: boolean
  statusByStep: OnboardingStatusByStep
}
