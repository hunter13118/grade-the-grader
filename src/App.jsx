import { useMemo, useState, useEffect, useCallback } from "react";
import { useAuth, useUser } from "@clerk/clerk-react";
import { AuthGate } from "./lib/portfolioAuth.jsx";
import {
  configureGeminiCapability,
  geminiCapabilityMode,
  isTrustedClerkUser,
} from "./lib/geminiCapability.js";
import GeminiKeyModal from "./lib/GeminiKeyModal.jsx";
import { PRESET_RUBRICS, parseCustomRubric } from "./data/rubrics";
import { evaluateWithAllJudges } from "./services/gemini";
import { buildAnalysis, buildExportPayload } from "./utils/analysis";
import { loadSessions, saveSession, deleteSession } from "./utils/storage";
import ScoreMatrix from "./components/ScoreMatrix";
import RadarPanel from "./components/RadarPanel";
import DissentPanel from "./components/DissentPanel";
import SessionHistory from "./components/SessionHistory";
import "./App.css";

const SAMPLE_TEXT = `The function sorts the array using a nested loop approach. It works fine for small inputs.
Time complexity is O(n^2) which is acceptable in most real-world cases. Error handling is minimal
but the code is easy to read.`;

export default function App() {
  return (
    <AuthGate
      title="Grade the Grader"
      tagline="Multi-judge rubric scoring — sign in, then use your Gemini key or trusted server access."
    >
      <GraderWorkspace />
    </AuthGate>
  );
}

function GraderWorkspace() {
  const { user } = useUser();
  const { getToken } = useAuth();
  const trusted = isTrustedClerkUser(user);
  const [keyModal, setKeyModal] = useState(false);
  const [capTick, setCapTick] = useState(0);

  const syncCapability = useCallback(() => {
    configureGeminiCapability({
      isTrusted: () => trusted,
      getToken: async () => {
        try {
          return (await getToken({ template: "portfolio" })) || (await getToken());
        } catch {
          return getToken();
        }
      },
    });
    setCapTick((n) => n + 1);
  }, [trusted, getToken]);

  useEffect(() => {
    syncCapability();
  }, [syncCapability]);

  const geminiMode = geminiCapabilityMode();
  void capTick;

  const [text, setText] = useState("");
  const [presetId, setPresetId] = useState("code_quality");
  const [customMode, setCustomMode] = useState(false);
  const [customRubric, setCustomRubric] = useState("Clarity, Depth, Accuracy, Style");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [judgeResults, setJudgeResults] = useState(null);
  const [sessions, setSessions] = useState(() => loadSessions());
  const [copyOk, setCopyOk] = useState(false);

  const criteria = useMemo(() => {
    if (customMode) return parseCustomRubric(customRubric);
    return PRESET_RUBRICS[presetId]?.criteria || [];
  }, [customMode, customRubric, presetId]);

  const rubricLabel = customMode
    ? "Custom rubric"
    : PRESET_RUBRICS[presetId]?.label || "Rubric";

  const analysis = useMemo(() => {
    if (!judgeResults?.length || !criteria.length) return null;
    return buildAnalysis(judgeResults, criteria);
  }, [judgeResults, criteria]);

  async function runEvaluation() {
    setError("");
    setCopyOk(false);
    if (!text.trim()) {
      setError("Paste AI-generated text to evaluate.");
      return;
    }
    if (!criteria.length) {
      setError("Add at least one rubric criterion.");
      return;
    }
    setLoading(true);
    setJudgeResults(null);
    try {
      const results = await evaluateWithAllJudges({
        text: text.trim(),
        criteria,
        rubricLabel,
      });
      setJudgeResults(results);
      const payload = buildExportPayload({
        text: text.trim(),
        rubricLabel,
        criteria,
        judgeResults: results,
        analysis: buildAnalysis(results, criteria),
      });
      const saved = saveSession({
        rubricLabel,
        criteria,
        text: text.trim(),
        judgeResults: results,
        export: payload,
      });
      setSessions((prev) => [saved, ...prev.filter((s) => s.id !== saved.id)].slice(0, 30));
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  function loadSession(session) {
    setText(session.text || "");
    setCustomMode(session.rubricLabel === "Custom rubric");
    if (session.criteria?.length) {
      setCustomRubric(session.criteria.join(", "));
    }
    setJudgeResults(session.judgeResults || null);
    setError("");
  }

  function handleCopyJson() {
    if (!judgeResults || !analysis) return;
    const payload = buildExportPayload({
      text: text.trim(),
      rubricLabel,
      criteria,
      judgeResults,
      analysis,
    });
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopyOk(true);
    setTimeout(() => setCopyOk(false), 2000);
  }

  return (
    <>
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">Multi-judge AI evaluation</p>
          <h1>GradeTheGrader</h1>
          <p className="sub">
            Four parallel Gemini Flash personas score your output — matrix, radar, and dissent in
            one pass.
          </p>
        </div>
        <div className="hero-actions">
          <span className="cap-badge" title="Gemini access mode">
            {geminiMode === "operator" ? "Trusted server key" : geminiMode === "byok" ? "BYOK" : "Needs Gemini key"}
          </span>
          <button type="button" className="secondary" onClick={() => setKeyModal(true)}>
            Connect Gemini
          </button>
          <button type="button" className="secondary" onClick={() => setText(SAMPLE_TEXT)}>
            Load sample
          </button>
          {judgeResults && (
            <button type="button" className="secondary" onClick={handleCopyJson}>
              {copyOk ? "Copied!" : "Copy JSON"}
            </button>
          )}
        </div>
      </header>

      <div className="layout">
        <main className="main">
          <section className="panel">
            <h2>Input</h2>
            <label className="field">
              <span>AI-generated text</span>
              <textarea
                rows={10}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste model output here…"
              />
            </label>

            <div className="rubric-row">
              <label className="field inline">
                <span>Rubric</span>
                <select
                  disabled={customMode}
                  value={presetId}
                  onChange={(e) => setPresetId(e.target.value)}
                >
                  {Object.values(PRESET_RUBRICS).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={customMode}
                  onChange={(e) => setCustomMode(e.target.checked)}
                  aria-label="Custom rubric"
                />
                Custom rubric
              </label>
            </div>

            {customMode && (
              <label className="field">
                <span>Criteria (comma or newline separated)</span>
                <input
                  value={customRubric}
                  onChange={(e) => setCustomRubric(e.target.value)}
                  placeholder="Tone, Flow, Grammar (comma separated)"
                />
              </label>
            )}

            {!customMode && (
              <p className="criteria-preview">
                Criteria: <strong>{criteria.join(" · ")}</strong>
              </p>
            )}

            <button
              type="button"
              className="primary"
              disabled={loading}
              onClick={runEvaluation}
            >
              {loading ? "Judges deliberating (4× parallel)…" : "Run evaluation"}
            </button>
            {error && <p className="error">{error}</p>}
          </section>

          {analysis && (
            <section className="results">
              <ScoreMatrix matrix={analysis.matrix} />
              <div className="charts-row">
                <RadarPanel radarSeries={analysis.radarSeries} criteria={criteria} />
                <DissentPanel dissent={analysis.topDissent} />
              </div>
            </section>
          )}
        </main>

        <SessionHistory
          sessions={sessions}
          onLoad={loadSession}
          onDelete={(id) => setSessions(deleteSession(id))}
        />
      </div>

      <footer className="foot">
        Judges call Gemini via the portfolio edge proxy — BYOK for guests, server key for trusted users.
      </footer>
    </div>
    <GeminiKeyModal
      open={keyModal}
      onClose={() => setKeyModal(false)}
      onSaved={syncCapability}
      isTrusted={trusted}
    />
    </>
  );
}
