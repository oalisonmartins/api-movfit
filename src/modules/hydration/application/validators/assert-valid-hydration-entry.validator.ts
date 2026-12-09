import { InvalidHydrationEntryError } from "../errors/invalid-hydration-entry.error"

const MIN_AMOUNT_IN_ML = 1
const MAX_AMOUNT_IN_ML = 5000
const CLOCK_TOLERANCE_IN_MS = 5 * 60 * 1000

interface AssertValidHydrationEntryInput {
  amountInMl?: number
  consumedAt?: Date
}

export const assertValidHydrationEntry = ({ amountInMl, consumedAt }: AssertValidHydrationEntryInput): void => {
  const isAmountOutOfRange =
    amountInMl !== undefined && (amountInMl < MIN_AMOUNT_IN_ML || amountInMl > MAX_AMOUNT_IN_ML)
  const isInFuture = consumedAt !== undefined && consumedAt.getTime() > Date.now() + CLOCK_TOLERANCE_IN_MS

  if (isAmountOutOfRange || isInFuture) {
    throw new InvalidHydrationEntryError(MIN_AMOUNT_IN_ML, MAX_AMOUNT_IN_ML)
  }
}
