const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => HTML_ESCAPES[char])

/**
 * Página intermediária do link de redefinição de senha: clientes de e-mail costumam bloquear
 * links com esquema próprio (`movfit-app://`), então o e-mail aponta para a API e esta página abre o app.
 * Usa `meta refresh` + link manual, pois a CSP padrão do helmet bloqueia scripts inline.
 */
export class ResetPasswordDeepLinkPresenter {
  static toHtml(deepLinkUrl: string): string {
    const href = escapeHtml(deepLinkUrl)

    return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <meta http-equiv="refresh" content="0;url=${href}" />
    <title>Redefinir senha · Movfit</title>
    <style>
      body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; font-family: system-ui, sans-serif; background: #f8f7fc; color: #12111e; text-align: center; padding: 16px; box-sizing: border-box; }
      a { display: inline-block; margin-top: 16px; padding: 14px 24px; border-radius: 12px; background: #6a2cf0; color: #fff; text-decoration: none; font-weight: 600; }
      p { color: #5b5870; }
    </style>
  </head>
  <body>
    <main>
      <h1>Redefinir senha</h1>
      <p>Abrindo o app Movfit… Se nada acontecer, toque no botão abaixo no celular onde o app está instalado.</p>
      <a href="${href}">Abrir no app</a>
    </main>
  </body>
</html>`
  }
}
