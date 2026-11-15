import type { SendPasswordResetEmailInput } from "./types/send-password-reset-email.type"

export abstract class MailSender {
  abstract sendPasswordResetEmail(input: SendPasswordResetEmailInput): Promise<void>
}
