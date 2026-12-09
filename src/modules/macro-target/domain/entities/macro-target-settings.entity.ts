export class MacroTargetSettings {
  userId!: string
  allowsEvolutionSuggestions!: boolean
  usesTrainingDayTargets!: boolean
  /** Ajuste da manutenção aceito pela pessoa a partir das sugestões por evolução (kcal/dia). */
  calibrationAdjustmentInKcal!: number
  calibratedAt!: Date | null
}
