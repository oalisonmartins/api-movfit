export class WeatherGridCell {
  gridKey!: string
  latitude!: number
  longitude!: number
  elevationInMeters!: number | null
  lastModified!: string | null
  expiresAt!: Date | null
  fetchedAt!: Date | null
}
