import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ENV, type Env } from './config/env.js';

const app = await NestFactory.create(AppModule);
app.setGlobalPrefix('api/v1');
app.enableShutdownHooks();
const env = app.get<Env>(ENV);
await app.listen(env.PORT, env.HOST);
