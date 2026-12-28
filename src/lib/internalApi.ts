import axios from "axios";

const internalApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL, // backend base url
  timeout: 0, // no timeout — wait indefinitely for response
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true, // default, can be overridden per request
});

const MAX_RETRIES = 5;
const BASE_RETRY_DELAY_MS = 1000;

internalApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalConfig = error.config;
    if (!originalConfig) return Promise.reject(error);

    const status: number | undefined = error.response?.status;
    const isNetworkError = !error.response;
    const isServerError = typeof status === "number" && status >= 500 && status < 600;

    if (!isNetworkError && !isServerError) {
      return Promise.reject(error);
    }

    originalConfig.__retryCount = originalConfig.__retryCount ?? 0;
    if (originalConfig.__retryCount >= MAX_RETRIES) {
      return Promise.reject(error);
    }

    originalConfig.__retryCount += 1;
    const delay = Math.min(
      BASE_RETRY_DELAY_MS * 2 ** (originalConfig.__retryCount - 1),
      8000,
    );
    console.warn(
      `[internalApi] retry ${originalConfig.__retryCount}/${MAX_RETRIES} for ${originalConfig.method?.toUpperCase()} ${originalConfig.url}`,
    );
    await new Promise((r) => setTimeout(r, delay));
    return internalApi(originalConfig);
  },
);

export default internalApi;
