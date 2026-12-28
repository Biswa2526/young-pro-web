// Migrated to strict Server Actions in src/app/actions/aiSummary.ts — this file
// no longer uses the legacy axios client (removed). The actions surface the gateway's UNAUTHENTICATED
// signal by throwing an UnauthenticatedError so call sites can open the login
// gate (never force-logout — REQUIREMENTS §5 R4).

import {
  fetchAISummaryQuestionsAction,
  addAISummaryAction,
  generateSummaryAction,
  type GenerateSummaryPayload,
} from "@/app/actions/aiSummary";
import { UnauthenticatedError } from "@/lib/authError";

export type { GenerateSummaryPayload };

export interface SaveSummaryPayload {
  qa_json?: Array<{ question: string; answer: string }>;
  strengths_summary: string;
  interests_summary: string;
  // Backend reads `ai_model` (see generate-summary guide §7). Previously sent as
  // `ai_modal`, which the backend ignored (model saved empty).
  ai_model: string;
}

// Shape of the finished summary returned by POST generate-summary (`data`).
export interface GeneratedSummary {
  /** The summary, Markdown, already cleaned by the backend — show as-is. */
  strengths_summary: string;
  /** Always "" (only the strengths summary is generated). */
  interests_summary: string;
  /** gpt-4o-mini, gpt-3.5-turbo, or "dummy" if the AI failed. */
  ai_model: string;
  /** When the 30-day window started (UTC). null for a dummy (no lock). */
  ai_generation_time: string | null;
  /** When the user can generate again. null for a dummy. */
  next_generation_at: string | null;
  /** true when the AI failed and a profile-only fallback summary was returned. */
  is_dummy: boolean;
}

// The action's `data` is the verbatim backend body; the questions modal reads
// `apiQuestions?.data?.questions`, so the service returns `res.data` to
// preserve that exact shape.

export const fetchAISummaryQuestions = async () => {
  const res = await fetchAISummaryQuestionsAction();
  if (res.status !== "OK") {
    if (res.code === "UNAUTHENTICATED") throw new UnauthenticatedError(res.message);
    throw new Error(res.message || "Failed to fetch AI summary questions");
  }
  return res.data as {
    data: {
      questions: {
        id: string;
        question: string;
        placeholder: string;
        max_length: string;
        question_type: "strengths" | "interests";
        description?: string;
      }[];
      system_prompts: {
        strengths_generation: string;
        interests_generation: string;
      };
    };
  };
};

export const addAISummary = async (payload: SaveSummaryPayload) => {
  const res = await addAISummaryAction(payload);
  if (res.status !== "OK") {
    if (res.code === "UNAUTHENTICATED") throw new UnauthenticatedError(res.message);
    throw new Error(res.message || "Failed to add AI summary");
  }
  return res.data;
};

// Generate the AI summary on the backend. Resolves with the finished summary, or
// throws: UnauthenticatedError on 401 (caller opens the login gate), otherwise an
// Error whose message is the backend's own text — including the 429 "once every
// 30 days" message, which already contains the next-available date.
export const generateSummary = async (
  payload: GenerateSummaryPayload,
): Promise<GeneratedSummary> => {
  const res = await generateSummaryAction(payload);
  if (res.status !== "OK") {
    if (res.code === "UNAUTHENTICATED") throw new UnauthenticatedError(res.message);
    throw new Error(res.message || "Failed to generate summary");
  }
  // `res.data` is the backend envelope { status, message, data }; the summary is
  // the inner `data` (same shape convention as the questions endpoint).
  const body = res.data as { data?: GeneratedSummary } | null;
  const data = body?.data;
  if (!data || typeof data.strengths_summary !== "string") {
    throw new Error("Malformed generate-summary response");
  }
  return data;
};
