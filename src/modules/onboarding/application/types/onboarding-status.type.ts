interface OnboardingStepStatus {
  isCompleted: boolean
}

export interface OnboardingStatusByStep {
  profile: OnboardingStepStatus
  dietPreference: OnboardingStepStatus
  workoutPreference: OnboardingStepStatus
  bodyMeasurement: OnboardingStepStatus & {
    /** A etapa é contada, mas o usuário pode concluí-la sem informar nenhuma medida. */
    isDataOptional: true
  }
}

export interface OnboardingStatusResponse {
  totalSteps: number
  totalCompletedSteps: number
  totalRemainingSteps: number
  isOnboardingCompleted: boolean
  statusByStep: OnboardingStatusByStep
}
