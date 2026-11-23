export const HYDRATION_CLIMATE_NOTIFICATION_TYPE = "hydration-goal-notification"

/** Janela local para avisar do ajuste pelo calor (não incomoda de madrugada nem à noite). */
export const HYDRATION_CLIMATE_NOTIFICATION_START_HOUR = 7
export const HYDRATION_CLIMATE_NOTIFICATION_END_HOUR = 21

export const HYDRATION_CLIMATE_MESSAGES_BY_LANGUAGE: Record<string, (amount: string) => string> = {
  pt: amount => `Dia quente hoje: sua meta de água subiu para ${amount}.`,
  en: amount => `Hot day today: your water goal went up to ${amount}.`,
  es: amount => `Hoy hace calor: tu meta de agua subió a ${amount}.`,
}

export const DEFAULT_HYDRATION_CLIMATE_LANGUAGE = "pt"
