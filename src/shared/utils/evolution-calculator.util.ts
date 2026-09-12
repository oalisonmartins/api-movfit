interface EvolutionCalculatorInput {
  initialValue: number
  currentValue: number
}

export interface EvolutionSummary {
  initialValue: number
  currentValue: number
  difference: number
  differenceInPercentage: number
}

const roundToTwoDecimals = (value: number): number => Math.round(value * 100) / 100

export const calculateEvolution = ({ initialValue, currentValue }: EvolutionCalculatorInput): EvolutionSummary => {
  const difference = roundToTwoDecimals(currentValue - initialValue)
  const differenceInPercentage = initialValue === 0 ? 0 : roundToTwoDecimals((difference / initialValue) * 100)

  return {
    initialValue,
    currentValue,
    difference,
    differenceInPercentage,
  }
}
