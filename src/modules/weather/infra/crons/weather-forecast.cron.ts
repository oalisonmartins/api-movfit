import { Injectable } from "@nestjs/common"
import { Cron, CronExpression } from "@nestjs/schedule"
import { RefreshWeatherForecastsUseCase } from "../../application/use-cases/refresh-weather-forecasts.use-case"

@Injectable()
export class WeatherForecastCron {
  constructor(private readonly refreshWeatherForecastsUseCase: RefreshWeatherForecastsUseCase) {}

  @Cron(CronExpression.EVERY_HOUR, { name: "weather-forecast", timeZone: "UTC" })
  async execute(): Promise<void> {
    await this.refreshWeatherForecastsUseCase.execute()
  }
}
