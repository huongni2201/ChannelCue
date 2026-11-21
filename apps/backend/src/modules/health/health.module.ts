import {
  Controller,
  Get,
  Inject,
  Module,
  ServiceUnavailableException,
} from '@nestjs/common';
import { HealthResponse } from '@channelcue/contracts';
import pg from 'pg';
import { ENV, type Env } from '../../config/env.js';
import { PG_POOL } from '../../db/db.module.js';

@Controller('health')
export class HealthController {
  constructor(
    @Inject(PG_POOL) private readonly pool: pg.Pool,
    @Inject(ENV) private readonly env: Env,
  ) {}

  @Get()
  async get(): Promise<HealthResponse> {
    const db = await this.pool.query('select 1').then(
      () => 'up' as const,
      () => 'down' as const,
    );
    const body = HealthResponse.parse({
      status: db === 'up' ? 'ok' : 'degraded',
      version: this.env.APP_VERSION,
      db,
    });
    if (body.status !== 'ok') throw new ServiceUnavailableException(body);
    return body;
  }
}

@Module({ controllers: [HealthController] })
export class HealthModule {}
