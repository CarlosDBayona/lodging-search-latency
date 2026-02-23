import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { RedisClientType, createClient } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: RedisClientType;

  constructor() {
    const redisUrl = process.env.REDIS_URL ?? 'redis://localhost:6379';
    this.client = createClient({ url: redisUrl });

    this.client.on('error', (error) => {
      this.logger.error(`Redis error: ${error.message}`);
    });
  }

  async onModuleInit() {
    const start = process.hrtime.bigint();
    await this.client.connect();
    const elapsedMs = Number(process.hrtime.bigint() - start) / 1_000_000;

    if (elapsedMs > 5) {
      this.logger.warn(
        `Redis connection latency ${elapsedMs.toFixed(2)} ms (> 5 ms target)`,
      );
      return;
    }

    this.logger.log(
      `Redis connected with latency ${elapsedMs.toFixed(2)} ms (target < 5 ms)`,
    );
  }

  async onModuleDestroy() {
    await this.client.quit();
  }

  async get<T>(key: string): Promise<T | null> {
    const value = await this.client.get(key);
    if (!value) {
      return null;
    }

    return JSON.parse(value) as T;
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    await this.client.set(key, JSON.stringify(value), {
      EX: ttlSeconds,
    });
  }
}
