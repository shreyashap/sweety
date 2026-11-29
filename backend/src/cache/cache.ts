import { createClient, type RedisClientType } from 'redis';
import { env } from '../config/env';
import type { ReportType } from '../types';

const client = env.NODE_ENV === 'test' ? null : createClient({ url: env.REDIS_URL });
let connection: Promise<RedisClientType> | null = null;

const getClient = async (): Promise<RedisClientType | null> => {
  if (!client) {
    return null;
  }

  if (!connection) {
    connection = client.connect().catch((error: unknown) => {
      connection = null;
      throw error;
    });
  }

  return connection;
};

const parse = <T>(value: string | null): T | null => {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
};

export const reportCacheKey = (userId: string, type: ReportType, date: string): string =>
  `sweety:report:${userId}:v2:${type}:${date}`;

export const reportCachePattern = (userId: string): string => `sweety:report:${userId}:*`;

export const cache = {
  async get<T>(key: string): Promise<T | null> {
    if (!client) {
      return null;
    }

    try {
      const redis = await getClient();
      const value = redis ? await redis.get(key) : null;
      return parse<T>(value);
    } catch (error) {
      console.warn('Redis cache read failed:', error);
      return null;
    }
  },

  async set(key: string, value: unknown): Promise<void> {
    if (!client) {
      return;
    }

    try {
      const redis = await getClient();
      await redis?.set(key, JSON.stringify(value), { EX: env.REPORT_CACHE_TTL_SECONDS });
    } catch (error) {
      console.warn('Redis cache write failed:', error);
    }
  },

  async deleteByPattern(pattern: string): Promise<void> {
    if (!client) {
      return;
    }

    try {
      const redis = await getClient();

      if (!redis) {
        return;
      }

      const keys: string[] = [];

      for await (const batch of redis.scanIterator({ MATCH: pattern, COUNT: 100 })) {
        keys.push(...batch);
      }

      for (const key of keys) {
        await redis.del(key);
      }
    } catch (error) {
      console.warn('Redis cache invalidation failed:', error);
    }
  },

  async ping(): Promise<'connected' | 'disabled'> {
    if (!client) {
      return 'disabled';
    }

    const redis = await getClient();
    await redis?.ping();
    return 'connected';
  },

  async quit(): Promise<void> {
    if (!client || !connection) {
      return;
    }

    const redis = await connection;
    await redis.quit();
    connection = null;
  }
};
