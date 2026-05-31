export interface UsageLog {
  id: number;
  provider: "anthropic" | "openai" | "gemini";
  model: string;
  feature: string | null;
  user_id: string | null;
  tags: string | null;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number;
  latency_ms: number | null;
  created_at: string;
}

export interface CallOptions {
  feature?: string;
  userId?: string;
  tags?: string[];
}

export interface ModelPricing {
  input: number;
  output: number;
}

export interface SummaryResponse {
  summary: {
    total_cost: number;
    total_input_tokens: number;
    total_output_tokens: number;
    total_calls: number;
    avg_latency_ms: number;
  };
  byModel: Array<{
    model: string;
    provider: string;
    cost: number;
    calls: number;
  }>;
  byFeature: Array<{
    feature: string;
    cost: number;
    calls: number;
  }>;
  daily: Array<{
    day: string;
    cost: number;
    calls: number;
  }>;
}

export interface LogsResponse {
  logs: UsageLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AlertCheckRequest {
  threshold_usd: number;
  webhook_url: string;
}

export interface AlertCheckResponse {
  triggered: boolean;
  spend: number;
}

export interface AlertWebhookPayload {
  alert: "daily_budget_exceeded";
  spend: number;
  threshold: number;
  date: string;
}

// Made with Bob
