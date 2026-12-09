export class HealthCheckResponseDto {
  health!: boolean
  database!: "up" | "down"
  redis!: "up" | "down"
}
