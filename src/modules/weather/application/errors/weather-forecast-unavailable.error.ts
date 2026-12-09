import { InternalServerError } from "src/shared/errors/internal-server.error"

export class WeatherForecastUnavailableError extends InternalServerError {
  readonly code = "WEATHER_FORECAST_UNAVAILABLE"

  constructor(options?: ErrorOptions) {
    super("A previsão do tempo está indisponível no momento.", options)
  }
}
