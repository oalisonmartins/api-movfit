import { AppError } from "src/shared/errors/app.error"

export abstract class TooManyRequestsError extends AppError {}
