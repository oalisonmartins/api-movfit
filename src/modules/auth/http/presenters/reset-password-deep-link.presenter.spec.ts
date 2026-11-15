import { ResetPasswordDeepLinkPresenter } from "./reset-password-deep-link.presenter"

describe("ResetPasswordDeepLinkPresenter", () => {
  it("Deve redirecionar e linkar para o deep link informado", () => {
    const html = ResetPasswordDeepLinkPresenter.toHtml("movfit-app://reset-password?token=abc")

    expect(html).toContain('<meta http-equiv="refresh" content="0;url=movfit-app://reset-password?token=abc" />')
    expect(html).toContain('<a href="movfit-app://reset-password?token=abc">')
  })

  it("Deve escapar caracteres HTML do deep link", () => {
    const html = ResetPasswordDeepLinkPresenter.toHtml('movfit-app://reset-password?token=a"><script>&b=1')

    expect(html).not.toContain("<script>")
    expect(html).toContain("token=a&quot;&gt;&lt;script&gt;&amp;b=1")
  })
})
