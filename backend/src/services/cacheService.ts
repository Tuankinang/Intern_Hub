import { redisConnection } from '../configs/redis';

export class CacheService {
  /**
   * Lưu dữ liệu vào cache
   * @param key Khóa của cache
   * @param value Dữ liệu cần lưu (Object hoặc Array)
   * @param ttl Seconds (mặc định 600s = 10 phút)
   */
  static async set(key: string, value: any, ttl: number = 600) {
    const data = JSON.stringify(value);
    await redisConnection.set(key, data, 'EX', ttl);
  }

  // Lấy dữ liệu từ cache
  static async get<T>(key: string): Promise<T | null> {
    const data = await redisConnection.get(key);
    if (!data) return null;
    return JSON.parse(data) as T;
  }

  // Xóa một khóa cache
  static async del(key: string) {
    await redisConnection.del(key);
  }

  // Xóa nhiều khóa cache theo pattern (ví dụ: tasks:*)
  static async delByPattern(pattern: string) {
    const keys = await redisConnection.keys(pattern);
    if (keys.length > 0) {
      await redisConnection.del(...keys);
    }
  }
}
