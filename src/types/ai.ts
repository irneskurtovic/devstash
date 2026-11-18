export type AiErrorCode = "pro_required" | "rate_limited" | "daily_limit" | "unavailable";

export interface AiResult<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  code?: AiErrorCode;
}
