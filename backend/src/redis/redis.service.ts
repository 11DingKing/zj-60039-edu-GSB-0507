import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: Redis;
  private isConnected = false;
  private readonly logger = new Logger(RedisService.name);

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    try {
      const redisUrl = this.configService.get<string>('REDIS_URL');
      this.client = new Redis(redisUrl, {
        lazyConnect: true,
        connectTimeout: 5000,
        maxRetriesPerRequest: 1,
        retryStrategy: (times) => {
          if (times > 3) {
            this.logger.warn('Redis 连接失败，将使用无缓存模式运行');
            this.isConnected = false;
            return null;
          }
          return Math.min(times * 200, 1000);
        },
      });

      this.client.on('connect', () => {
        this.isConnected = true;
        this.logger.log('Redis 连接成功');
      });

      this.client.on('error', (error) => {
        this.isConnected = false;
        this.logger.warn(`Redis 连接错误: ${error.message}`);
      });

      this.client.on('close', () => {
        this.isConnected = false;
        this.logger.warn('Redis 连接已关闭');
      });

      this.client.connect().catch((error) => {
        this.isConnected = false;
        this.logger.warn(`Redis 初始连接失败: ${error.message}，将使用无缓存模式`);
      });
    } catch (error: any) {
      this.isConnected = false;
      this.logger.warn(`Redis 初始化失败: ${error.message}，将使用无缓存模式`);
    }
  }

  onModuleDestroy() {
    if (this.client && this.isConnected) {
      this.client.disconnect();
    }
  }

  getClient(): Redis {
    return this.client;
  }

  private checkConnection(): boolean {
    return this.isConnected && this.client?.status === 'ready';
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (!this.checkConnection()) {
      return;
    }
    try {
      if (ttl) {
        await this.client.set(key, value, 'EX', ttl);
      } else {
        await this.client.set(key, value);
      }
    } catch (error) {
      this.logger.warn(`Redis set 失败: ${error}`);
    }
  }

  async get(key: string): Promise<string | null> {
    if (!this.checkConnection()) {
      return null;
    }
    try {
      return this.client.get(key);
    } catch (error) {
      this.logger.warn(`Redis get 失败: ${error}`);
      return null;
    }
  }

  async del(key: string): Promise<void> {
    if (!this.checkConnection()) {
      return;
    }
    try {
      await this.client.del(key);
    } catch (error) {
      this.logger.warn(`Redis del 失败: ${error}`);
    }
  }

  async setJSON(key: string, value: any, ttl?: number): Promise<void> {
    try {
      await this.set(key, JSON.stringify(value), ttl);
    } catch (error) {
      this.logger.warn(`Redis setJSON 失败: ${error}`);
    }
  }

  async getJSON<T>(key: string): Promise<T | null> {
    const value = await this.get(key);
    if (!value) return null;
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }

  async invalidatePattern(pattern: string): Promise<void> {
    if (!this.checkConnection()) {
      return;
    }
    try {
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(...keys);
      }
    } catch (error) {
      this.logger.warn(`Redis invalidatePattern 失败: ${error}`);
    }
  }
}
