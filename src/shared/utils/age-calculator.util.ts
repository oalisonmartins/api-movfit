import { tz } from "@date-fns/tz"
import { differenceInYears } from "date-fns"

interface AgeCalculatorInput {
  birthDate: Date
}

// `birthDate` é um dia de calendário (`@db.Date`), então a comparação é feita em UTC.
export const ageCalculator = ({ birthDate }: AgeCalculatorInput): number =>
  differenceInYears(new Date(), birthDate, { in: tz("UTC") })
