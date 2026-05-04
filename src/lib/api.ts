const DEFAULT_API_BASE = "http://localhost:8000";

export const API_BASE = (process.env.NEXT_PUBLIC_API_BASE || DEFAULT_API_BASE).replace(/\/$/, "");
export const isDemoApi = /^(demo|mock|local-demo)$/i.test(API_BASE);

export function apiUrl(path: string): string {
  if (!path.startsWith("/")) {
    return `${API_BASE}/${path}`;
  }
  return `${API_BASE}${path}`;
}

export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  if (isDemoApi) {
    const { demoFetch } = await import("./mockApi");
    return demoFetch(path, init);
  }

  return fetch(apiUrl(path), init);
}
