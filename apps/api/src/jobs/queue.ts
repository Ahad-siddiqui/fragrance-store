// BullMQ queue factory — Redis-backed, one queue per async workload.
import { Queue } from 'bullmq';

export function createQueue(name: string, connectionUrl: string) {
  return new Queue(name, { connection: { host: connectionUrl } });
}
