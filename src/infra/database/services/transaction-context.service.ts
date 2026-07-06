import { AsyncLocalStorage } from "node:async_hooks";

import { Injectable } from "@nestjs/common";
import { TransactionClient } from "generated/prisma/internal/prismaNamespace";

@Injectable()
export class TransactionContextService {
  private storage = new AsyncLocalStorage<TransactionClient>();

  run<T>(tx: TransactionClient, callback: () => Promise<T>) {
    return this.storage.run(tx, callback);
  }

  set(tx: TransactionClient) {
    this.storage.enterWith(tx);
  }

  get(): TransactionClient | null {
    return this.storage.getStore() ?? null;
  }

  clear() {
    this.storage.disable();
  }
}
