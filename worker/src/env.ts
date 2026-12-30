export interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface Env {
  OPENAI_API_KEY?: string;
  OPENAI_MODEL?: string;
  RESEND_API_KEY?: string;
  DISABLE_EMAIL?: string;
  ALLOWED_ORIGINS?: string;
  CONTACT_TO?: string;
  CONTACT_FROM?: string;
  SITE_URL?: string;
  AI?: {
    run(model: string, input: unknown): Promise<unknown>;
    toMarkdown?(file: { name: string; blob: Blob }): Promise<{ data?: string }>;
  };
  PROFILE_CACHE?: Pick<KVNamespace, "get" | "put">;
  CHAT_LOG?: Pick<KVNamespace, "get" | "put" | "list">;
  CHAT_LIMITER?: RateLimiter;
  CONTACT_LIMITER?: RateLimiter;
  HEALTH_LIMITER?: RateLimiter;
}
