export interface ErrorResponse {
  status: number
  error: string
  message: string
  code: string
}

export interface PayloadErrorResponse {
  code: string
  message: string
}
