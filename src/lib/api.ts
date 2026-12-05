/**
 * Shared frontend API client for Netrokona Collectorate School.
 * 
 * Successful `{ success: true, data: ... }` responses are unwrapped so callers
 * receive the actual payload. Failed requests return `{ success: false, message }`.
 */

const CONFIGURED_API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://ncs-collectorate-server.vercel.app"
    : "http://localhost:5000")
).replace(/\/+$/, "");

/**
 * Browser requests use the frontend origin in production so Vercel rewrites
 * proxy them to the backend and the first-party session cookie is sent.
 * Server-side requests keep using the configured backend URL directly.
 */
export function getApiUrl(): string {
  if (
    typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    return window.location.origin;
  }
  return CONFIGURED_API_URL;
}

export const API_URL = getApiUrl();

/** Standard response envelope returned by the Express backend. */
export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: true; message: string }
  | { success: false; message: string };

/** The API client unwraps successful `data` payloads before returning them. */
export type ApiError = {
  success: false;
  message: string;
};

export type ApiResult<T> = T | ApiError | { success: true; message: string };

function getErrorMessage(value: unknown, fallback: string): string {
  if (
    value &&
    typeof value === "object" &&
    "message" in value &&
    typeof (value as { message?: unknown }).message === "string"
  ) {
    return (value as { message: string }).message;
  }
  return fallback;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  timeoutMs = 15_000
): Promise<ApiResult<T>> {
  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const externalSignal = init.signal;
  const abortFromCaller = () => controller.abort();
  if (externalSignal?.aborted) controller.abort();
  externalSignal?.addEventListener("abort", abortFromCaller, { once: true });

  const headers = new Headers(init.headers);
  const isFormData =
    typeof FormData !== "undefined" && init.body instanceof FormData;

  // Let the browser set the multipart boundary for FormData uploads.
  if (init.body != null && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${getApiUrl()}${normalizedPath}`;

  try {
    const response = await fetch(url, {
      ...init,
      headers,
      credentials: "include",
      signal: controller.signal,
    });

    const responseText = await response.text();
    let result: unknown = null;

    if (responseText) {
      try {
        result = JSON.parse(responseText);
      } catch {
        if (response.ok) {
          throw new Error("The backend returned an invalid JSON response.");
        }
        result = { message: responseText };
      }
    }

    if (!response.ok) {
      throw new Error(
        getErrorMessage(result, `Request failed with HTTP ${response.status}.`)
      );
    }

    if (
      result &&
      typeof result === "object" &&
      "success" in result &&
      (result as { success?: unknown }).success === false
    ) {
      throw new Error(getErrorMessage(result, "The request was unsuccessful."));
    }

    // Preserve the existing API-client behavior: unwrap { success, data }.
    if (result && typeof result === "object" && "data" in result) {
      return (result as { data: T }).data;
    }

    return result as ApiResult<T>;
  } catch (error: unknown) {
    if (timedOut) {
      return {
        success: false,
        message: `Request timed out after ${Math.round(timeoutMs / 1000)} seconds. Please try again.`,
      };
    }
    if (externalSignal?.aborted) {
      return { success: false, message: "Request cancelled." };
    }

    if (error instanceof TypeError) {
      return {
        success: false,
        message: "Cannot connect to the school server. Please check your connection and try again.",
      };
    }

    return {
      success: false,
      message:
        error instanceof Error ? error.message : "An unknown error occurred.",
    };
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", abortFromCaller);
  }
}

/**
 * Safely extracts an array from common API response shapes.
 * Accepts a raw array, an unwrapped payload, or nested objects such as:
 * { success: true, data: [...] }, { data: { teachers: [...] } },
 * { teachers: [...] }, { items: [...] }, and { results: [...] }.
 */
export function extractArray<T = unknown>(response: unknown): T[] {
  if (Array.isArray(response)) {
    return response as T[];
  }

  if (!response || typeof response !== "object") {
    return [];
  }

  const object = response as Record<string, unknown>;

  if (object.success === false) {
    return [];
  }

  const arrayKeys = [
    "data",
    "teachers",
    "items",
    "results",
    "records",
    "documents",
    "rows",
  ];

  // Prefer direct array properties first, including valid empty arrays.
  for (const key of arrayKeys) {
    if (Array.isArray(object[key])) {
      return object[key] as T[];
    }
  }

  // Then inspect nested objects (for example data.teachers).
  for (const key of arrayKeys) {
    const value = object[key];
    if (value && typeof value === "object") {
      const nested = extractArray<T>(value);
      if (nested.length > 0) {
        return nested;
      }
    }
  }

  return [];
}

const PUBLIC_CACHE_PREFIX = "ncs-public-api-cache:";
const PUBLIC_CACHE_PATHS = ["/api/home", "/api/teachers", "/api/notices", "/api/articles", "/api/events", "/api/achievements", "/api/gallery", "/api/governing-body"];

function isPublicCacheable(path: string) {
  if (typeof window === "undefined" || window.location.pathname.startsWith("/dashboard")) return false;
  const pathname = path.split("?")[0];
  return PUBLIC_CACHE_PATHS.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

async function cachedGet<T>(path: string, init: RequestInit = {}): Promise<ApiResult<T>> {
  if (!isPublicCacheable(path) || init.method) return request<T>(path, init);
  const key = `${PUBLIC_CACHE_PREFIX}${path}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const cached = JSON.parse(raw) as { data?: ApiResult<T> };
      if (cached.data !== undefined) {
        void request<T>(path, init).then((fresh) => {
          if (!(fresh && typeof fresh === "object" && "success" in fresh && fresh.success === false)) {
            try { localStorage.setItem(key, JSON.stringify({ data: fresh, timestamp: Date.now() })); } catch {}
          }
        });
        return cached.data;
      }
    }
  } catch {}
  const fresh = await request<T>(path, init);
  if (!(fresh && typeof fresh === "object" && "success" in fresh && fresh.success === false)) {
    try { localStorage.setItem(key, JSON.stringify({ data: fresh, timestamp: Date.now() })); } catch {}
  }
  return fresh;
}

export const api = {
  get: <T>(path: string, init: RequestInit = {}) => cachedGet<T>(path, init),

  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "POST",
      body: body === undefined ? undefined : JSON.stringify(body),
    }),

  put: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "PUT",
      body: body === undefined ? undefined : JSON.stringify(body),
    }),

  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: "PATCH",
      body: body === undefined ? undefined : JSON.stringify(body),
    }),

  /** 
   * Alias for DELETE method.
   * Using `del` because `delete` is a reserved keyword in JS,
   * but we provide both to prevent runtime errors.
   */
  del: <T>(path: string) =>
    request<T>(path, {
      method: "DELETE",
    }),

  delete: <T>(path: string) =>
    request<T>(path, {
      method: "DELETE",
    }),

  uploadPublic: async (file: File) => uploadImage(file, "/api/upload/public"),

  upload: async (file: File) => uploadImage(file, "/api/upload"),
};

async function uploadImage(file: File, path: "/api/upload" | "/api/upload/public") {
    const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (!allowedTypes.has(file.type)) {
      throw new Error("Please choose a JPG, PNG, or WebP image.");
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Image must be 5 MB or smaller.");
    }

    const formData = new FormData();
    formData.append("image", file, file.name);

    // Backend ImgBB timeout is 45 seconds; keep a small client-side margin.
    const result = await request<{
      url: string;
      displayUrl?: string;
      deleteUrl?: string | null;
    }>(
      path,
      {
        method: "POST",
        body: formData,
      },
      50_000
    );

    if (
      result &&
      typeof result === "object" &&
      "success" in result &&
      result.success === false
    ) {
      throw new Error(result.message || "Image upload failed. Please try again.");
    }
    if (!result || typeof result !== "object" || !("url" in result) || !result.url) {
      throw new Error("Image upload failed: no image URL was returned.");
    }
    return result;
}
