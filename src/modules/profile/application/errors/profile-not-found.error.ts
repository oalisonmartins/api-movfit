import { NotFoundError } from "src/shared/errors/not-found.error"

export class ProfileNotFoundError extends NotFoundError {
  readonly code = "PROFILE_NOT_FOUND"

  constructor() {
    super("Nenhum perfil encontrado para esse usuário.")
  }
}
