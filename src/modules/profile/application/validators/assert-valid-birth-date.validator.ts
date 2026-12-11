import { MAX_AGE_IN_YEARS, MIN_AGE_IN_YEARS } from "../../domain/constants/birth-date.constant"
import { InvalidBirthDateError } from "../errors/invalid-birth-date.error"

interface AssertValidBirthDateInput {
  birthDate: Date | undefined
  today: Date
}

export function assertValidBirthDate({ birthDate, today }: AssertValidBirthDateInput): void {
  if (birthDate === undefined) {
    return
  }

  const hadBirthday =
    today.getUTCMonth() * 100 + today.getUTCDate() >= birthDate.getUTCMonth() * 100 + birthDate.getUTCDate()
  const age = today.getUTCFullYear() - birthDate.getUTCFullYear() - (hadBirthday ? 0 : 1)

  if (birthDate.getTime() > today.getTime() || age < MIN_AGE_IN_YEARS || age > MAX_AGE_IN_YEARS) {
    throw new InvalidBirthDateError()
  }
}
