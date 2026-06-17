import { apiUrl, getGeminiAuthHeaders } from "../lib/geminiCapability.js";

export function extractJsonArray(text) {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fence ? fence[1] : text;
  const start = raw.indexOf("[");
  const end = raw.lastIndexOf("]");
  if (start < 0 || end <= start) throw new Error("No JSON array in judge response");
  const parsed = JSON.parse(raw.slice(start, end + 1));
  if (!Array.isArray(parsed)) throw new Error("Judge response is not an array");
  return parsed.map((row) => ({
    criterion: String(row.criterion || row.name || "").trim(),
    score: Math.min(10, Math.max(1, Number(row.score) || 0)),
    justification: String(row.justification || row.reason || "").trim(),
  }));
}

export async function evaluateWithAllJudges({ text, criteria, rubricLabel }) {
  const headers = await getGeminiAuthHeaders();
  if (!headers) {
    throw new Error(
      "Connect a Gemini API key (Connect Gemini button) or sign in with trusted-user access.",
    );
  }

  const res = await fetch(apiUrl("/evaluate"), {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ text, criteria, rubricLabel }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.hint || data.detail || data.error || `Request failed (${res.status})`);
  }
  return data.results;
}
