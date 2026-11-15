import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import type { ConfigService } from "@nestjs/config"
import type { ISendMailOptions, MailerService } from "@nestjs-modules/mailer"
import Handlebars from "handlebars"
import { NodemailerMailSender } from "./nodemailer-mail-sender.provider"

const TEMPLATES_DIR = join(__dirname, "..", "..", "templates")

describe("NodemailerMailSender", () => {
  const sendMail = jest.fn<Promise<void>, [ISendMailOptions]>()
  const mailerService = { sendMail } as unknown as MailerService
  const configService = {
    getOrThrow: jest.fn().mockReturnValue("https://api.movfit.test/v1/auth/reset-password"),
  } as unknown as ConfigService

  const mailSender = new NodemailerMailSender(mailerService, configService)

  beforeEach(() => {
    sendMail.mockClear()
  })

  it("Deve enviar o e-mail de redefinição com o link, o nome e os logos embutidos", async () => {
    await mailSender.sendPasswordResetEmail({ name: "Alison", email: "user@email.test", token: "a.b.c" })

    const [options] = sendMail.mock.calls[0]
    const expectedUrl = "https://api.movfit.test/v1/auth/reset-password?token=a.b.c"

    expect(configService.getOrThrow).toHaveBeenCalledWith("PASSWORD_RESET_URL")
    expect(options).toMatchObject({
      to: "user@email.test",
      template: "forgot-password.hbs",
      context: { url: expectedUrl, name: "Alison" },
    })
    expect(options.text).toContain(expectedUrl)
    expect(options.attachments).toEqual([
      expect.objectContaining({ cid: "movfit-logo-light" }),
      expect.objectContaining({ cid: "movfit-logo-dark" }),
    ])
  })

  it("Deve apontar os anexos para arquivos existentes", async () => {
    await mailSender.sendPasswordResetEmail({ name: "Alison", email: "user@email.test", token: "a.b.c" })

    const [{ attachments = [] }] = sendMail.mock.calls[0]

    for (const attachment of attachments) {
      expect(existsSync(String(attachment.path))).toBe(true)
    }
  })

  it("Deve compilar o template em modo estrito, referenciando os logos pelo CID e escapando o nome", () => {
    const template = Handlebars.compile(readFileSync(join(TEMPLATES_DIR, "forgot-password.hbs"), "utf8"), {
      strict: true,
    })

    const html = template({ name: "<b>Alison</b>", url: "https://api.movfit.test/v1/auth/reset-password?token=a.b.c" })

    expect(html).toContain('href="https://api.movfit.test/v1/auth/reset-password?token&#x3D;a.b.c"')
    expect(html).toContain('src="cid:movfit-logo-light"')
    expect(html).toContain('src="cid:movfit-logo-dark"')
    expect(html).toContain("Oi, &lt;b&gt;Alison&lt;/b&gt;!")
  })
})
