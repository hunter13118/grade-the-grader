import { JUDGES } from "../data/judges.js";

const MODEL = "gemini-1.5-flash";

function getApiKey() {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  if (!key) {
    throw new Error(
      "Missing VITE_GEMINI_API_KEY. Copy .env.example to .env and add your Gemini API key.",
    );
  }
  return key;
}

function buildUserPrompt({ text, criteria, rubricLabel }) {
  return [
    `Rubric preset: ${rubricLabel}`,
    `Criteria (score each 1-10): ${criteria.join(", ")}`,
    "",
    "Return JSON array ONLY:",
    '[{"criterion":"Name","score":7,"justification":"..."}]',
    "Include every criterion exactly once.",
    "",
    "===== AI OUTPUT TO EVALUATE =====",
    text,
  ].join("\n");
}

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

export async function callJudge(judge, { text, criteria, rubricLabel }) {
  const apiKey = getApiKey();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`;
  const body = {
    systemInstruction: { parts: [{ text: judge.system }] },
    contents: [
      {
        role: "user",
        parts: [{ text: buildUserPrompt({ text, criteria, rubricLabel }) }],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 2048,
      responseMimeType: "application/json",
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const reply =
    data.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
  const scores = extractJsonArray(reply);
  return { judgeId: judge.id, judgeName: judge.name, color: judge.color, scores, raw: reply };
}

export async function evaluateWithAllJudges({ text, criteria, rubricLabel }) {
  return Promise.all(
    JUDGES.map((judge) => callJudge(judge, { text, criteria, rubricLabel })),
  );
}
