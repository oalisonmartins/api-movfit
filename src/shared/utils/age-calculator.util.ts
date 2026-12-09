import { tz } from "@date-fns/tz"
import { differenceInYears } from "date-fns"

interface AgeCalculatorInput {
  birthDate: Date
}

export const ageCalculator = ({ birthDate }: AgeCalculatorInput): number =>
  differenceInYears(new Date(), birthDate, { in: tz("UTC") })
