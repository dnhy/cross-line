/**
 * API 客户端 — 根据环境自动切换本地/线上接口
 *
 * 本地开发: NEXT_PUBLIC_API_URL=http://localhost:3001
 * 线上部署: 在 Vercel 项目设置中配置 NEXT_PUBLIC_API_URL 为线上 API 地址
 */

export interface TimelineEvent {
  id: number;
  date: string;
  title: string;
  description?: string;
  image?: string;
  type: "past" | "future";
  created_at?: string;
  updated_at?: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

function apiUrl(path: string): string {
  // 如果 API_BASE 为空（未配置），用相对路径（适合同域部署）
  if (!API_BASE) return path;
  return `${API_BASE}${path}`;
}

/** 递归移除对象中的 null 值（转 undefined） */
function stripNull<T>(obj: T): T {
  if (obj === null) return undefined as unknown as T;
  if (Array.isArray(obj)) return obj.map(stripNull) as unknown as T;
  if (typeof obj === "object" && obj !== null) {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      cleaned[k] = stripNull(v);
    }
    return cleaned as T;
  }
  return obj;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(path), {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "请求失败" }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  const data = await res.json();
  return stripNull(data) as T;
}

/** 获取所有事件 */
export function fetchEvents() {
  return request<TimelineEvent[]>("/api/events");
}

/** 获取已发生事件 */
export function fetchPastEvents() {
  return request<TimelineEvent[]>("/api/events/past");
}

/** 获取未来事件 */
export function fetchFutureEvents() {
  return request<TimelineEvent[]>("/api/events/future");
}

/** 获取单个事件 */
export function fetchEvent(id: number) {
  return request<TimelineEvent>(`/api/events/${id}`);
}

/** 创建事件 */
export function createEvent(data: Record<string, unknown>) {
  return request<TimelineEvent>("/api/events", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/** 更新事件 */
export function updateEvent(id: number, data: Record<string, unknown>) {
  return request<TimelineEvent>(`/api/events/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

/** 删除事件 */
export function deleteEvent(id: number) {
  return request<{ message: string; id: number }>(`/api/events/${id}`, {
    method: "DELETE",
  });
}
