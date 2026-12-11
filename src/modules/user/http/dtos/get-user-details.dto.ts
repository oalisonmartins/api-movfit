export class GetUserDetailsResponseDto {
  user!: {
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
