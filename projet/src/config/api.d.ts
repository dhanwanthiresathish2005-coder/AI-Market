// src/config/api.d.ts
declare module "my-api-module" {
  export function apiGet<T>(url: string, fallback: T): Promise<T>;
  export function apiPost<T>(url: string, body: any, fallback: T): Promise<T>;
}

