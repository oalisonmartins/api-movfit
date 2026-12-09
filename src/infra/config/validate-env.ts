import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { EnvironmentVariables } from "./environment-variables"

export function validateEnv(config: Record<string, unknown>) {
  const errors = validateSync(plainToInstance(EnvironmentVariables, config))

  if (errors.length > 0) {
    // Names and constraints only: the values (secrets, URLs) are never included.
    const problems = errors.map(error => `${error.property}: ${Object.values(error.constraints ?? {}).join(", ")}`)

    throw new Error(`Invalid environment variables:\n${problems.join("\n")}`)
  }

  // The original object, so ConfigService keeps the raw strings.
  return config
}
