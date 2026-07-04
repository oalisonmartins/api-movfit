import { Injectable } from '@nestjs/common'
import { TransactionClient } from 'generated/prisma/internal/prismaNamespace'

@Injectable()
export abstract class TransactionRunner {
  abstract run<T>(callback: (tx: TransactionClient) => Promise<T>): Promise<T>
}
