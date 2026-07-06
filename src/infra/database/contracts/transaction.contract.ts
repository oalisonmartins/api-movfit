import type { TransactionClient } from "generated/prisma/internal/prismaNamespace";

export abstract class TransactionRunner {
  abstract run<T>(callback: (tx: TransactionClient) => Promise<T>): Promise<T>;
}
