interface AgeCalculatorInput {
  birthDate: Date
}

export function ageCalculator({ birthDate }: AgeCalculatorInput): number {
  const today = new Date()
  let age = today.getUTCFullYear() - birthDate.getUTCFullYear()

  const hasHadBirthdayThisYear =
    today.getUTCMonth() > birthDate.getUTCMonth() ||
    (today.getUTCMonth() === birthDate.getUTCMonth() && today.getUTCDate() >= birthDate.getUTCDate())

  if (!hasHadBirthdayThisYear) {
    age--
  }

  return age
}
