import { Profile } from "src/modules/profile/domain/entities/profile.entity"
import { User } from "src/modules/user/domain/entities/user.entity"

interface ToHttpPresenterInput {
  user: User
  profile: Profile
}

export type MeHttpResponse = ReturnType<typeof GetMePresenter.toHttp>

export class GetMePresenter {
  static toHttp({ user, profile }: ToHttpPresenterInput) {
    return {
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
    }
  }
}
