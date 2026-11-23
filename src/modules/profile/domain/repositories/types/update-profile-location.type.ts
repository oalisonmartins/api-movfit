export interface UpdateProfileLocationInput {
  userId: string
  /** `null` apaga a localização (permissão revogada). */
  location: {
    approximateLatitude: number
    approximateLongitude: number
    updatedAt: Date
  } | null
}
