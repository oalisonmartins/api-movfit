export interface UpdateProfileLocationInput {
  userId: string
  location: {
    approximateLatitude: number
    approximateLongitude: number
    updatedAt: Date
  } | null
}
