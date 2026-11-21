import type { GetMeResponse } from "../../application/types/get-me.type"

export class GetMeResponseDto implements GetMeResponse {
  user: {
    id: string
    name: string
    email: string
    hasCompletedOnboarding: boolean
    hasPassword: boolean
    profile: {
      locale: string
      timezone: string
      language: string
    }
  }
}
