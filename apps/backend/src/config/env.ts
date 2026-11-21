import { Global, Module } from '@nestjs/common';
import { z } from 'zod';

export const Env = z.object({
  DATABASE_URL: z.string().startsWith('postgres'),
  PORT: z.coerce.number().int().default(3000),
  // Loopback by default; Compose sets 0.0.0.0 and publishes on 127.0.0.1 only.
  HOST: z.string().default('127.0.0.1'),
  APP_VERSION: z.string().default('dev'),
});
export type Env = z.infer<typeof Env>;

export const ENV = Symbol('ENV');

@Global()
@Module({
  providers: [{ provide: ENV, useFactory: () => Env.parse(process.env) }],
  exports: [ENV],
})
export class ConfigModule {}
