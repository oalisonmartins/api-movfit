import { plainToInstance } from "class-transformer"
import { validateSync } from "class-validator"
import { EnvironmentVariables } from "./environment-variables"

export function validateEnv(config: Record<string, unknown>) {
  const errors = validateSync(plainToInstance(EnvironmentVariables, config))

  if (errors.length > 0) {
    const problems = errors.map(error => `${error.property}: ${Object.values(error.constraints ?? {}).join(", ")}`)

    throw new Error(`Invalid environment variables:\n${problems.join("\n")}`)
  }

  return config
}
