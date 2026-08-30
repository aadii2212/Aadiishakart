import Redis from "ioredis"
import dotenv from "dotenv";

dotenv.config();



export const redis = new Redis(process.env.UPSTASH_REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  enableOfflineQueue: false,
});

redis.on('connect', () => {
  console.log('✅ Redis connected successfully');
});

redis.on('error', (err) => {
  console.error('❌ Redis connection error:', err.message);
});

redis.on('ready', async () => {
  console.log('✅ Redis ready for commands');
  try {
    await redis.set('foo', 'bar');
    console.log('✅ Redis test write successful');
  } catch (err) {
    console.error('❌ Redis test write failed:', err.message);
  }
});


