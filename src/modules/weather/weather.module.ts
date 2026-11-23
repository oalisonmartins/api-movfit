import { Module } from "@nestjs/common"
import { DatabaseModule } from "src/infra/database/database.module"
import { RefreshWeatherForecastsUseCase } from "./application/use-cases/refresh-weather-forecasts.use-case"
import { WeatherForecastProvider } from "./domain/contracts/weather-forecast-provider.contract"
import { WeatherRepository } from "./domain/repositories/weather.repository"
import { WeatherForecastCron } from "./infra/crons/weather-forecast.cron"
import { MetNorwayWeatherForecastProvider } from "./infra/providers/met-norway-weather-forecast.provider"
import { PrismaWeatherRepository } from "./infra/repositories/prisma-weather.repository"

@Module({
  imports: [DatabaseModule],
  providers: [
    RefreshWeatherForecastsUseCase,
    WeatherForecastCron,
    {
      provide: WeatherForecastProvider,
      useClass: MetNorwayWeatherForecastProvider,
    },
    {
      provide: WeatherRepository,
      useClass: PrismaWeatherRepository,
    },
  ],
  exports: [WeatherRepository],
})
export class WeatherModule {}
