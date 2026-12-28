// // ALTERNATIVE FIX: Enhanced Axios Interceptor
// // UPDATE: src/lib/axios.ts
// // This provides a more robust solution at the axios level

// import axios from "axios";

// const api = axios.create({
//   baseURL: process.env.NEXT_PUBLIC_APP_URL,
//   timeout: 15000,
//   headers: {
//     "Content-Type": "application/json",
//     Accept: "application/json",
//   },
//   withCredentials: true,
// });

// /* ------------------------------------------------------------------
//    Enhanced Refresh Handling with Better React Query Integration
// ------------------------------------------------------------------- */

// let isRefreshing = false;
// let failedQueue: Array<{
//   resolve: (value?: unknown) => void;
//   reject: (reason?: any) => void;
// }> = [];

// const processQueue = (error: any) => {
//   failedQueue.forEach(({ resolve, reject }) =>
//     error ? reject(error) : resolve()
//   );
//   failedQueue = [];
// };

// api.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalConfig = error.config;

//     // ✅ FIX: Better handling of 401 errors
//     if (
//       error.response?.status === 401 &&
//       originalConfig &&
//       !originalConfig._retry &&
//       !originalConfig.url?.includes("/api/auth/refresh") &&
//       !originalConfig.url?.includes("/api/auth/login")
//     ) {
//       // If already refreshing, queue this request
//       if (isRefreshing) {
//         console.log('🔄 Request queued, waiting for token refresh...');
//         return new Promise((resolve, reject) => {
//           failedQueue.push({ resolve, reject });
//         })
//           .then(() => {
//             console.log('✅ Token refreshed, retrying queued request');
//             return api(originalConfig);
//           })
//           .catch((err) => {
//             console.error('❌ Queued request failed after refresh:', err);
//             return Promise.reject(err);
//           });
//       }

//       console.log('🔄 Starting token refresh...');
//       originalConfig._retry = true;
//       isRefreshing = true;

//       try {
//         // Attempt to refresh the token
//         const refreshResponse = await api.post("/api/auth/refresh");
        
//         console.log('✅ Token refresh successful');
        
//         // Process all queued requests
//         processQueue(null);
        
//         // ✅ CRITICAL FIX: Return the retried request so React Query sees the response
//         console.log('🔄 Retrying original request...');
//         const retriedResponse = await api(originalConfig);
//         console.log('✅ Original request succeeded after refresh');
        
//         return retriedResponse;
//       } catch (refreshError: any) {
//         console.error('❌ Token refresh failed:', refreshError);
        
//         // Reject all queued requests
//         processQueue(refreshError);
        
//         // ✅ FIX: Better error handling for refresh failures
//         if (typeof window !== "undefined") {
//           // Clear any stale auth state
//           console.log('🧹 Clearing authentication state');
          
//           // Optional: Redirect to login if refresh fails
//           // window.location.href = "/auth";
//         }
        
//         return Promise.reject(refreshError);
//       } finally {
//         isRefreshing = false;
//       }
//     }

//     return Promise.reject(error);
//   }
// );

// // ✅ NEW: Request interceptor to log all requests (helpful for debugging)
// api.interceptors.request.use(
//   (config) => {
//     // Log requests in development
//     if (process.env.NODE_ENV === 'development') {
//       console.log(`📤 API Request: ${config.method?.toUpperCase()} ${config.url}`);
//     }
//     return config;
//   },
//   (error) => {
//     console.error('Request interceptor error:', error);
//     return Promise.reject(error);
//   }
// );

// export default api;




import axios from "axios";
import { signOut } from "next-auth/react";
import { toast } from "react-toastify";
import { isPublicRoute } from "@/lib/publicRoutes";
import { authUrlWithCallback } from "@/lib/callbackUrl";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  timeout: 0, // no timeout — wait indefinitely for response
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
});

const MAX_RETRIES = 5;
const BASE_RETRY_DELAY_MS = 1000;

/* ------------------------------------------------------------------
   Force logout
   - Runs once no matter how many concurrent requests failed
   - Same 3-step flow as LogOut.tsx
------------------------------------------------------------------- */
let isLoggingOut = false;

const forceLogout = async () => {
  if (isLoggingOut) return;

  // Public pages (privacy policy, terms) must stay reachable without auth,
  // so don't bounce an anonymous visitor to /auth if they're on one.
  if (
    typeof window !== "undefined" &&
    isPublicRoute(window.location.pathname)
  ) {
    return;
  }

  isLoggingOut = true;

  console.warn("🔐 Both tokens invalid — forcing logout");

  try {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
  } catch (e) {
    console.error("Logout API error:", e);
  }

  try {
    await signOut({ redirect: false });
  } catch (e) {
    console.error("NextAuth signOut error:", e);
  }

  window.location.replace(authUrlWithCallback("/auth"));
};

/* ------------------------------------------------------------------
   Refresh queue — holds concurrent 401 requests while refresh is running
------------------------------------------------------------------- */
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: any) => void;
}> = [];

const flushQueue = (error: any) => {
  failedQueue.forEach(({ resolve, reject }) =>
    error ? reject(error) : resolve(),
  );
  failedQueue = [];
};

/* ------------------------------------------------------------------
   Suspended-user logout — separate from normal force-logout so it
   redirects to the suspended screen, not just /auth
------------------------------------------------------------------- */
let isSuspendedRedirecting = false;

const handleSuspendedUser = async () => {
  if (isSuspendedRedirecting) return;
  isSuspendedRedirecting = true;

  try {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
  } catch {}

  try {
    await signOut({ redirect: false });
  } catch {}

  window.location.replace("/auth?suspended=1");
};

/* ------------------------------------------------------------------
   Response interceptor
------------------------------------------------------------------- */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalConfig = error.config;
    const status: number = error.response?.status;
    const msg: string = error.response?.data?.message ?? "";

    // ── Retry on network errors / 5xx (max 5 attempts) ──────────────
    if (originalConfig) {
      const isNetworkError = !error.response;
      const isServerError =
        typeof status === "number" && status >= 500 && status < 600;

      if (isNetworkError || isServerError) {
        originalConfig.__retryCount = originalConfig.__retryCount ?? 0;
        if (originalConfig.__retryCount < MAX_RETRIES) {
          originalConfig.__retryCount += 1;
          const delay = Math.min(
            BASE_RETRY_DELAY_MS * 2 ** (originalConfig.__retryCount - 1),
            8000,
          );
          console.warn(
            `[api] retry ${originalConfig.__retryCount}/${MAX_RETRIES} for ${originalConfig.method?.toUpperCase()} ${originalConfig.url}`,
          );
          await new Promise((r) => setTimeout(r, delay));
          return api(originalConfig);
        }
        // exhausted retries — fall through to existing handlers
      }
    }

    // ── Suspended account — do NOT attempt refresh ──────────────────
    if (status === 401 && msg === "Account is no longer active.") {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("auth:refresh-expired"));
        await handleSuspendedUser();
      }
      return Promise.reject(error);
    }

    // ── Moderation 400 errors — toast and propagate ──────────────────
    if (status === 400) {
      if (/already reported/i.test(msg)) {
        toast.info("You have already reported this item.");
        return Promise.reject(error);
      }
      if (/cannot block yourself/i.test(msg)) {
        toast.error(msg);
        return Promise.reject(error);
      }
      if (/User is not blocked/i.test(msg)) {
        toast.info("This user is not blocked.");
        return Promise.reject(error);
      }
      // Profanity errors are handled inline by the caller — do not toast here
      if (/inappropriate language/i.test(msg)) {
        return Promise.reject(error);
      }
    }

    // ── Generic 500 ─────────────────────────────────────────────────
    if (status === 500) {
      toast.error("Something went wrong. Please try again.");
      return Promise.reject(error);
    }

    // Only intercept 401s that aren't from refresh/login itself
    const shouldIntercept =
      status === 401 &&
      originalConfig &&
      !originalConfig._retry &&
      !originalConfig.url?.includes("/api/auth/refresh") &&
      !originalConfig.url?.includes("/api/auth/login");

    if (!shouldIntercept) {
      return Promise.reject(error);
    }

    // ── Refresh already running → queue this request ────────────────────────
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then(() => api(originalConfig))   // refresh succeeded → retry
        .catch((err) => Promise.reject(err)); // refresh failed → just reject, forceLogout already called
    }

    // ── First 401: attempt refresh ──────────────────────────────────────────
    originalConfig._retry = true;
    isRefreshing = true;

    try {
      await api.post("/api/auth/refresh");
      console.log("✅ Token refreshed");

      // Unblock all queued requests
      flushQueue(null);

      // Retry the original request that triggered the 401
      return api(originalConfig);

    } catch (refreshError: any) {
      // ── Refresh failed = both tokens dead → logout immediately ──────────
      console.error("❌ Refresh failed — logging out");

      // Reject queued requests silently (forceLogout will navigate away)
      flushQueue(refreshError);

      // Logout — only runs once even if called from multiple paths
      if (typeof window !== "undefined") {
        await forceLogout();
      }

      return Promise.reject(refreshError);

    } finally {
      isRefreshing = false;
    }
  },
);

/* ------------------------------------------------------------------
   Request interceptor (dev logging)
------------------------------------------------------------------- */
api.interceptors.request.use(
  (config) => {
    if (process.env.NODE_ENV === "development") {
      console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export default api;