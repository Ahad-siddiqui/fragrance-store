// MongoDB Atlas connection via Mongoose.
//
// The HTTP server does not start listening until this resolves (see
// server.ts), so a hung or failing Atlas connection would otherwise leave
// the API process alive but with nothing bound to its port — every
// downstream request (including SSR fetches from the storefront) would then
// fail at the TCP level with ECONNREFUSED, surfacing as an opaque
// "TypeError: fetch failed" with no indication the real problem is the
// database. Bounded timeouts + retries turn that into a fast, loud,
// actionable failure instead.
import mongoose from 'mongoose';
import { logger } from '../utils/logger';

const MAX_ATTEMPTS = 5;
const BASE_DELAY_MS = 1000;

const CONNECT_OPTIONS = {
  serverSelectionTimeoutMS: 8_000,
  socketTimeoutMS: 45_000,
  connectTimeoutMS: 8_000,
} satisfies mongoose.ConnectOptions;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function connectDatabase(uri: string) {
  mongoose.connection.on('error', (error) => {
    logger.error('MongoDB connection error', { error: error instanceof Error ? error.message : error });
  });
  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });
  mongoose.connection.on('reconnected', () => {
    logger.info('MongoDB reconnected');
  });

  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      await mongoose.connect(uri, CONNECT_OPTIONS);
      return;
    } catch (error) {
      lastError = error;
      const message = error instanceof Error ? error.message : String(error);
      logger.error(`MongoDB connection attempt ${attempt}/${MAX_ATTEMPTS} failed`, { error: message });

      if (attempt < MAX_ATTEMPTS) {
        const backoff = BASE_DELAY_MS * 2 ** (attempt - 1);
        await delay(backoff);
      }
    }
  }

  throw new Error(
    `Unable to connect to MongoDB after ${MAX_ATTEMPTS} attempts. Check MONGODB_URI, Atlas network access (IP allowlist), and cluster status. Last error: ${
      lastError instanceof Error ? lastError.message : String(lastError)
    }`,
  );
}
