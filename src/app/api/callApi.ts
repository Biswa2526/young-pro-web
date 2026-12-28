
'use server'

import internalApi from "@/lib/internalApi";

type Method = "get" | "post" | "put" | "patch" | "delete";

export async function useCallApi<T = any>(
  method: Method,
  url: string,
  data?: any,
  config: any={},
  params?: any
): Promise<T> {
  try {
    const res = await internalApi.request<T>({
      method,
      url,
      data,
      params,
      withCredentials: config.withCredentials ?? false,
      ...config
    });
    return res.data;
  } catch (error: any) {
    const message = error?.response?.data?.message || error?.message || "Server Error useCallApi";
    throw new Error(message);
  }
}
