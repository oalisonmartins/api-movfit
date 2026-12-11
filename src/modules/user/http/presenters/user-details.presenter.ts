import type { GetUserDetailsOutput } from "../../application/types/get-user-details.type"

export interface UserDetailsHttpResponse {
  user: {
    id: string
    email: string
    name: string
    hasCompletedOnboarding: boolean
    hasPassword: boolean
    profile: {
      locale: string
      timezone: string
      language: string
    }
  }
}

export class UserDetailsPresenter {
  static toHttp({ user, profile }: GetUserDetailsOutput): UserDetailsHttpResponse {
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        hasCompletedOnboarding: user.hasCompletedOnboarding,
        hasPassword: user.passwordHash !== null,
        profile: {
          locale: profile.locale,
          timezone: profile.timezone,
          language: profile.language,
        },
      },
    }
  }
}
