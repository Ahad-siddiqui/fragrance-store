// Redis client — used for refresh-token/session store, rate limiting,
// caching, and as the BullMQ queue backend.
import Redis from 'ioredis';

export function createRedisClient(url: string) {
  return new Redis(url);
}
