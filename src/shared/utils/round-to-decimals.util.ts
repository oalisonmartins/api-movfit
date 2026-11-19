interface RoundToDecimalsInput {
  value: number
  decimals: number
}

export const roundToDecimals = ({ value, decimals }: RoundToDecimalsInput): number => {
  const factor = 10 ** decimals

  return Math.round(value * factor) / factor
}
