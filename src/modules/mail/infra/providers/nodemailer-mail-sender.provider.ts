import { join } from "node:path"
import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { MailerService } from "@nestjs-modules/mailer"
import { MailSender } from "../../domain/contracts/mail-sender.contract"
import type { SendPasswordResetEmailInput } from "../../domain/contracts/types/send-password-reset-email.type"

const TEMPLATE_ASSETS_DIR = join(__dirname, "..", "..", "templates", "assets")

/**
 * Logos embutidos no e-mail via CID: clientes de e-mail não renderizam SVG e muitos bloqueiam
 * imagens remotas por padrão. O template alterna entre as duas versões conforme o modo de cor.
 */
const BRAND_LOGO_ATTACHMENTS = [
  { filename: "movfit-logo.png", path: join(TEMPLATE_ASSETS_DIR, "logo-light.png"), cid: "movfit-logo-light" },
  { filename: "movfit-logo-dark.png", path: join(TEMPLATE_ASSETS_DIR, "logo-dark.png"), cid: "movfit-logo-dark" },
]

@Injectable()
export class NodemailerMailSender extends MailSender {
  constructor(
    private readonly mailerService: MailerService,
    private readonly configService: ConfigService,
  ) {
    super()
  }

  async sendPasswordResetEmail({ name, email, token }: SendPasswordResetEmailInput): Promise<void> {
    const resetPasswordUrl = new URL(this.configService.getOrThrow<string>("PASSWORD_RESET_URL"))
    resetPasswordUrl.searchParams.set("token", token)
    const url = resetPasswordUrl.toString()

    await this.mailerService.sendMail({
      to: email,
      subject: "Redefinir sua senha do Movfit",
      template: "forgot-password.hbs",
      context: { url, name },
      text: [
        `Oi, ${name}!`,
        "",
        "Recebemos um pedido para criar uma nova senha para a sua conta Movfit.",
        "Abra o link abaixo no celular onde o app está instalado:",
        "",
        url,
        "",
        "Por segurança, o link expira em pouco tempo e só pode ser usado uma vez.",
        "Não pediu para redefinir a senha? Pode ignorar este e-mail: sua senha atual continua valendo.",
      ].join("\n"),
      attachments: BRAND_LOGO_ATTACHMENTS,
    })
  }
}
