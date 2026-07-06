import type { Payload } from "src/modules/auth/types/payload.type";

export abstract class TokenVerificator {
  abstract verify(token: string): Promise<Payload>;
}
