import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaLibSql } from '@prisma/adapter-libsql'
import { PrismaClient } from '../../generated/prisma/client'

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name)
  readonly db: PrismaClient

  constructor(config: ConfigService) {
    let url = config.get<string>('DATABASE_URL') ?? 'file:./data/vtc_local.db'
    url = url.replace(/^["']|["']$/g, '')
    const adapter = new PrismaLibSql({ url })
    this.db = new PrismaClient({ adapter } as any)
    this.logger.log(`Database (libsql): ${url}`)
  }

  async onModuleInit() {
    await (this.db as any).$connect()
  }

  async onModuleDestroy() {
    await (this.db as any).$disconnect()
  }
}

