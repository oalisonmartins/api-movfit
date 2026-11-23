import type { UnitSystem } from "src/shared/enums/unit-system.enum"
import { fromMilliliters } from "src/shared/utils/from-milliliters.util"

interface FormatHydrationAmountInput {
  amountInMl: number
  unitSystem: UnitSystem
  language: string
}

/** Quantidade de água para mensagens: litros com uma casa (vírgula em pt/es) ou onças fluidas inteiras. */
export const formatHydrationAmount = ({ amountInMl, unitSystem, language }: FormatHydrationAmountInput): string => {
  if (unitSystem === "IMPERIAL") {
    return `${Math.round(fromMilliliters(amountInMl, unitSystem))} fl oz`
  }

  const liters = (amountInMl / 1000).toFixed(1)

  return `${language === "en" ? liters : liters.replace(".", ",")} L`
}
