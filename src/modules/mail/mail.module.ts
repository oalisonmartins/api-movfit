import { join } from "node:path"
import { Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { MailerModule } from "@nestjs-modules/mailer"
import { HandlebarsAdapter } from "@nestjs-modules/mailer/dist/adapters/handlebars.adapter"
import { MailSender } from "./domain/contracts/mail-sender.contract"
import { NodemailerMailSender } from "./infra/providers/nodemailer-mail-sender.provider"

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        transport: {
          host: config.getOrThrow<string>("SMTP_HOST"),
          port: Number(config.getOrThrow<string>("SMTP_PORT")),
          secure: false,
          auth: {
            user: config.getOrThrow<string>("SMTP_USER"),
            pass: config.getOrThrow<string>("SMTP_PASS"),
          },
        },
        defaults: {
          from: '"Movfit App" <no-reply@movfit.app>',
        },
        template: {
          dir: join(__dirname, "templates"),
          adapter: new HandlebarsAdapter(),
          options: {
            strict: true,
          },
        },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [{ provide: MailSender, useClass: NodemailerMailSender }],
  exports: [MailSender],
})
export class MailModule {}
