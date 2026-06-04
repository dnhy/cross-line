/**
 * 轻量级内存缓存 — 页面刷新即失效
 * 用于: 先展示缓存数据，再异步刷新，优化展示速度
 */

const store = new Map<string, { data: unknown; timestamp: number }>();

const DEFAULT_TTL = 5 * 60 * 1000; // 5 分钟

/** 读取缓存 */
export function getCache<T>(key: string): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > DEFAULT_TTL) {
    store.delete(key);
    return null;
  }
  return entry.data as T;
}

/** 写入缓存 */
export function setCache<T>(key: string, data: T): void {
  store.set(key, { data, timestamp: Date.now() });
}

/** 清空所有缓存（用于 CRUD 后主动失效） */
export function clearCache(key?: string): void {
  if (key) {
    store.delete(key);
  } else {
    store.clear();
  }
}
