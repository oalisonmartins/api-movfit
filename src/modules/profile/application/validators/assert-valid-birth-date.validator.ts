import { InvalidBirthDateError } from "../errors/invalid-birth-date.error"

const MIN_AGE_IN_YEARS = 10
const MAX_AGE_IN_YEARS = 120

interface AssertValidBirthDateInput {
  birthDate: Date | undefined
  today: Date
}

export const assertValidBirthDate = ({ birthDate, today }: AssertValidBirthDateInput): void => {
  if (birthDate === undefined) return

  const hadBirthday =
    today.getUTCMonth() * 100 + today.getUTCDate() >= birthDate.getUTCMonth() * 100 + birthDate.getUTCDate()
  const age = today.getUTCFullYear() - birthDate.getUTCFullYear() - (hadBirthday ? 0 : 1)

  if (birthDate.getTime() > today.getTime() || age < MIN_AGE_IN_YEARS || age > MAX_AGE_IN_YEARS) {
    throw new InvalidBirthDateError()
  }
}
