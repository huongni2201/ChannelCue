import { Module } from '@nestjs/common';
import { ConfigModule } from './config/env.js';
import { DbModule } from './db/db.module.js';
import { HealthModule } from './modules/health/health.module.js';

@Module({ imports: [ConfigModule, DbModule, HealthModule] })
export class AppModule {}
