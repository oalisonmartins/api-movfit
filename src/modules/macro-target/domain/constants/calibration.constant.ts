/** Janela de dados analisada para sugerir uma nova meta. */
export const CALIBRATION_WINDOW_IN_DAYS = 28

/** Mínimo de dias entre a primeira e a última pesagem da janela. */
export const CALIBRATION_MIN_SPAN_IN_DAYS = 14

export const CALIBRATION_MIN_WEIGHT_LOGS = 8

/** Fração mínima de dias com alimentação registrada para usar o balanço de energia. */
export const CALIBRATION_MIN_INTAKE_COVERAGE = 0.8

/** Dias com menos calorias que isto contam como registro incompleto. */
export const CALIBRATION_MIN_LOGGED_DAY_KCAL = 800

export const CALIBRATION_MAX_STEP_IN_KCAL = 150
export const CALIBRATION_MAX_STEP_RATIO = 0.1

export const CALIBRATION_MIN_CHANGE_IN_KCAL = 100
export const CALIBRATION_MIN_CHANGE_RATIO = 0.05

/** Intervalo mínimo entre duas sugestões para a mesma pessoa (uma por semana). */
export const DAYS_BETWEEN_SUGGESTIONS = 7

/** Espera depois de uma resposta antes de sugerir de novo. */
export const DAYS_AFTER_REJECTION = 21
export const DAYS_AFTER_ACCEPTANCE = 14

/** Uma sugestão pendente expira depois deste prazo. */
export const SUGGESTION_EXPIRATION_IN_DAYS = 14
