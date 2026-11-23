const toFahrenheit = (celsius: number): number => (celsius * 9) / 5 + 32
const toCelsius = (fahrenheit: number): number => ((fahrenheit - 32) * 5) / 9

const ROTHFUSZ_THRESHOLD_IN_FAHRENHEIT = 80

/**
 * Sensação térmica pelo índice de calor da NOAA (temperatura do ar + umidade relativa). Abaixo de ~27 °C o índice
 * praticamente coincide com a temperatura do ar, e o vento/frio não entram porque só o calor muda a meta de água.
 */
export const calculateApparentTemperature = (airTemperatureInCelsius: number, relativeHumidity: number): number => {
  const temperature = toFahrenheit(airTemperatureInCelsius)
  const humidity = relativeHumidity

  const simpleIndex = 0.5 * (temperature + 61 + (temperature - 68) * 1.2 + humidity * 0.094)

  if ((simpleIndex + temperature) / 2 < ROTHFUSZ_THRESHOLD_IN_FAHRENHEIT) {
    return Math.max(airTemperatureInCelsius, toCelsius(simpleIndex))
  }

  let heatIndex =
    -42.379 +
    2.04901523 * temperature +
    10.14333127 * humidity -
    0.22475541 * temperature * humidity -
    0.00683783 * temperature ** 2 -
    0.05481717 * humidity ** 2 +
    0.00122874 * temperature ** 2 * humidity +
    0.00085282 * temperature * humidity ** 2 -
    0.00000199 * temperature ** 2 * humidity ** 2

  if (humidity < 13 && temperature >= 80 && temperature <= 112) {
    heatIndex -= ((13 - humidity) / 4) * Math.sqrt((17 - Math.abs(temperature - 95)) / 17)
  } else if (humidity > 85 && temperature >= 80 && temperature <= 87) {
    heatIndex += ((humidity - 85) / 10) * ((87 - temperature) / 5)
  }

  return toCelsius(heatIndex)
}
