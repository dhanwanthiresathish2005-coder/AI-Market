// src/config/api.ts
import axios, { AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from "axios";

export const BASE_URL = "http://10.134.191.89:8080";

// === Offline check ===
const isOffline = () => !navigator.onLine;

// === Cache helpers ===
const getCache = <T>(key: string): T | null => {
  const cached = localStorage.getItem(key);
  return cached ? JSON.parse(cached) : null;
};

const setCache = <T>(key: string, data: T) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// === Helper for consistent cache keys ===
const makeCacheKey = (url?: string) => (url ? url.replaceAll("/", "_") : "");

// === Axios instance ===
export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// === Request interceptor (offline support) ===
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (isOffline() && config.method === "get") {
      const cacheKey = makeCacheKey(config.url);
      const cached = getCache(cacheKey);
      if (cached) {
        // Reject to trigger response interceptor with cached data
        return Promise.reject({ __fromCache: true, data: cached });
      }
    }
    return config;
  }
);

// === Response interceptor (cache GET responses) ===
api.interceptors.response.use(
  (response: AxiosResponse) => {
    if (response.config.method === "get") {
      const cacheKey = makeCacheKey(response.config.url);
      setCache(cacheKey, response.data);
    }
    return response;
  },
  (error: any) => {
    // Return cached data if request was rejected due to offline
    if (error.__fromCache) return Promise.resolve({ data: error.data });
    return Promise.reject(error);
  }
);

// === Typed API GET ===
export const apiGet = async <T>(url: string, fallback: T | null = null, config?: AxiosRequestConfig): Promise<T | null> => {
  try {
    const res = await api.get<T>(url, config);
    return res.data;
  } catch (err: any) {
    // Return cached data if available
    if (err.__fromCache && err.data) return err.data;
    const cached = getCache<T>(makeCacheKey(url));
    if (cached) return cached;
    return fallback;
  }
};

// === Typed API POST ===
export const apiPost = async <T>(url: string, body: any, fallback: T | null = null, config?: AxiosRequestConfig): Promise<T | null> => {
  try {
    const res = await api.post<T>(url, body, config);
    return res.data;
  } catch {
    return fallback;
  }
};
